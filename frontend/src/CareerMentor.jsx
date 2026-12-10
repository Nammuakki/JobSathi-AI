
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Bot,
  Send,
  User,
  Sparkles,
  LoaderCircle,
  MessageCircle,
  Trash2,
  UserRound,
  ChevronDown,
  CheckCircle2,
  BookOpen,
  RotateCcw,
  Trophy,
} from "lucide-react";
import "./CareerMentor.css";

const API_URL = "http://127.0.0.1:8000";

const STORAGE_KEY = "jobsathi_career_mentor_history";
const PROFILE_STORAGE_KEY = "jobsathi_career_mentor_profile";
const PROGRESS_STORAGE_KEY = "jobsathi_career_mentor_progress";

const initialProfile = {
  education: "Diploma in Computer Science Engineering, 2022, 68.86%",
  skills: "Basic networking, troubleshooting, Python, HTML, CSS",
  experience: "Fresher",
  target_role: "Junior IT Support Engineer",
  location: "Hyderabad / Visakhapatnam",
  career_goal: "Get my first IT job and grow in the IT industry",
};

const learningDays = [
  "Introduction to IT Support",
  "IP Addressing and OSI Model",
  "Network Troubleshooting Basics",
  "Windows Operating System Basics",
  "Windows Settings and Control Panel",
  "Device Manager and Drivers",
  "Windows Command Line Basics",
  "ipconfig and Network Commands",
  "ping, tracert and nslookup",
  "DNS and DHCP Fundamentals",
  "Computer Hardware Fundamentals",
  "RAM, CPU, Storage and Motherboard",
  "Printer Troubleshooting",
  "Software Installation and Issues",
  "User Accounts and Permissions",
  "Basic Cybersecurity and Antivirus",
  "IT Ticketing Systems",
  "ServiceNow and Jira Fundamentals",
  "Remote Desktop and Remote Support",
  "Common Helpdesk Scenarios",
  "Linux Fundamentals",
  "Basic Linux Commands",
  "Python Basics for IT Support",
  "Simple Python Automation",
  "Build a Troubleshooting Project",
  "Create Your IT Support Resume",
  "LinkedIn and Job Portal Preparation",
  "IT Support Interview Questions",
  "Mock Interview Practice",
  "Final Revision and Job Applications",
];

const suggestedQuestions = [
  "Which IT job is suitable for a fresher?",
  "How can I get an IT support job without a degree?",
  "Create a 30-day career improvement plan.",
  "Which technical skills should I learn next?",
];

