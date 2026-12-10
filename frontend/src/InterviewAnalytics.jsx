
import { useMemo, useState } from "react";
import {
  BarChart3,
  TrendingUp,
  Award,
  Target,
  Brain,
  MessageCircle,
  CalendarDays,
  RefreshCw,
  Trophy,
  AlertCircle,
  Sparkles,
  LoaderCircle,
  CheckCircle,
  BookOpen,
} from "lucide-react";
import "./InterviewAnalytics.css";

const HISTORY_KEY = "jobsathi_interview_history";
const API_URL = "http://127.0.0.1:8000";

function readHistory() {
  try {
    const data = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function average(values) {
  const valid = values.filter((value) => Number.isFinite(Number(value)));
  if (!valid.length) return 0;

  return Math.round(
    valid.reduce((sum, value) => sum + Number(value), 0) / valid.length
  );
}

function AnalyticsCard({ icon: Icon, label, value, description, color }) {
  return (
    <div className="analytics-stat-card">
      <div className={`analytics-stat-icon ${color}`}>
        <Icon size={21} />
      </div>
      <div>
        <span>{label}</span>
        <h2>{value}</h2>
        <p>{description}</p>
      </div>
    </div>
  );
}

function InterviewAnalytics({ onBack }) {
  const [history, setHistory] = useState(readHistory);
  const [plan, setPlan] = useState(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState("");

  const analytics = useMemo(() => {
    const sessions = history;
    const scores = sessions.map(
      (item) => Number(item.averageScore) || 0
    );

    const allAnswers = sessions.flatMap((session) =>
      Array.isArray(session.answers) ? session.answers : []
    );

    const evaluations = allAnswers
      .map((item) => item.evaluation)
      .filter(Boolean);

    const technical = average(
      evaluations.map((item) => item.technical_accuracy)
    );

    const communication = average(
      evaluations.map((item) => item.communication)
    );

    const relevance = average(
      evaluations.map((item) => item.relevance)
    );

    const improvementCounts = {};

    evaluations.forEach((item) => {
      const suggestions = [
        ...(Array.isArray(item.improvements) ? item.improvements : []),
        ...(Array.isArray(item.missing_points) ? item.missing_points : []),
      ];

      suggestions.forEach((suggestion) => {
        if (typeof suggestion !== "string" || !suggestion.trim()) return;

        const key = suggestion.trim();
        improvementCounts[key] = (improvementCounts[key] || 0) + 1;
      });
    });

    const weakAreas = Object.entries(improvementCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {
      totalSessions: sessions.length,
      averageScore: average(scores),
      bestScore: scores.length ? Math.max(...scores) : 0,
      totalAnswers: allAnswers.length,
      technical,
      communication,
      relevance,
      weakAreas,
      recentSessions: sessions.slice(0, 7),
    };
  }, [history]);

  const refreshHistory = () => {
    setHistory(readHistory());
    setPlan(null);
    setPlanError("");
  };

  const generateImprovementPlan = async () => {
    if (!history.length) {
      setPlanError("Complete an interview first to generate your plan.");
      return;
    }

    setPlanLoading(true);
    setPlanError("");
    setPlan(null);

    try {
      const latestSession = history[0];

      const response = await fetch(
        `${API_URL}/api/v1/interview/improvement-plan`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            role: latestSession.role || "Entry-Level Candidate",
            category: latestSession.category || "Technical",
            difficulty: latestSession.difficulty || "Beginner",
            interview_history: history.slice(0, 20),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.detail || data.message || "Could not generate your improvement plan."
        );
      }

      setPlan(data.improvement_plan);
    } catch (error) {
      setPlanError(
        error.message ||
          "Unable to connect to AI. Please check that your backend is running."
      );
    } finally {
      setPlanLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "Date unavailable";

    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const performanceBars = [
    { label: "Technical Accuracy", score: analytics.technical, icon: Brain },
    { label: "Communication", score: analytics.communication, icon: MessageCircle },
    { label: "Answer Relevance", score: analytics.relevance, icon: Target },
  ];

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div>
          <div className="analytics-eyebrow">
            <BarChart3 size={15} /> PERFORMANCE CENTER
          </div>
          <h1>Interview Analytics</h1>
          <p>Track your interview performance and discover where to improve.</p>
        </div>

        <button className="analytics-refresh" onClick={refreshHistory}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {analytics.totalSessions === 0 ? (
        <div className="analytics-empty">
          <div className="analytics-empty-icon">
            <BarChart3 size={34} />
          </div>
          <h2>Your analytics journey starts here</h2>
          <p>
            Complete an interview in Interview Coach. Your scores and
            improvement areas will appear here.
          </p>
          <button onClick={onBack}>Back to Dashboard</button>
        </div>
      ) : (
        <>
          <div className="analytics-stats-grid">
            <AnalyticsCard
              icon={CalendarDays}
              label="Interviews Completed"
              value={analytics.totalSessions}
              description="Total practice sessions"
              color="purple"
            />

            <AnalyticsCard
              icon={TrendingUp}
              label="Average Score"
              value={`${analytics.averageScore}/100`}
              description="Across all interviews"
              color="blue"
            />

            <AnalyticsCard
              icon={Trophy}
              label="Best Score"
              value={`${analytics.bestScore}/100`}
              description="Your highest session score"
              color="green"
            />

            <AnalyticsCard
              icon={Award}
              label="Answers Evaluated"
              value={analytics.totalAnswers}
              description="AI-evaluated answers"
              color="orange"
            />
          </div>

          {/* AI IMPROVEMENT ADVISOR */}
          <section className="analytics-panel improvement-advisor">
            <div className="analytics-panel-heading">
              <div>
                <h2>
                  <Sparkles size={20} /> AI Career Improvement Advisor
                </h2>
                <p>
                  Let AI analyze your interview history and build a personalized
                  7-day improvement plan.
                </p>
              </div>
              <Brain size={24} />
            </div>

            <div className="advisor-summary">
              <div>
                <strong>{analytics.totalSessions}</strong>
                <span>Sessions analyzed</span>
              </div>
              <div>
                <strong>{analytics.averageScore}/100</strong>
                <span>Current average</span>
              </div>
              <div>
                <strong>{analytics.weakAreas.length}</strong>
                <span>Improvement areas found</span>
              </div>
            </div>

            <button
              className="generate-plan-button"
              onClick={generateImprovementPlan}
              disabled={planLoading}
            >
              {planLoading ? (
                <>
                  <LoaderCircle className="advisor-spinner" size={18} />
                  Analyzing Your Performance...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Generate My 7-Day AI Plan
                </>
              )}
            </button>

            {planError && (
              <div className="advisor-error">
                <AlertCircle size={18} />
                <span>{planError}</span>
              </div>
            )}

            {plan && (
              <div className="improvement-plan-result">
                <div className="plan-success-heading">
                  <CheckCircle size={21} />
                  <div>
                    <h3>Your Personalized Improvement Plan</h3>
                    <p>AI-generated using your interview performance.</p>
                  </div>
                </div>

                <div className="plan-assessment">
                  <h3>Overall Assessment</h3>
                  <p>{plan.overall_assessment}</p>
                  <div className="plan-average-score">
                    Average Score: <strong>{plan.average_score}/100</strong>
                  </div>
                </div>

                <div className="plan-insights-grid">
                  <div className="plan-insight-card">
                    <h3><Trophy size={18} /> Top Strengths</h3>
                    <ul>
                      {(plan.top_strengths || []).map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="plan-insight-card">
                    <h3><Target size={18} /> Priority Areas</h3>
                    <ul>
                      {(plan.priority_areas || []).map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="plan-days-heading">
                  <div>
                    <h3><CalendarDays size={20} /> Your 7-Day Learning Roadmap</h3>
                    <p>Follow these daily activities to improve your interview skills.</p>
                  </div>
                  <BookOpen size={23} />
                </div>

                <div className="plan-days-list">
                  {(plan.days || []).map((day) => (
                    <div className="plan-day-card" key={day.day}>
                      <div className="plan-day-number">
                        <span>DAY</span>
                        <strong>{day.day}</strong>
                      </div>

                      <div className="plan-day-content">
                        <h3>{day.title}</h3>
                        <p className="plan-day-focus">{day.focus}</p>

                        <strong className="plan-activities-title">
                          Activities
                        </strong>

                        <ul>
                          {(day.activities || []).map((activity, index) => (
                            <li key={index}>{activity}</li>
                          ))}
                        </ul>

                        <div className="plan-day-goal">
                          <Target size={16} />
                          <span><strong>Daily Goal:</strong> {day.goal}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="plan-final-advice">
                  <Sparkles size={20} />
                  <div>
                    <h3>AI's Final Advice</h3>
                    <p>{plan.final_advice}</p>
                  </div>
                </div>
              </div>
            )}
          </section>

          <div className="analytics-main-grid">
            <section className="analytics-panel">
              <div className="analytics-panel-heading">
                <div>
                  <h2>Skill Performance</h2>
                  <p>Your average scores across evaluated answers</p>
                </div>
                <TrendingUp size={20} />
              </div>

              <div className="performance-list">
                {performanceBars.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div className="performance-item" key={item.label}>
                      <div className="performance-label">
                        <span><Icon size={17} /> {item.label}</span>
                        <strong>{item.score}/100</strong>
                      </div>

                      <div className="performance-track">
                        <div
                          className="performance-fill"
                          style={{
                            width: `${Math.min(100, item.score)}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="analytics-panel">
              <div className="analytics-panel-heading">
                <div>
                  <h2>Improvement Areas</h2>
                  <p>Suggestions from your AI evaluations</p>
                </div>
                <AlertCircle size={20} />
              </div>

              {analytics.weakAreas.length > 0 ? (
                <div className="weak-area-list">
                  {analytics.weakAreas.map(([area, count], index) => (
                    <div className="weak-area-item" key={`${area}-${index}`}>
                      <span className="weak-area-number">{index + 1}</span>
                      <p>{area}</p>
                      <span className="weak-area-count">{count}×</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="analytics-no-data">
                  No improvement suggestions available yet.
                </div>
              )}
            </section>
          </div>

          <section className="analytics-panel analytics-history-panel">
            <div className="analytics-panel-heading">
              <div>
                <h2>Interview History</h2>
                <p>Your latest completed practice sessions</p>
              </div>
              <span className="history-count">
                {analytics.totalSessions} sessions
              </span>
            </div>

            <div className="analytics-history-list">
              {analytics.recentSessions.map((session) => (
                <div className="analytics-history-item" key={session.id}>
                  <div className="history-session-icon">
                    <MessageCircle size={19} />
                  </div>

                  <div className="history-session-info">
                    <strong>{session.role || "Interview Practice"}</strong>
                    <span>
                      {session.category || "General"} ·{" "}
                      {session.difficulty || "Beginner"} ·{" "}
                      {formatDate(session.date)}
                    </span>
                  </div>

                  <div className="history-session-score">
                    <strong>{Number(session.averageScore) || 0}/100</strong>
                    <span>Average score</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default InterviewAnalytics;
