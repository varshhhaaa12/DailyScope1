import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';

export default function QuizResults() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result;

  if (!result) {
    return (
      <div className="card ds-card text-center p-5 my-5">
        <i className="bi bi-question-circle fs-1 text-muted mb-3"></i>
        <h5 className="fw-bold">No active quiz results found</h5>
        <p className="text-secondary small mb-3">Take a quiz session to evaluate your current affairs progress.</p>
        <div>
          <Link to="/quiz" className="btn btn-ds-primary btn-sm">Go to Quiz</Link>
        </div>
      </div>
    );
  }

  const {
    score,
    total_questions,
    correct_answers,
    incorrect_answers,
    unanswered,
    percentage,
    category,
    breakdown
  } = result;

  const isPassing = percentage >= 60;

  return (
    <div className="quiz-results-page pb-5">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h3 className="fw-bold mb-1">Quiz Evaluation & Analysis</h3>
          <p className="text-secondary small mb-0">
            Review detailed question explanations and verify concepts to strengthen exam memory.
          </p>
        </div>

        <div className="d-flex gap-2">
          <button
            onClick={() => navigate('/quiz')}
            className="btn btn-outline-primary btn-sm"
          >
            <i className="bi bi-arrow-repeat me-1"></i> Retake Quiz
          </button>
          <Link to="/progress" className="btn btn-ds-primary btn-sm">
            <i className="bi bi-bar-chart-line-fill me-1"></i> View Progress
          </Link>
        </div>
      </div>

      {/* Summary Score Card */}
      <div 
        className="card ds-card p-4 p-md-5 mb-4 text-white position-relative overflow-hidden"
        style={{
          background: isPassing
            ? 'linear-gradient(135deg, #059669, #10b981, #047857)'
            : 'linear-gradient(135deg, #d97706, #f59e0b, #b45309)',
          borderRadius: 16
        }}
      >
        <div className="row align-items-center g-4">
          <div className="col-md-7">
            <div className="badge bg-white bg-opacity-25 text-white mb-2 py-1 px-3 rounded-pill fw-medium">
              Category: {category || 'All'}
            </div>
            <h2 className="display-6 fw-bold mb-2">
              {percentage >= 80 ? 'Outstanding Performance! 🌟' : isPassing ? 'Solid Effort! Good Accuracy 👍' : 'Keep Practicing! Review Below 📚'}
            </h2>
            <p className="opacity-90 mb-0" style={{ maxWidth: 500 }}>
              You answered {correct_answers} out of {total_questions} questions correctly. Dive into the detailed question reviews below to consolidate high-yield concepts.
            </p>
          </div>

          <div className="col-md-5 text-md-end">
            <div className="d-inline-flex flex-column align-items-center bg-white bg-opacity-15 p-4 rounded-4 shadow-sm" style={{ minWidth: 160 }}>
              <div className="display-4 fw-bold">{percentage}%</div>
              <div className="small fw-semibold opacity-90">Score: {score} / {total_questions}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Metric Breakdown Cards */}
      <div className="row g-3 mb-5">
        <div className="col-6 col-md-3">
          <div className="card ds-card p-3 text-center">
            <div className="text-secondary small fw-semibold mb-1">Total Questions</div>
            <div className="fs-3 fw-bold text-primary">{total_questions}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card ds-card p-3 text-center">
            <div className="text-secondary small fw-semibold mb-1">Correct Answers</div>
            <div className="fs-3 fw-bold text-success">{correct_answers}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card ds-card p-3 text-center">
            <div className="text-secondary small fw-semibold mb-1">Incorrect Answers</div>
            <div className="fs-3 fw-bold text-danger">{incorrect_answers}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card ds-card p-3 text-center">
            <div className="text-secondary small fw-semibold mb-1">Unanswered</div>
            <div className="fs-3 fw-bold text-warning">{unanswered}</div>
          </div>
        </div>
      </div>

      {/* Question by Question Detailed Review */}
      <div className="mb-4">
        <h5 className="fw-bold mb-3">Detailed Explanations & Answer Key</h5>
        <div className="d-flex flex-column gap-3">
          {breakdown?.map((item, idx) => {
            const isCorrect = item.is_correct;
            const isSkipped = !item.selected_option;

            return (
              <div
                key={item.question_id || idx}
                className="card ds-card p-4 border"
                style={{
                  borderLeft: `5px solid ${isCorrect ? 'var(--success)' : isSkipped ? 'var(--warning)' : 'var(--danger)'} !important`
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="badge bg-secondary bg-opacity-10 text-secondary small">
                    Question {idx + 1} • {item.category}
                  </span>
                  <span className={`badge ${isCorrect ? 'bg-success' : isSkipped ? 'bg-warning text-dark' : 'bg-danger'} small px-2 py-1`}>
                    {isCorrect ? 'Correct (+1)' : isSkipped ? 'Unanswered (0)' : 'Incorrect (0)'}
                  </span>
                </div>

                <h6 className="fw-bold mb-3" style={{ fontSize: '0.98rem', lineHeight: 1.4 }}>
                  {item.question}
                </h6>

                {/* Options Review */}
                <div className="row g-2 mb-3">
                  {['A', 'B', 'C', 'D'].map((key) => {
                    const optText = item[`option_${key.toLowerCase()}`];
                    const isSelected = item.selected_option === key;
                    const isTheCorrectOne = item.correct_option === key;

                    let bgStyle = 'var(--bg-surface)';
                    let borderStyle = 'var(--border-color)';
                    let textColor = 'var(--text-primary)';

                    if (isTheCorrectOne) {
                      bgStyle = 'var(--success-bg)';
                      borderStyle = 'var(--success)';
                      textColor = 'var(--success)';
                    } else if (isSelected && !isCorrect) {
                      bgStyle = 'var(--danger-bg)';
                      borderStyle = 'var(--danger)';
                      textColor = 'var(--danger)';
                    }

                    return (
                      <div key={key} className="col-md-6">
                        <div
                          className="p-2 px-3 rounded-2 border d-flex align-items-center gap-2 small"
                          style={{
                            backgroundColor: bgStyle,
                            borderColor: borderStyle,
                            color: textColor
                          }}
                        >
                          <strong className="badge bg-dark bg-opacity-10 text-dark">{key}</strong>
                          <span className="flex-grow-1">{optText}</span>
                          {isTheCorrectOne && <i className="bi bi-check-circle-fill text-success"></i>}
                          {isSelected && !isCorrect && <i className="bi bi-x-circle-fill text-danger"></i>}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Explanation Box */}
                <div className="p-3 rounded-3 small" style={{ backgroundColor: 'var(--bg-surface-secondary)' }}>
                  <div className="fw-bold text-primary mb-1">
                    <i className="bi bi-lightbulb-fill me-1 text-warning"></i>
                    Explanation & Learning Context:
                  </div>
                  <div className="text-secondary" style={{ lineHeight: 1.45 }}>
                    {item.explanation || 'No detailed explanation provided for this question.'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