function CareerMentor({ onBack }) {
  const [language, setLanguage] = useState("English");

  const [profile, setProfile] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(PROFILE_STORAGE_KEY)
      );

      return saved
        ? { ...initialProfile, ...saved }
        : initialProfile;
    } catch {
      return initialProfile;
    }
  });

  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [progress, setProgress] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(PROGRESS_STORAGE_KEY)
      ) || {};
    } catch {
      return {};
    }
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showProfile, setShowProfile] = useState(false);

  const bottomRef = useRef(null);

  const completedDays = learningDays.filter(
    (_, index) => progress[index + 1] === true
  ).length;

  const progressPercentage = Math.round(
    (completedDays / learningDays.length) * 100
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem(
      PROFILE_STORAGE_KEY,
      JSON.stringify(profile)
    );
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify(progress)
    );
  }, [progress]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, loading]);

  const updateProfile = (field, value) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const toggleDay = (dayNumber) => {
    setProgress((previous) => ({
      ...previous,
      [dayNumber]: !previous[dayNumber],
    }));
  };

  const resetProgress = () => {
    if (
      window.confirm(
        "Are you sure you want to reset all 30 days of learning progress?"
      )
    ) {
      setProgress({});
    }
  };

  const sendMessage = async (customMessage) => {
    const question = (customMessage || message).trim();

    if (!question || loading) return;

    setMessage("");
    setError("");
    setLoading(true);

    const userMessage = {
      role: "user",
      content: question,
    };

    try {
      const response = await fetch(
        `${API_URL}/api/v1/career/mentor`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: question,
            language,
            profile,
            history: history.slice(-10),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to get a mentor response."
        );
      }

      if (!data.success || !data.mentor_reply) {
        throw new Error("Invalid response from AI Career Mentor.");
      }

      setHistory((previous) => [
        ...previous,
        userMessage,
        {
          role: "assistant",
          content: data.mentor_reply,
        },
      ]);
    } catch (err) {
      setHistory((previous) => [...previous, userMessage]);
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearConversation = () => {
    if (loading) return;

    if (window.confirm("Clear your Career Mentor conversation?")) {
      setHistory([]);
      setError("");
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="mentor-page">
      <div className="mentor-header">
        <button className="mentor-back" onClick={onBack}>
          <ArrowLeft size={18} />
          <span>Dashboard</span>
        </button>

        <div className="mentor-heading">
          <div className="mentor-heading-icon">
            <Bot size={25} />
          </div>
          <div>
            <h2>AI Career Mentor</h2>
            <p>Your personal career guidance assistant</p>
          </div>
        </div>

        <button
          className="mentor-clear"
          onClick={clearConversation}
          disabled={loading || history.length === 0}
          title="Clear conversation"
        >
          <Trash2 size={17} />
          <span>Clear Chat</span>
        </button>
      </div>

      <div className="mentor-toolbar">
        <div className="mentor-language">
          <label htmlFor="mentor-language">
            Response Language
          </label>

          <select
            id="mentor-language"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            <option>English</option>
            <option>Telugu</option>
            <option>Hindi</option>
            <option>Tamil</option>
            <option>Kannada</option>
            <option>Malayalam</option>
            <option>Marathi</option>
            <option>Bengali</option>
            <option>Gujarati</option>
            <option>Punjabi</option>
          </select>
        </div>

        <button
          className="mentor-profile-toggle"
          onClick={() => setShowProfile((previous) => !previous)}
        >
          <UserRound size={17} />
          Career Profile
          <ChevronDown
            size={16}
            className={showProfile ? "mentor-chevron-open" : ""}
          />
        </button>
      </div>

      {showProfile && (
        <div className="mentor-profile-panel">
          <div className="mentor-profile-title">
            <h3>Your Career Profile</h3>
            <p>
              Your details are automatically saved on this device.
            </p>
          </div>

          <div className="mentor-profile-grid">
            <div className="mentor-field">
              <label>Education</label>
              <input
                value={profile.education}
                onChange={(event) =>
                  updateProfile("education", event.target.value)
                }
                placeholder="Example: Diploma in CSE"
              />
            </div>

            <div className="mentor-field">
              <label>Current Skills</label>
              <input
                value={profile.skills}
                onChange={(event) =>
                  updateProfile("skills", event.target.value)
                }
                placeholder="Networking, Python, HTML..."
              />
            </div>

            <div className="mentor-field">
              <label>Experience</label>
              <select
                value={profile.experience}
                onChange={(event) =>
                  updateProfile("experience", event.target.value)
                }
              >
                <option>Fresher</option>
                <option>Less than 1 year</option>
                <option>1-2 years</option>
                <option>3-5 years</option>
                <option>5+ years</option>
              </select>
            </div>

            <div className="mentor-field">
              <label>Target Job Role</label>
              <input
                value={profile.target_role}
                onChange={(event) =>
                  updateProfile("target_role", event.target.value)
                }
                placeholder="Example: IT Support Engineer"
              />
            </div>

            <div className="mentor-field">
              <label>Preferred Location</label>
              <input
                value={profile.location}
                onChange={(event) =>
                  updateProfile("location", event.target.value)
                }
                placeholder="Example: Hyderabad"
              />
            </div>

            <div className="mentor-field">
              <label>Career Goal</label>
              <input
                value={profile.career_goal}
                onChange={(event) =>
                  updateProfile("career_goal", event.target.value)
                }
                placeholder="Example: Get my first IT job"
              />
            </div>
          </div>
        </div>
      )}

      {/* 30-DAY LEARNING TRACKER */}
      <section className="mentor-progress-panel">
        <div className="mentor-progress-heading">
          <div>
            <span className="mentor-progress-eyebrow">
              YOUR LEARNING JOURNEY
            </span>
            <h3>
              <BookOpen size={21} />
              30-Day Learning Tracker
            </h3>
            <p>Complete each day's learning activities and track your growth.</p>
          </div>

          <button
            className="mentor-reset-progress"
            onClick={resetProgress}
            disabled={completedDays === 0}
            title="Reset learning progress"
          >
            <RotateCcw size={15} />
            Reset
          </button>
        </div>

        <div className="mentor-progress-stats">
          <div>
            <strong>{completedDays}/30</strong>
            <span>Days completed</span>
          </div>

          <div>
            <strong>{30 - completedDays}</strong>
            <span>Days remaining</span>
          </div>

          <div>
            <strong>{progressPercentage}%</strong>
            <span>Overall progress</span>
          </div>
        </div>

        <div
          className="mentor-progress-track"
          role="progressbar"
          aria-valuenow={progressPercentage}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Learning progress"
        >
          <div
            className="mentor-progress-fill"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        {completedDays === 30 && (
          <div className="mentor-progress-success">
            <Trophy size={19} />
            Congratulations! You completed all 30 learning days!
          </div>
        )}

        <div className="mentor-days-grid">
          {learningDays.map((day, index) => {
            const dayNumber = index + 1;
            const isCompleted = progress[dayNumber] === true;

            return (
              <div
                key={dayNumber}
                className={`mentor-day-card ${
                  isCompleted ? "mentor-day-completed" : ""
                }`}
              >
                <div className="mentor-day-info">
                  <span className="mentor-day-number">
                    DAY {dayNumber}
                  </span>
                  <strong>{day}</strong>
                </div>

                <button
                  className="mentor-day-toggle"
                  onClick={() => toggleDay(dayNumber)}
                  aria-pressed={isCompleted}
                >
                  <CheckCircle2 size={17} />
                  {isCompleted ? "Completed" : "Mark Complete"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <div className="mentor-chat-container">
        {history.length === 0 ? (
          <div className="mentor-welcome">
            <div className="mentor-welcome-icon">
              <Sparkles size={32} />
            </div>

            <h2>Welcome to Your Career Mentor</h2>

            <p>
              Ask anything about jobs, education, skills,
              career growth and interview preparation.
            </p>

            <div className="mentor-suggestions">
              <h4>Try asking</h4>

              {suggestedQuestions.map((question, index) => (
                <button
                  key={index}
                  onClick={() => sendMessage(question)}
                  disabled={loading}
                >
                  <MessageCircle size={16} />
                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mentor-messages">
            {history.map((item, index) => (
              <div
                key={index}
                className={`mentor-message ${
                  item.role === "user"
                    ? "mentor-user-message"
                    : "mentor-ai-message"
                }`}
              >
                <div className="mentor-avatar">
                  {item.role === "user" ? (
                    <User size={18} />
                  ) : (
                    <Bot size={19} />
                  )}
                </div>

                <div className="mentor-message-content">
                  <span className="mentor-message-label">
                    {item.role === "user"
                      ? "You"
                      : "JobSathi Mentor"}
                  </span>

                  <div className="mentor-message-text">
                    {item.content}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="mentor-message mentor-ai-message">
                <div className="mentor-avatar">
                  <Bot size={19} />
                </div>

                <div className="mentor-loading">
                  <LoaderCircle
                    size={18}
                    className="mentor-spin"
                  />
                  Your mentor is thinking...
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}

        {error && (
          <div className="mentor-error">
            {error}
            <button onClick={() => setError("")}>Dismiss</button>
          </div>
        )}

        <div className="mentor-composer">
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask your career question..."
            rows={2}
            disabled={loading}
          />

          <button
            className="mentor-send"
            onClick={() => sendMessage()}
            disabled={loading || !message.trim()}
            title="Send message"
          >
            {loading ? (
              <LoaderCircle
                size={20}
                className="mentor-spin"
              />
            ) : (
              <Send size={20} />
            )}
          </button>
        </div>

        <p className="mentor-disclaimer">
          AI-generated career guidance. Always verify job eligibility
          and requirements with the employer.
        </p>
      </div>
    </div>
  );
}

export default CareerMentor;
