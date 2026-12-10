
import { useState } from "react";
import ResumeAnalyzer from "./ResumeAnalyzer";
import JobMatch from "./JobMatch";
import ResumeBuilder from "./ResumeBuilder";
import InterviewCoach from "./InterviewCoach";
import InterviewAnalytics from "./InterviewAnalytics";
import CareerRoadmap from "./CareerRoadmap";
import JobApplicationTracker from "./JobApplicationTracker";
import JobSearchAssistant from "./JobSearchAssistant";
import JobPortalSearch from "./JobPortalSearch";
import CareerMentor from "./CareerMentor";

import {
  LayoutDashboard,
  FileText,
  Target,
  Sparkles,
  MessageCircle,
  Map,
  Settings,
  Bell,
  Search,
  ArrowUpRight,
  Upload,
  ChevronDown,
  Menu,
  X,
  BriefcaseBusiness,
  TrendingUp,
  Clock3,
  Languages,
  Plus,
} from "lucide-react";

import "./App.css";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Resume Analyzer", icon: FileText },
  { name: "Job Match", icon: Target },
  { name: "Resume Builder", icon: Sparkles },
  { name: "Interview Coach", icon: MessageCircle },
  { name: "Interview Analytics", icon: TrendingUp },
  { name: "Career Roadmap", icon: Map },
  { name: "Job Application Tracker", icon: BriefcaseBusiness },
  { name: "AI Job Search Assistant", icon: Search },
  { name: "Job Portal Search", icon: BriefcaseBusiness },
  { name: "AI Career Mentor", icon: MessageCircle },
];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [language, setLanguage] = useState("English");
  const [mobileMenu, setMobileMenu] = useState(false);

  const features = [
    {
      title: "Resume Analyzer",
      description: "Analyze your resume and discover areas to improve.",
      icon: FileText,
      color: "purple",
      action: "Analyze Resume",
    },
    {
      title: "Job Match AI",
      description: "Compare your skills with real job requirements.",
      icon: Target,
      color: "blue",
      action: "Find Job Matches",
    },
    {
      title: "Resume Builder",
      description: "Create a professional, job-ready resume.",
      icon: Sparkles,
      color: "orange",
      action: "Build Resume",
    },
    {
      title: "Interview Coach",
      description: "Practice questions and improve your answers.",
      icon: MessageCircle,
      color: "green",
      action: "Start Practice",
    },
    {
      title: "Career Roadmap",
      description: "Discover skills to learn for your dream career.",
      icon: Map,
      color: "pink",
      action: "Explore Roadmap",
    },
  ];

  const openFeature = (name) => {
    setActivePage(name);
    setMobileMenu(false);
  };

  return (
    <div className="app-shell">
      {mobileMenu && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Sparkles size={23} />
          </div>

          <div>
            <h2>JobSathi<span>.AI</span></h2>
            <p>YOUR CAREER COMPANION</p>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
          >
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-label">MENU</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => openFeature(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>

                {item.name === "Job Match" && (
                  <span className="nav-new">AI</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <Sparkles size={20} />
            </div>

            <h4>Your career journey starts here!</h4>
            <p>Let AI help you take the next step.</p>

            <button onClick={() => openFeature("Career Roadmap")}>
              Explore careers <ArrowUpRight size={15} />
            </button>
          </div>

          <button
            className={`nav-item ${
              activePage === "Settings" ? "active" : ""
            }`}
            onClick={() => openFeature("Settings")}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="profile">
            <div className="avatar">JS</div>
            <div className="profile-info">
              <strong>Job Seeker</strong>
              <span>Free account</span>
            </div>
            <ChevronDown size={17} />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileMenu(true)}
          >
            <Menu size={22} />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{activePage}</strong>
          </div>

          <div className="topbar-actions">
            <label className="language-select">
              <Languages size={17} />

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option>English</option>
                <option>తెలుగు</option>
                <option>हिन्दी</option>
                <option>தமிழ்</option>
                <option>ಕನ್ನಡ</option>
                <option>മലയാളം</option>
                <option>मराठी</option>
                <option>বাংলা</option>
                <option>ગુજરાતી</option>
                <option>ਪੰਜਾਬੀ</option>
              </select>
            </label>

            <button className="icon-button" aria-label="Search">
              <Search size={19} />
            </button>

            <button
              className="icon-button notification"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span />
            </button>

            <div className="top-avatar">JS</div>
          </div>
        </header>

        <div className="page-content">
          {activePage === "Resume Analyzer" ? (
            <ResumeAnalyzer
              onBack={() => setActivePage("Dashboard")}
            />
          ) : activePage === "Job Match" ? (
            <JobMatch
              onBack={() => setActivePage("Dashboard")}
            />
          ) : activePage === "Resume Builder" ? (
            <ResumeBuilder
              onBack={() => setActivePage("Dashboard")}
            />
          ) : activePage === "Interview Coach" ? (
            <InterviewCoach
              onBack={() => setActivePage("Dashboard")}
            />
          ) : activePage === "Interview Analytics" ? (
            <InterviewAnalytics
              onBack={() => setActivePage("Dashboard")}
            />
          ) : activePage === "Career Roadmap" ? (
            <CareerRoadmap onBack={() => setActivePage("Dashboard")} />
        ) : activePage === "Job Application Tracker" ? (
            <JobApplicationTracker onBack={() => setActivePage("Dashboard")} />
        ) : activePage === "AI Job Search Assistant" ? (
            <JobSearchAssistant onBack={() => setActivePage("Dashboard")} />
        ) : activePage === "Job Portal Search" ? (
            <JobPortalSearch onBack={() => setActivePage("Dashboard")} />
        ) : activePage === "AI Career Mentor" ? (
            <CareerMentor onBack={() => setActivePage("Dashboard")} />
        ) : (
            <>
              <section className="welcome-section">
                <div>
                  <div className="welcome-tag">
                    <Sparkles size={14} />
                    AI-POWERED CAREER PLATFORM
                  </div>

                  <h1>
                    {activePage === "Dashboard" ? (
                      <>Your future starts <span>here.</span></>
                    ) : (
                      activePage
                    )}
                  </h1>

                  <p>
                    {activePage === "Dashboard"
                      ? "Build your skills, discover opportunities, and move closer to your dream job."
                      : `Welcome to ${activePage}. Your career journey continues here.`}
                  </p>
                </div>

                <div className="welcome-decoration">
                  <div className="decoration-circle circle-one" />
                  <div className="decoration-circle circle-two" />
                  <Sparkles size={46} />
                </div>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon purple">
                    <FileText size={21} />
                  </div>

                  <div className="stat-details">
                    <span>Resume Score</span>
                    <h2>-- <small>/ 100</small></h2>
                    <p>Upload your resume to begin</p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon blue">
                    <BriefcaseBusiness size={21} />
                  </div>

                  <div className="stat-details">
                    <span>Job Matches</span>
                    <h2>--</h2>
                    <p>Discover matching opportunities</p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon green">
                    <TrendingUp size={21} />
                  </div>

                  <div className="stat-details">
                    <span>Skills Identified</span>
                    <h2>--</h2>
                    <p>Understand your skill profile</p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon orange">
                    <Clock3 size={21} />
                  </div>

                  <div className="stat-details">
                    <span>Career Progress</span>
                    <h2>Start</h2>
                    <p>Your journey begins today</p>
                  </div>
                </div>
              </section>

              <section className="section-heading">
                <div>
                  <h2>Your AI Career Tools</h2>
                  <p>
                    Everything you need to move forward in your career.
                  </p>
                </div>

                <span className="powered-label">
                  <Sparkles size={14} /> Powered by AI
                </span>
              </section>

              <section className="features-grid">
                {features.map((feature) => {
                  const Icon = feature.icon;

                  return (
                    <article
                      className="feature-card"
                      key={feature.title}
                    >
                      <div className={`feature-icon ${feature.color}`}>
                        <Icon size={23} />
                      </div>

                      <h3>{feature.title}</h3>
                      <p>{feature.description}</p>

                      <button
                        onClick={() =>
                          openFeature(
                            feature.title === "Job Match AI"
                              ? "Job Match"
                              : feature.title
                          )
                        }
                      >
                        {feature.action}
                        <ArrowUpRight size={16} />
                      </button>
                    </article>
                  );
                })}
              </section>

              <section className="bottom-grid">
                <div className="upload-panel">
                  <div className="panel-icon">
                    <Upload size={22} />
                  </div>

                  <div className="upload-content">
                    <h3>Start with your resume</h3>

                    <p>
                      Upload your existing resume and let JobSathi AI
                      understand your skills and experience.
                    </p>

                    <button
                      onClick={() => openFeature("Resume Analyzer")}
                    >
                      <Plus size={17} /> Analyze my resume
                    </button>
                  </div>

                  <FileText
                    className="upload-decoration"
                    size={76}
                  />
                </div>

                <div className="language-panel">
                  <div className="language-panel-title">
                    <Languages size={20} />
                    <h3>Your language, your journey</h3>
                  </div>

                  <p>
                    Explore a career assistant designed for India's
                    diverse languages.
                  </p>

                  <div className="language-tags">
                    <span>English</span>
                    <span>తెలుగు</span>
                    <span>हिन्दी</span>
                    <span>தமிழ்</span>
                    <span>+5 more</span>
                  </div>
                </div>
              </section>

              <footer className="footer">
                <span>© 2026 JobSathi AI</span>
                <span>
                  Built for India's next generation of talent.
                </span>
              </footer>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
