
import { useState } from "react";
import {
  ArrowLeft,
  Sparkles,
  Search,
  BriefcaseBusiness,
  Target,
  BookOpen,
  Building2,
  CheckCircle,
  LoaderCircle,
  AlertCircle,
  TrendingUp,
} from "lucide-react";
import "./JobSearchAssistant.css";

const API_URL = "http://127.0.0.1:8000";

function JobSearchAssistant({ onBack }) {
  const [form, setForm] = useState({
    resume_text: "",
    target_role: "",
    location: "Hyderabad",
    experience: "Fresher",
    language: "English",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const generateStrategy = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!form.resume_text.trim() || !form.target_role.trim()) {
      setError("Please enter your resume details and target job role.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/v1/job-search/assistant`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to generate your job search strategy."
        );
      }

      if (!data.success || !data.job_search_strategy) {
        throw new Error("The AI returned an invalid response.");
      }

      setResult(data.job_search_strategy);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="job-search-page">
      <div className="job-search-header">
        <button className="js-back-btn" onClick={onBack}>
          <ArrowLeft size={18} /> Back to Dashboard
        </button>

        <div className="js-heading">
          <div className="js-heading-icon">
            <Search size={25} />
          </div>
          <div>
            <h1>AI Job Search Assistant</h1>
            <p>Find your direction. Build your strategy. Move your career forward.</p>
          </div>
        </div>
      </div>

      <div className="js-form-card">
        <div className="js-section-heading">
          <Sparkles size={20} />
          <div>
            <h2>Create Your Job Search Strategy</h2>
            <p>Enter your profile details to get AI-powered recommendations.</p>
          </div>
        </div>

        <form onSubmit={generateStrategy}>
          <div className="js-field">
            <label>Resume Details / Skills *</label>
            <textarea
              name="resume_text"
              value={form.resume_text}
              onChange={handleChange}
              placeholder="Enter your education, technical skills, projects, certifications and experience..."
              rows={7}
              required
            />
          </div>

          <div className="js-form-grid">
            <div className="js-field">
              <label>Target Job Role *</label>
              <input
                name="target_role"
                value={form.target_role}
                onChange={handleChange}
                placeholder="e.g. Junior IT Support Engineer"
                required
              />
            </div>

            <div className="js-field">
              <label>Preferred Location</label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Hyderabad"
              />
            </div>

            <div className="js-field">
              <label>Experience</label>
              <select
                name="experience"
                value={form.experience}
                onChange={handleChange}
              >
                <option>Fresher</option>
                <option>Less than 1 year</option>
                <option>1-2 years</option>
                <option>2-5 years</option>
                <option>5+ years</option>
              </select>
            </div>

            <div className="js-field">
              <label>Result Language</label>
              <select
                name="language"
                value={form.language}
                onChange={handleChange}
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
          </div>

          {error && (
            <div className="js-error">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <button
            type="submit"
            className="js-generate-btn"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle className="js-spinner" size={19} />
                Generating Strategy...
              </>
            ) : (
              <>
                <Sparkles size={19} />
                Generate My Job Strategy
              </>
            )}
          </button>
        </form>
      </div>

      {result && (
        <div className="js-results">
          <div className="js-result-heading">
            <div>
              <span className="js-result-label">YOUR AI-GENERATED PLAN</span>
              <h2>Your Job Search Strategy</h2>
            </div>
            <CheckCircle size={28} />
          </div>

          <div className="js-summary-card">
            <h3>Profile Summary</h3>
            <p>{result.profile_summary}</p>
          </div>

          <section className="js-result-section">
            <h3><BriefcaseBusiness size={20} /> Recommended Job Roles</h3>
            <div className="js-result-grid">
              {result.recommended_roles?.map((item, index) => (
                <div className="js-result-card" key={index}>
                  <div className="js-card-top">
                    <h4>{item.role}</h4>
                    <span className="js-suitability">{item.suitability}</span>
                  </div>
                  <p>{item.reason}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="js-result-section">
            <h3><Search size={20} /> Job Search Keywords</h3>
            <div className="js-keyword-list">
              {result.search_keywords?.map((keyword, index) => (
                <span key={index}>{keyword}</span>
              ))}
            </div>
          </section>

          <section className="js-result-section">
            <h3><TrendingUp size={20} /> Skills to Improve</h3>
            <div className="js-result-grid">
              {result.skills_to_improve?.map((item, index) => (
                <div className="js-result-card" key={index}>
                  <div className="js-card-top">
                    <h4>{item.skill}</h4>
                    <span className="js-importance">{item.importance}</span>
                  </div>
                  <p>{item.reason}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="js-result-section">
            <h3><Building2 size={20} /> Company Types to Target</h3>
            <div className="js-keyword-list">
              {result.target_company_types?.map((item, index) => (
                <span key={index}>{item}</span>
              ))}
            </div>
          </section>

          <section className="js-result-section">
            <h3><Target size={20} /> Application Strategy</h3>
            <div className="js-strategy-list">
              {result.application_strategy?.map((item, index) => (
                <div className="js-strategy-item" key={index}>
                  <div className="js-step-number">{item.step || index + 1}</div>
                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="js-result-section">
            <h3><BookOpen size={20} /> Weekly Targets</h3>
            <div className="js-target-grid">
              <div>
                <strong>{result.weekly_targets?.applications ?? 0}</strong>
                <span>Applications</span>
              </div>
              <div>
                <strong>{result.weekly_targets?.practice_hours ?? 0}</strong>
                <span>Practice Hours</span>
              </div>
              <div>
                <strong>{result.weekly_targets?.networking_actions ?? 0}</strong>
                <span>Networking Actions</span>
              </div>
            </div>
          </section>

          <div className="js-advice-card">
            <Sparkles size={22} />
            <div>
              <h3>AI Career Advice</h3>
              <p>{result.final_advice}</p>
            </div>
          </div>

          <p className="js-disclaimer">
            These are AI-generated recommendations, not verified live job vacancies.
            Always check the employer's official job listing before applying.
          </p>
        </div>
      )}
    </div>
  );
}

export default JobSearchAssistant;
