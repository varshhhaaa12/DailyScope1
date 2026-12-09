from typing import Dict, List, Any, Optional
from app.db import query_db, execute_db

class QuizService:
    @staticmethod
    def get_questions_for_quiz(category: Optional[str] = None, limit: int = 10) -> List[Dict[str, Any]]:
        """
        Fetch questions for taking a quiz.
        Hides 'correct_option' and 'explanation' from the user during the quiz.
        """
        if category and category.lower() != "all":
            sql = """
                SELECT id, question, option_a, option_b, option_c, option_d, category, difficulty
                FROM quiz_questions
                WHERE category = %s
                ORDER BY RAND()
                LIMIT %s
            """
            questions = query_db(sql, (category, limit))
        else:
            sql = """
                SELECT id, question, option_a, option_b, option_c, option_d, category, difficulty
                FROM quiz_questions
                ORDER BY RAND()
                LIMIT %s
            """
            questions = query_db(sql, (limit,))

        return questions

    @staticmethod
    def submit_quiz_attempt(user_id: int, answers: Dict[str, str], category: str = "All") -> Dict[str, Any]:
        """
        Grade a quiz submission, persist attempt and responses, and return detailed results with explanations.
        answers format: { "1": "B", "2": "A", ... }
        """
        if not answers:
            raise ValueError("No answers submitted.")

        q_ids = [int(qid) for qid in answers.keys() if str(qid).isdigit()]
        if not q_ids:
            raise ValueError("Invalid question IDs.")

        # Fetch questions from DB to grade
        format_strings = ','.join(['%s'] * len(q_ids))
        sql = f"""
            SELECT id, question, option_a, option_b, option_c, option_d, correct_option, explanation, category
            FROM quiz_questions
            WHERE id IN ({format_strings})
        """
        db_questions = query_db(sql, tuple(q_ids))
        q_map = {q["id"]: q for q in db_questions}

        total_questions = len(q_ids)
        correct_count = 0
        incorrect_count = 0
        unanswered_count = 0
        results_breakdown = []

        for qid in q_ids:
            q_info = q_map.get(qid)
            if not q_info:
                continue

            selected = answers.get(str(qid)) or answers.get(qid)
            if selected:
                selected = str(selected).upper().strip()

            correct = q_info["correct_option"].upper().strip()
            is_correct = (selected == correct)

            if not selected:
                unanswered_count += 1
            elif is_correct:
                correct_count += 1
            else:
                incorrect_count += 1

            results_breakdown.append({
                "question_id": qid,
                "question": q_info["question"],
                "option_a": q_info["option_a"],
                "option_b": q_info["option_b"],
                "option_c": q_info["option_c"],
                "option_d": q_info["option_d"],
                "selected_option": selected,
                "correct_option": correct,
                "is_correct": is_correct,
                "explanation": q_info["explanation"],
                "category": q_info["category"]
            })

        score = correct_count
        percentage = round((score / total_questions) * 100, 1) if total_questions > 0 else 0

        # Persist attempt
        attempt_id, _ = execute_db(
            "INSERT INTO quiz_attempts (user_id, score, total_questions, category) VALUES (%s, %s, %s, %s)",
            (user_id, score, total_questions, category)
        )

        # Persist each response
        for item in results_breakdown:
            execute_db(
                "INSERT INTO quiz_responses (attempt_id, question_id, selected_option, is_correct) VALUES (%s, %s, %s, %s)",
                (attempt_id, item["question_id"], item["selected_option"], 1 if item["is_correct"] else 0)
            )

        return {
            "attempt_id": attempt_id,
            "score": score,
            "total_questions": total_questions,
            "correct_answers": correct_count,
            "incorrect_answers": incorrect_count,
            "unanswered": unanswered_count,
            "percentage": percentage,
            "category": category,
            "breakdown": results_breakdown
        }

    @staticmethod
    def get_user_attempts(user_id: int, limit: int = 20) -> List[Dict[str, Any]]:
        """Retrieve user's past quiz attempts."""
        sql = """
            SELECT id, score, total_questions, category, completed_at,
                   ROUND((score / total_questions) * 100, 1) as percentage
            FROM quiz_attempts
            WHERE user_id = %s
            ORDER BY completed_at DESC
            LIMIT %s
        """
        return query_db(sql, (user_id, limit))

    @staticmethod
    def get_attempt_detail(attempt_id: int, user_id: int) -> Optional[Dict[str, Any]]:
        """Retrieve specific quiz attempt with complete question and explanation review."""
        attempt = query_db(
            """
            SELECT id, score, total_questions, category, completed_at,
                   ROUND((score / total_questions) * 100, 1) as percentage
            FROM quiz_attempts
            WHERE id = %s AND user_id = %s
            """,
            (attempt_id, user_id),
            one=True
        )
        if not attempt:
            return None

        responses = query_db(
            """
            SELECT qr.question_id, qr.selected_option, qr.is_correct,
                   qq.question, qq.option_a, qq.option_b, qq.option_c, qq.option_d,
                   qq.correct_option, qq.explanation, qq.category
            FROM quiz_responses qr
            JOIN quiz_questions qq ON qr.question_id = qq.id
            WHERE qr.attempt_id = %s
            """,
            (attempt_id,)
        )

        attempt["breakdown"] = responses
        return attempt
