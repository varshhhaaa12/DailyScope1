import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { progressService } from '../services/quizService';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function Progress() {
  const [metrics, setMetrics] = useState(null);
  const [recentAttempts, setRecentAttempts] = useState([]);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      setLoading(true);
      const [summaryData, charts] = await Promise.all([
        progressService.getSummary(),
        progressService.getChartData()
      ]);

      if (summaryData.success) {
        setMetrics(summaryData.metrics);
        setRecentAttempts(summaryData.recent_attempts || []);
      }
      if (charts.success) {
        setChartData(charts);
      }
    } catch (err) {
      console.error('Failed to load progress data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Calculating your study analytics..." />;
  }

  // 1. Line Chart Data (Score Trends)
  const lineChartData = {
    labels: chartData?.score_trend?.labels?.length ? chartData.score_trend.labels : ['No Attempts Yet'],
    datasets: [
      {
        label: 'Accuracy Score (%)',
        data: chartData?.score_trend?.scores?.length ? chartData.score_trend.scores : [0],
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
        tension: 0.35,
        fill: true,
        pointBackgroundColor: '#2563eb',
        pointRadius: 5
      }
    ]
  };

  // 2. Bar Chart Data (Category Performance)
  const barChartData = {
    labels: chartData?.category_data?.labels?.length ? chartData.category_data.labels : ['No Categories Yet'],
    datasets: [
      {
        label: 'Average Score (%)',
        data: chartData?.category_data?.avg_scores?.length ? chartData.category_data.avg_scores : [0],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
          'rgba(6, 182, 212, 0.8)',
          'rgba(236, 72, 153, 0.8)'
        ],
        borderRadius: 8
      }
    ]
  };

  // 3. Doughnut Chart Data (Study Distribution)
  const doughnutData = {
    labels: chartData?.activity_distribution?.labels || ['Bookmarks', 'Notes', 'Quizzes', 'Events'],
    datasets: [
      {
        data: chartData?.activity_distribution?.data?.some(v => v > 0)
          ? chartData.activity_distribution.data
          : [1, 1, 1, 1],
        backgroundColor: [
          '#3b82f6',
          '#10b981',
          '#f59e0b',
          '#6366f1'
        ],
        borderWidth: 0
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: 'var(--text-secondary)'
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: { color: 'rgba(150, 150, 150, 0.1)' }
      },
      x: {
        grid: { display: false }
      }
    }
  };

  return (
    <div className="progress-page pb-5">
      <div className="mb-4">
        <h3 className="fw-bold mb-1">Learning Progress & Accuracy Dashboard</h3>
        <p className="text-secondary small mb-0">
          Track preparation consistency, quiz accuracy trajectories, and topical domain strengths.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-2">
          <StatCard
            title="Quizzes Taken"
            value={metrics?.total_quizzes ?? 0}
            icon="bi-check2-all"
            iconColor="primary"
          />
        </div>
        <div className="col-6 col-lg-2">
          <StatCard
            title="Average Score"
            value={`${metrics?.avg_score ?? 0}%`}
            icon="bi-percent"
            iconColor="success"
            iconBg="rgba(16, 185, 129, 0.1)"
          />
        </div>
        <div className="col-6 col-lg-2">
          <StatCard
            title="Highest Score"
            value={`${metrics?.highest_score ?? 0}%`}
            icon="bi-trophy-fill"
            iconColor="warning"
            iconBg="rgba(245, 158, 11, 0.1)"
          />
        </div>
        <div className="col-6 col-lg-2">
          <StatCard
            title="Saved Articles"
            value={metrics?.total_bookmarks ?? 0}
            icon="bi-bookmark-star-fill"
            iconColor="info"
            iconBg="rgba(6, 182, 212, 0.1)"
          />
        </div>
        <div className="col-6 col-lg-2">
          <StatCard
            title="Study Notes"
            value={metrics?.total_notes ?? 0}
            icon="bi-journal-richtext"
            iconColor="primary"
          />
        </div>
        <div className="col-6 col-lg-2">
          <StatCard
            title="Goals Done"
            value={metrics?.completed_events ?? 0}
            icon="bi-calendar-check-fill"
            iconColor="danger"
            iconBg="rgba(239, 68, 68, 0.1)"
          />
        </div>
      </div>

      {/* Chart Visualizations Row */}
      <div className="row g-4 mb-4">
        {/* Score Trend Line Chart */}
        <div className="col-lg-8">
          <div className="card ds-card p-4 h-100">
            <h6 className="fw-bold mb-3">Quiz Score Accuracy Trend</h6>
            <div style={{ height: 280 }}>
              <Line data={lineChartData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* Study Activity Distribution */}
        <div className="col-lg-4">
          <div className="card ds-card p-4 h-100">
            <h6 className="fw-bold mb-3">Study Activity Composition</h6>
            <div style={{ height: 240 }} className="position-relative">
              <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false }} />
            </div>
            <div className="text-center text-muted small mt-2">
              Distribution of notes, bookmarks, and testing activities
            </div>
          </div>
        </div>
      </div>

      {/* Category Performance Bar Chart & Recent Quiz Attempts */}
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card ds-card p-4 h-100">
            <h6 className="fw-bold mb-3">Performance by Category</h6>
            <div style={{ height: 260 }}>
              <Bar data={barChartData} options={chartOptions} />
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card ds-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h6 className="fw-bold mb-0">Recent Quiz Attempt Log</h6>
              <span className="badge bg-secondary bg-opacity-10 text-secondary">Verified Records</span>
            </div>

            {recentAttempts.length === 0 ? (
              <div className="text-center text-muted py-4 small">
                No quiz attempts logged yet.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.85rem' }}>
                  <thead>
                    <tr className="text-muted">
                      <th>Date</th>
                      <th>Category</th>
                      <th>Score</th>
                      <th>Accuracy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentAttempts.map(att => (
                      <tr key={att.id}>
                        <td>{att.completed_at ? new Date(att.completed_at).toLocaleDateString() : 'Recent'}</td>
                        <td>
                          <span className="badge bg-primary bg-opacity-10 text-primary">{att.category}</span>
                        </td>
                        <td className="fw-semibold">{att.score} / {att.total_questions}</td>
                        <td>
                          <span className={`badge ${att.percentage >= 70 ? 'bg-success' : 'bg-warning text-dark'}`}>
                            {att.percentage}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
