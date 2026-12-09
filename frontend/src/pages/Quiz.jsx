import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { quizService } from '../services/quizService';
import LoadingSpinner from '../components/LoadingSpinner';

const CATEGORIES = [
  'All',
  'National Affairs',
  'International Affairs',
  'Politics and Governance',
  'Economy and Finance',
  'Science and Technology',
  'Environment',
  'Sports'
];

export default function Quiz() {
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [questionCount, setQuestionCount] = useState(10);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { [qid]: 'A' | 'B' | 'C' | 'D' }
  const [quizStarted, setQuizStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pastAttempts, setPastAttempts] = useState([]);

  useEffect(() => {
    loadPastAttempts();
  }, []);

  const loadPastAttempts = async () => {
    try {
      const data = await quizService.getHistory(5);
      if (data.success) {
        setPastAttempts(data.history || []);
      }
    } catch (err) {
      console.error('Failed to load past attempts:', err);
    }
  };

  const startQuiz = async () => {
    setLoading(true);
    try {
      const data = await quizService.getQuestions(
        selectedCategory === 'All' ? '' : selectedCategory,
        questionCount
      );
      if (data.success && data.questions.length > 0) {
        setQuestions(data.questions);
        setCurrentIndex(0);
        setAnswers({});
        setQuizStarted(true);
      } else {
        alert('No questions found for the selected category. Please choose another.');
      }
    } catch (err) {
      console.error('Error starting quiz:', err);
      alert('Failed to load quiz: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (optionKey) => {
    const currentQ = questions[currentIndex];
    if (!currentQ) return;
    setAnswers(prev => ({
      ...prev,
      [currentQ.id]: optionKey
    }));
  };

  const handleSubmitQuiz = async () => {
    setShowConfirmModal(false);
    setSubmitting(true);
    try {
      const data = await quizService.submitQuiz(answers, selectedCategory);
      if (data.success && data.result) {
        // Navigate to results page with evaluated result data
        navigate('/quiz/results', { state: { result: data.result } });
      }
    } catch (err) {
      console.error('Error submitting quiz:', err);
      alert('Failed to submit quiz: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const answeredCount = Object.keys(answers).length;
  const currentQuestion = questions[currentIndex];

  // If quiz is not started, show the Start / Setup screen & past history
  if (!quizStarted) {
    return (
      <div className="quiz-setup-page pb-5">
        <div className="mb-4">
          <h3 className="fw-bold mb-1">Daily Current Affairs Challenge</h3>
          <p className="text-secondary small mb-0">
            Practice UPSC / State PSC / SSC benchmark questions with instant evaluation and detailed explanations.
          </p>
        </div>

        <div className="row g-4">
          {/* Quiz Start Card */}
          <div className="col-lg-7">
            <div className="card ds-card p-4 p-md-5">
              <div className="d-flex align-items-center gap-2 text-primary fw-bold small text-uppercase mb-2">
                <i className="bi bi-patch-question-fill fs-5"></i>
                Adaptive Practice Exam
              </div>
              <h4 className="fw-bold mb-3">Configure Your Quiz Session</h4>
              <p className="text-secondary small mb-4">
                Questions are sourced from real-world policy shifts, multilateral summits, scientific breakthroughs, and economic data.
              </p>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">Topic / Category</label>
                <select
                  className="form-select ds-input"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  {CATEGORIES.map(c => (
                    <option key={c} value={c}>{c === 'All' ? 'Combined (All Categories)' : c}</option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold text-muted">Number of Questions</label>
                <div className="d-flex gap-2">
                  {[5, 10, 15].map(cnt => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setQuestionCount(cnt)}
                      className={`btn btn-sm flex-grow-1 py-2 rounded-3 fw-semibold ${
                        questionCount === cnt ? 'btn-primary' : 'btn-outline-secondary'
                      }`}
                      style={questionCount !== cnt ? {
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-color)',
                        color: 'var(--text-primary)'
                      } : {}}
                    >
                      {cnt} Questions
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={startQuiz}
                disabled={loading}
                className="btn btn-ds-primary w-100 py-3 fw-bold fs-6 d-flex align-items-center justify-content-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status"></span>
                    <span>Loading questions...</span>
                  </>
                ) : (
                  <>
                    <span>Start Timed Quiz</span>
                    <i className="bi bi-arrow-right"></i>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Past Attempts Summary */}
          <div className="col-lg-5">
            <div className="card ds-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h6 className="fw-bold mb-0">Recent Quiz Attempts</h6>
                <span className="badge bg-primary bg-opacity-10 text-primary small">History</span>
              </div>

              {pastAttempts.length === 0 ? (
                <div className="text-center text-muted py-4 small">
                  <i className="bi bi-award fs-1 d-block mb-2 text-secondary"></i>
                  No quiz attempts yet. Start your first quiz today to track your accuracy!
                </div>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {pastAttempts.map(att => (
                    <div
                      key={att.id}
                      className="p-3 rounded-3 border d-flex align-items-center justify-content-between"
                      style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface)' }}
                    >
                      <div>
                        <div className="fw-semibold small">{att.category || 'General'}</div>
                        <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                          {att.completed_at ? new Date(att.completed_at).toLocaleDateString() : 'Completed'}
                        </div>
                      </div>
                      <div className="text-end">
                        <div className="fw-bold text-primary" style={{ fontSize: '1rem' }}>
                          {att.score} / {att.total_questions}
                        </div>
                        <div className="badge bg-success bg-opacity-10 text-success" style={{ fontSize: '0.7rem' }}>
                          {att.percentage}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active Quiz View
  return (
    <div className="quiz-active-page pb-5">
      {/* Top Progress Bar & Header */}
      <div className="card ds-card p-3 p-md-4 mb-4">
        <div className="d-flex align-items-center justify-content-between mb-2">
          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-primary px-2 py-1 rounded-2">
              Question {currentIndex + 1} of {questions.length}
            </span>
            <span className="text-secondary small d-none d-md-inline">
              Category: <strong className="text-primary">{currentQuestion?.category}</strong>
            </span>
          </div>

          <div className="small fw-semibold text-muted">
            Answered: <strong className="text-success">{answeredCount}</strong> / {questions.length}
          </div>
        </div>

        {/* Progress bar */}
        <div className="progress" style={{ height: 6, backgroundColor: 'var(--bg-surface-secondary)' }}>
          <div
            className="progress-bar bg-primary"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="row g-4">
        {/* Main Question Display */}
        <div className="col-lg-8">
          <div className="card ds-card p-4 p-md-5 mb-4">
            <h5 className="fw-bold mb-4 line-clamp-3" style={{ lineHeight: 1.45 }}>
              {currentQuestion?.question}
            </h5>

            {/* Options */}
            <div className="d-flex flex-column gap-3 mb-4">
              {['A', 'B', 'C', 'D'].map((key) => {
                const optText = currentQuestion?.[`option_${key.toLowerCase()}`];
                const isSelected = answers[currentQuestion?.id] === key;
                return (
                  <div
                    key={key}
                    onClick={() => handleSelectOption(key)}
                    className={`p-3 rounded-3 cursor-pointer transition border d-flex align-items-center gap-3 ${
                      isSelected ? 'border-primary shadow-sm' : ''
                    }`}
                    style={{
                      cursor: 'pointer',
                      backgroundColor: isSelected ? 'var(--brand-primary-light)' : 'var(--bg-surface)',
                      borderColor: isSelected ? 'var(--brand-primary)' : 'var(--border-color)'
                    }}
                  >
                    <div
                      className={`rounded-circle d-flex align-items-center justify-content-center fw-bold ${
                        isSelected ? 'bg-primary text-white' : 'bg-secondary bg-opacity-10 text-secondary'
                      }`}
                      style={{ width: 32, height: 32, flexShrink: 0, fontSize: '0.88rem' }}
                    >
                      {key}
                    </div>
                    <div className="flex-grow-1" style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                      {optText}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Navigation buttons */}
            <div className="d-flex align-items-center justify-content-between pt-3 border-top" style={{ borderColor: 'var(--border-color)' }}>
              <button
                onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="btn btn-outline-secondary btn-sm px-3 py-2"
              >
                <i className="bi bi-chevron-left me-1"></i> Previous
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIndex(prev => prev + 1)}
                  className="btn btn-primary btn-sm px-4 py-2"
                >
                  Next <i className="bi bi-chevron-right ms-1"></i>
                </button>
              ) : (
                <button
                  onClick={() => setShowConfirmModal(true)}
                  className="btn btn-success btn-sm px-4 py-2 fw-semibold"
                >
                  Finish & Submit <i className="bi bi-check2-circle ms-1"></i>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Palette Sidebar */}
        <div className="col-lg-4">
          <div className="card ds-card p-4">
            <h6 className="fw-bold mb-3">Question Palette</h6>
            <div className="d-flex flex-wrap gap-2 mb-4">
              {questions.map((q, idx) => {
                const isAnswered = Boolean(answers[q.id]);
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`btn btn-sm rounded-3 fw-semibold ${
                      isCurrent
                        ? 'btn-primary'
                        : isAnswered
                        ? 'btn-success'
                        : 'btn-outline-secondary'
                    }`}
                    style={{ width: 40, height: 40 }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="d-flex flex-column gap-2 small text-muted pt-2 border-top mb-4" style={{ borderColor: 'var(--border-color)' }}>
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-success p-2 rounded-circle"></span> Answered ({answeredCount})
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-outline-secondary border p-2 rounded-circle"></span> Unanswered ({questions.length - answeredCount})
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-primary p-2 rounded-circle"></span> Current Question
              </div>
            </div>

            <button
              onClick={() => setShowConfirmModal(true)}
              disabled={submitting}
              className="btn btn-ds-primary w-100 py-2 fw-semibold"
            >
              Submit Quiz Now
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content ds-card border p-3" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">Submit Current Affairs Quiz?</h5>
                <button type="button" className="btn-close" onClick={() => setShowConfirmModal(false)}></button>
              </div>
              <div className="modal-body py-3">
                <p className="text-secondary small mb-3">
                  You have answered <strong>{answeredCount}</strong> out of <strong>{questions.length}</strong> questions.
                  {questions.length - answeredCount > 0 && (
                    <span className="text-warning d-block mt-2">
                      <i className="bi bi-exclamation-triangle-fill me-1"></i>
                      You still have {questions.length - answeredCount} unanswered questions.
                    </span>
                  )}
                </p>
                <div className="p-3 rounded-3" style={{ backgroundColor: 'var(--bg-surface-secondary)' }}>
                  <div className="small fw-semibold text-muted mb-1">Session Summary</div>
                  <div className="small">Category: <strong>{selectedCategory}</strong></div>
                  <div className="small">Total Questions: <strong>{questions.length}</strong></div>
                </div>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setShowConfirmModal(false)}>
                  Continue Answering
                </button>
                <button type="button" className="btn btn-ds-primary btn-sm px-3" onClick={handleSubmitQuiz} disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Confirm & View Results'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
