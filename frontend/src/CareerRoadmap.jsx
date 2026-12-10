
import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Sparkles,
  Target,
  GraduationCap,
  BriefcaseBusiness,
  Code,
  Clock,
  CheckCircle,
  LoaderCircle,
  AlertCircle,
  Map,
  BookOpen,
  Trophy,
  Save,
  Download,
  FolderOpen,
  TrendingUp,
} from "lucide-react";
import "./CareerRoadmap.css";

const API_URL = "http://127.0.0.1:8000";
const STORAGE_KEY = "jobsathi_saved_career_roadmap";
const PROGRESS_KEY = "jobsathi_career_progress";

const getProgressId = (roadmap) =>
  `${roadmap?.target_role || "career"}_${(roadmap?.milestones || [])
    .map((item) => item.title)
    .join("_")}`;

const initialForm = {
  education: "",
  currentSkills: "",
  targetRole: "",
  experience: "Fresher",
  dailyHours: "2 hours",
  language: "English",
};

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[character]);

function CareerRoadmap({ onBack }) {
  const [form, setForm] = useState(initialForm);
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [savedRoadmap, setSavedRoadmap] = useState(null);
  const [saveMessage, setSaveMessage] = useState("");
  const [completedMilestones, setCompletedMilestones] = useState([]);

  // Load saved roadmap when the page opens
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);

      if (stored) {
        setSavedRoadmap(JSON.parse(stored));
      }
    } catch (err) {
      console.error("Could not load saved roadmap:", err);
    }
  }, []);

  // Restore milestone progress whenever a roadmap is loaded
  useEffect(() => {
    if (!roadmap) {
      setCompletedMilestones([]);
      return;
    }

    try {
      const allProgress = JSON.parse(
        localStorage.getItem(PROGRESS_KEY) || "{}"
      );

      const progressId = getProgressId(roadmap);
      const savedProgress = allProgress[progressId] || [];

      setCompletedMilestones(
        Array.from(
          { length: roadmap.milestones?.length || 0 },
          (_, index) => Boolean(savedProgress[index])
        )
      );
    } catch (err) {
      console.error("Could not load career progress:", err);
      setCompletedMilestones([]);
    }
  }, [roadmap]);

  const milestones = Array.isArray(roadmap?.milestones)
    ? roadmap.milestones
    : [];

  const completedCount = completedMilestones.filter(Boolean).length;

  const progressPercentage = milestones.length
    ? Math.round((completedCount / milestones.length) * 100)
    : 0;

  // Update form fields
  const updateField = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  // Generate AI roadmap
  const generateRoadmap = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSaveMessage("");
    setRoadmap(null);
    setCompletedMilestones([]);

    try {
      const response = await fetch(
        `${API_URL}/api/v1/career/roadmap`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.detail || data.message || "Unable to generate career roadmap."
        );
      }

      setRoadmap(data.roadmap);
    } catch (err) {
      setError(
        err.message || "Unable to connect to AI. Check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  // Save roadmap
  const saveRoadmap = () => {
    if (!roadmap) return;

    const savedData = {
      form,
      roadmap,
      savedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedData));
      setSavedRoadmap(savedData);
      setSaveMessage("Your career roadmap has been saved successfully.");
    } catch (err) {
      setSaveMessage("Unable to save roadmap. Browser storage may be full.");
    }
  };

  // Load saved roadmap
  const loadSavedRoadmap = () => {
    if (!savedRoadmap) return;

    setForm(savedRoadmap.form || initialForm);
    setRoadmap(savedRoadmap.roadmap);
    setError("");
    setSaveMessage("Your previously saved roadmap has been loaded.");
  };

  // Save milestone progress automatically
  const toggleMilestone = (index) => {
    const updatedProgress = [...completedMilestones];
    updatedProgress[index] = !updatedProgress[index];

    setCompletedMilestones(updatedProgress);

    try {
      const allProgress = JSON.parse(
        localStorage.getItem(PROGRESS_KEY) || "{}"
      );

      const progressId = getProgressId(roadmap);

      allProgress[progressId] = updatedProgress;

      localStorage.setItem(
        PROGRESS_KEY,
        JSON.stringify(allProgress)
      );

      setSaveMessage("Your learning progress has been saved automatically.");
    } catch (err) {
      setSaveMessage("Unable to save progress. Browser storage may be full.");
    }
  };

  // Download roadmap as PDF
  const downloadRoadmapPDF = () => {
    if (!roadmap) return;

    const skillGaps = Array.isArray(roadmap.skill_gaps)
      ? roadmap.skill_gaps
      : [];

    const milestoneHTML = milestones.map((milestone, index) => `
      <section class="milestone">
        <h3>
          ${completedMilestones[index] ? "✓ Completed" : "○ Pending"}
          - ${index + 1}. ${escapeHtml(milestone.title)}
        </h3>

        <p><strong>Duration:</strong> ${escapeHtml(milestone.duration)}</p>
        <p>${escapeHtml(milestone.description)}</p>

        ${
          Array.isArray(milestone.skills) && milestone.skills.length
            ? `<p><strong>Skills:</strong> ${milestone.skills.map(escapeHtml).join(", ")}</p>`
            : ""
        }

        ${
          Array.isArray(milestone.activities) && milestone.activities.length
            ? `<h4>Activities</h4><ul>${milestone.activities.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
            : ""
        }

        ${
          milestone.goal
            ? `<p><strong>Goal:</strong> ${escapeHtml(milestone.goal)}</p>`
            : ""
        }
      </section>
    `).join("");

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      setSaveMessage("Please allow pop-ups in your browser to download the PDF.");
      return;
    }

    const documentHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <title>JobSathi AI - Career Roadmap</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            color: #202633;
            line-height: 1.6;
            max-width: 850px;
            margin: 35px auto;
            padding: 20px;
          }
          h1 { color: #243b80; margin-bottom: 5px; }
          h2 { color: #304b9b; margin-top: 28px; }
          h3 { color: #344c91; margin-bottom: 5px; }
          .subtitle { color: #647084; }
          .overview, .advice {
            background: #f1f4fb;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .milestone {
            border-left: 4px solid #596fd0;
            padding: 8px 18px;
            margin: 18px 0;
            page-break-inside: avoid;
          }
          li { margin-bottom: 6px; }
          @media print {
            body { margin: 10mm; padding: 0; }
            .milestone { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <h1>JobSathi AI - Career Roadmap</h1>
        <p class="subtitle">Your Skills. Your Language. Your Career.</p>

        <h2>${escapeHtml(roadmap.target_role || form.targetRole)}</h2>
        <p>${escapeHtml(roadmap.career_summary)}</p>

        <div class="overview">
          <p><strong>Education:</strong> ${escapeHtml(form.education)}</p>
          <p><strong>Current Skills:</strong> ${escapeHtml(form.currentSkills)}</p>
          <p><strong>Experience:</strong> ${escapeHtml(form.experience)}</p>
          <p><strong>Daily Study Time:</strong> ${escapeHtml(form.dailyHours)}</p>
          <p><strong>Estimated Duration:</strong> ${escapeHtml(roadmap.estimated_duration || "Personalized")}</p>
          <p><strong>Progress:</strong> ${progressPercentage}% (${completedCount}/${milestones.length} milestones completed)</p>
        </div>

        ${
          roadmap.current_skill_assessment
            ? `<h2>Current Skill Assessment</h2><p>${escapeHtml(roadmap.current_skill_assessment)}</p>`
            : ""
        }

        ${
          skillGaps.length
            ? `<h2>Skills to Develop</h2><ul>${skillGaps.map((skill) => `<li>${escapeHtml(skill)}</li>`).join("")}</ul>`
            : ""
        }

        <h2>Your Learning Journey</h2>
        ${milestoneHTML}

        ${
          roadmap.final_advice
            ? `<h2>AI Career Advice</h2><div class="advice">${escapeHtml(roadmap.final_advice)}</div>`
            : ""
        }

        <p class="subtitle" style="margin-top:35px;">
          Generated by JobSathi AI
        </p>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(documentHTML);
    printWindow.document.close();
  };

  return (
    <div className="career-roadmap-page">
      <div className="roadmap-header">
        <div>
          <div className="roadmap-eyebrow">
            <Sparkles size={15} /> AI CAREER PLANNER
          </div>
          <h1>Your Career Roadmap</h1>
          <p>
            Discover your career path with a personalized AI learning plan.
          </p>
        </div>

        <button className="roadmap-back-button" onClick={onBack}>
          <ArrowLeft size={17} /> Dashboard
        </button>
      </div>

      <div className="roadmap-layout">
        <section className="roadmap-form-panel">
          <div className="roadmap-section-heading">
            <div className="roadmap-heading-icon">
              <Target size={21} />
            </div>
            <div>
              <h2>Build Your Career Path</h2>
              <p>Tell us about your current background.</p>
            </div>
          </div>

          <form onSubmit={generateRoadmap}>
            <div className="roadmap-field">
              <label htmlFor="education">
                <GraduationCap size={16} /> Education
              </label>
              <input
                id="education"
                name="education"
                value={form.education}
                onChange={updateField}
                placeholder="e.g. Diploma in Computer Science"
                required
              />
            </div>

            <div className="roadmap-field">
              <label htmlFor="currentSkills">
                <Code size={16} /> Current Skills
              </label>
              <textarea
                id="currentSkills"
                name="currentSkills"
                value={form.currentSkills}
                onChange={updateField}
                placeholder="e.g. Python basics, networking, HTML, communication"
                rows={3}
                required
              />
            </div>

            <div className="roadmap-field">
              <label htmlFor="targetRole">
                <BriefcaseBusiness size={16} /> Target Job Role
              </label>
              <input
                id="targetRole"
                name="targetRole"
                value={form.targetRole}
                onChange={updateField}
                placeholder="e.g. IT Support Engineer"
                required
              />
            </div>

            <div className="roadmap-two-fields">
              <div className="roadmap-field">
                <label htmlFor="experience">Experience</label>
                <select
                  id="experience"
                  name="experience"
                  value={form.experience}
                  onChange={updateField}
                >
                  <option>Fresher</option>
                  <option>Less than 1 year</option>
                  <option>1–3 years</option>
                  <option>3+ years</option>
                </select>
              </div>

              <div className="roadmap-field">
                <label htmlFor="dailyHours">
                  <Clock size={16} /> Daily Study Time
                </label>
                <select
                  id="dailyHours"
                  name="dailyHours"
                  value={form.dailyHours}
                  onChange={updateField}
                >
                  <option>1 hour</option>
                  <option>2 hours</option>
                  <option>3 hours</option>
                  <option>4+ hours</option>
                </select>
              </div>
            </div>

            <div className="roadmap-field">
              <label htmlFor="language">Preferred Language</label>
              <select
                id="language"
                name="language"
                value={form.language}
                onChange={updateField}
              >
                <option>English</option>
                <option>Telugu</option>
                <option>Hindi</option>
                <option>Tamil</option>
                <option>Kannada</option>
                <option>Malayalam</option>
              </select>
            </div>

            <button
              type="submit"
              className="generate-roadmap-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderCircle className="roadmap-spinner" size={19} />
                  Building Your Career Path...
                </>
              ) : (
                <>
                  <Sparkles size={19} />
                  Generate My AI Roadmap
                </>
              )}
            </button>

            {error && (
              <div className="roadmap-error">
                <AlertCircle size={18} />
                {error}
              </div>
            )}
          </form>

          {savedRoadmap && (
            <button
              type="button"
              className="generate-roadmap-button"
              style={{ marginTop: "12px" }}
              onClick={loadSavedRoadmap}
            >
              <FolderOpen size={18} />
              Load Saved Roadmap
            </button>
          )}

          {saveMessage && (
            <p role="status" style={{ marginTop: "12px", color: "#8bdfb0" }}>
              {saveMessage}
            </p>
          )}
        </section>

        <section className="roadmap-result-panel">
          {!roadmap && !loading && (
            <div className="roadmap-placeholder">
              <div className="roadmap-placeholder-icon">
                <Map size={38} />
              </div>
              <h2>Your future starts here</h2>
              <p>
                Complete your profile and generate a roadmap to discover
                your career milestones.
              </p>

              <div className="roadmap-placeholder-features">
                <span><CheckCircle size={15} /> Skill gap analysis</span>
                <span><CheckCircle size={15} /> Learning milestones</span>
                <span><CheckCircle size={15} /> Job readiness guidance</span>
              </div>
            </div>
          )}

          {loading && (
            <div className="roadmap-loading">
              <LoaderCircle className="roadmap-spinner" size={38} />
              <h2>AI is planning your future...</h2>
              <p>Analyzing your skills and career goals.</p>
            </div>
          )}

          {roadmap && (
            <div className="roadmap-generated">
              <div className="roadmap-result-heading">
                <div>
                  <span className="roadmap-result-label">
                    <Sparkles size={14} /> YOUR AI-GENERATED PLAN
                  </span>
                  <h2>{roadmap.target_role || form.targetRole}</h2>
                  <p>{roadmap.career_summary}</p>
                </div>
                <div className="roadmap-trophy-icon">
                  <Trophy size={25} />
                </div>
              </div>

              <div className="roadmap-overview">
                <div>
                  <span>Estimated Duration</span>
                  <strong>{roadmap.estimated_duration || "Personalized"}</strong>
                </div>
                <div>
                  <span>Daily Study Time</span>
                  <strong>{form.dailyHours}</strong>
                </div>
                <div>
                  <span>Milestones</span>
                  <strong>{milestones.length}</strong>
                </div>
              </div>

              {/* Career Progress Dashboard */}
              <div style={{
                margin: "22px 0",
                padding: "20px",
                borderRadius: "14px",
                background: "rgba(99, 102, 241, 0.10)",
                border: "1px solid rgba(129, 140, 248, 0.25)",
              }}>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginBottom: "16px",
                }}>
                  <div>
                    <h3 style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "9px",
                      margin: "0 0 6px",
                    }}>
                      <TrendingUp size={20} />
                      My Career Progress
                    </h3>
                    <p style={{ margin: 0, opacity: 0.75, fontSize: "13px" }}>
                      Track your learning journey
                    </p>
                  </div>

                  <strong style={{
                    fontSize: "30px",
                    color: "#9b9cff",
                  }}>
                    {progressPercentage}%
                  </strong>
                </div>

                <div style={{
                  width: "100%",
                  height: "11px",
                  borderRadius: "20px",
                  background: "rgba(255,255,255,0.12)",
                  overflow: "hidden",
                }}>
                  <div
                    style={{
                      width: `${progressPercentage}%`,
                      height: "100%",
                      borderRadius: "20px",
                      background: "linear-gradient(90deg, #6366f1, #22c55e)",
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>

                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "10px",
                  marginTop: "13px",
                  fontSize: "13px",
                }}>
                  <span>
                    <CheckCircle size={14} style={{ verticalAlign: "middle" }} />
                    {" "}{completedCount} Completed
                  </span>
                  <span>
                    {milestones.length - completedCount} Remaining
                  </span>
                  <span>{milestones.length} Total Milestones</span>
                </div>

                {progressPercentage === 100 && milestones.length > 0 && (
                  <p style={{
                    margin: "16px 0 0",
                    color: "#86efac",
                    fontWeight: 600,
                  }}>
                    🎉 Congratulations! You completed every roadmap milestone!
                  </p>
                )}
              </div>

              <div style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "10px",
                margin: "20px 0",
              }}>
                <button
                  type="button"
                  className="generate-roadmap-button"
                  onClick={saveRoadmap}
                >
                  <Save size={18} /> Save Roadmap
                </button>

                <button
                  type="button"
                  className="generate-roadmap-button"
                  onClick={downloadRoadmapPDF}
                >
                  <Download size={18} /> Download PDF
                </button>
              </div>

              {roadmap.current_skill_assessment && (
                <div className="roadmap-assessment">
                  <h3>Current Skill Assessment</h3>
                  <p>{roadmap.current_skill_assessment}</p>
                </div>
              )}

              {Array.isArray(roadmap.skill_gaps) &&
                roadmap.skill_gaps.length > 0 && (
                  <div className="roadmap-skill-gaps">
                    <h3><Target size={18} /> Skills to Develop</h3>
                    <div className="roadmap-tag-list">
                      {roadmap.skill_gaps.map((skill, index) => (
                        <span key={index}>{skill}</span>
                      ))}
                    </div>
                  </div>
                )}

              <div className="roadmap-milestones">
                <h3><BookOpen size={19} /> Your Learning Journey</h3>

                {milestones.map((milestone, index) => (
                  <div
                    className="roadmap-milestone"
                    key={index}
                    style={{
                      opacity: completedMilestones[index] ? 0.8 : 1,
                    }}
                  >
                    <div className="milestone-number">
                      {completedMilestones[index] ? (
                        <CheckCircle size={20} />
                      ) : (
                        index + 1
                      )}
                    </div>

                    <div className="milestone-content">
                      <div className="milestone-topline">
                        <h4 style={{
                          textDecoration: completedMilestones[index]
                            ? "line-through"
                            : "none",
                        }}>
                          {milestone.title}
                        </h4>
                        <span>{milestone.duration}</span>
                      </div>

                      <p>{milestone.description}</p>

                      {Array.isArray(milestone.skills) && (
                        <div className="roadmap-tag-list">
                          {milestone.skills.map((skill, skillIndex) => (
                            <span key={skillIndex}>{skill}</span>
                          ))}
                        </div>
                      )}

                      {Array.isArray(milestone.activities) && (
                        <ul>
                          {milestone.activities.map((activity, activityIndex) => (
                            <li key={activityIndex}>{activity}</li>
                          ))}
                        </ul>
                      )}

                      {milestone.goal && (
                        <div className="milestone-goal">
                          <CheckCircle size={15} />
                          <span><strong>Goal:</strong> {milestone.goal}</span>
                        </div>
                      )}

                      <label style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "9px",
                        marginTop: "15px",
                        cursor: "pointer",
                        fontSize: "14px",
                        fontWeight: 600,
                      }}>
                        <input
                          type="checkbox"
                          checked={Boolean(completedMilestones[index])}
                          onChange={() => toggleMilestone(index)}
                          style={{
                            width: "17px",
                            height: "17px",
                            accentColor: "#22c55e",
                            cursor: "pointer",
                          }}
                        />
                        {completedMilestones[index]
                          ? "Milestone Completed"
                          : "Mark as Completed"}
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              {roadmap.final_advice && (
                <div className="roadmap-final-advice">
                  <Sparkles size={19} />
                  <div>
                    <h3>AI Career Advice</h3>
                    <p>{roadmap.final_advice}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default CareerRoadmap;
