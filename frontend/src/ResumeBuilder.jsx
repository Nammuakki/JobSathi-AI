
import { useState } from "react";
import { ArrowLeft, FileText, Sparkles, Download } from "lucide-react";
import "./ResumeBuilder.css";

const resumeTemplates = [
  { id: "ats-classic", name: "ATS Classic", category: "ATS Friendly", description: "Simple, clean, single-column layout." },
  { id: "modern", name: "Modern Professional", category: "Popular", description: "Modern design with elegant accents." },
  { id: "elegant", name: "Elegant", category: "Professional", description: "Refined typography and balanced spacing." },
  { id: "corporate", name: "Corporate", category: "Professional", description: "Formal design for corporate careers." },
  { id: "fresher", name: "Fresh Graduate", category: "Fresher", description: "Highlights education, skills and projects." },
  { id: "two-column", name: "Two Column", category: "Modern", description: "Sidebar with skills and contact details." },
  { id: "minimal", name: "Minimal", category: "Simple", description: "Clean and distraction-free design." },
  { id: "creative", name: "Creative", category: "Creative", description: "Distinctive design for creative roles." },
  { id: "technical", name: "Technical", category: "IT & Technology", description: "Highlights technical skills and projects." },
  { id: "executive", name: "Executive", category: "Professional", description: "Strong heading and structured sections." },
  { id: "academic", name: "Academic", category: "Education", description: "Education and certifications focused." },
  { id: "compact", name: "Compact", category: "ATS Friendly", description: "Space-efficient professional layout." },
  { id: "blue-accent", name: "Blue Accent", category: "Modern", description: "Professional blue visual styling." },
  { id: "green-accent", name: "Green Accent", category: "Modern", description: "Fresh green visual styling." },
  { id: "professional-plus", name: "Professional Plus", category: "Premium Style", description: "Polished layout with clear hierarchy." },
];

export default function ResumeBuilder({ onBack }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    summary: "",
    education: "",
    skills: "",
    projects: "",
    experience: "",
    certifications: "",
    targetRole: "",
  });

  const [loading, setLoading] = useState(false);
  const [resume, setResume] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState("modern");
  const [templateCategory, setTemplateCategory] = useState("All");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError("");
    setResume(null);

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.education.trim() ||
      !form.skills.trim()
    ) {
      setError("Please fill in your name, email, education and skills.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/v1/resume/builder/generate",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Resume generation failed.");
      }

      setResume(data.resume);
    } catch (err) {
      setError(err.message || "Could not connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleResumeChange = (field, value) => {
    setResume((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleArrayChange = (field, index, value) => {
    setResume((previous) => ({
      ...previous,
      [field]: previous[field].map((item, i) =>
        i === index ? value : item
      ),
    }));
  };

  const handleAddItem = (field) => {
    setResume((previous) => ({
      ...previous,
      [field]: [...(previous[field] || []), ""],
    }));
  };

  const handleRemoveItem = (field, index) => {
    setResume((previous) => ({
      ...previous,
      [field]: previous[field].filter((_, i) => i !== index),
    }));
  };

  const renderList = (items) => {
    if (!Array.isArray(items) || items.length === 0) return null;

    return (
      <ul>
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    );
  };

  const professionalTemplates = [
    "elegant",
    "corporate",
    "executive",
    "professional-plus",
  ];

  return (
    <div className="page-content">
      <div className="no-print">
        <button className="back-button" onClick={onBack}>
          <ArrowLeft size={18} /> Back to Dashboard
        </button>

        <div className="page-header">
          <div>
            <h1>Resume Builder</h1>
            <p>Create a professional, ATS-friendly resume with AI.</p>
          </div>
        </div>

        <form className="resume-builder-form" onSubmit={handleGenerate}>
          <h2><FileText size={20} /> Personal Information</h2>

          {[
            ["name", "Full Name", "Enter your full name"],
            ["email", "Email Address", "Enter your email"],
            ["phone", "Phone Number", "Enter your phone number"],
            ["location", "Location", "City, State"],
            ["targetRole", "Target Job Role", "e.g. IT Support Engineer"],
          ].map(([name, label, placeholder]) => (
            <label className="builder-field" key={name}>
              {label}
              <input
                name={name}
                value={form[name]}
                onChange={handleChange}
                placeholder={placeholder}
              />
            </label>
          ))}

          <h2>Professional Details</h2>

          {[
            [
              "summary",
              "Professional Summary",
              "Briefly describe yourself",
              "Write 2–4 lines about your education, strengths, skills and career goals."
            ],
            [
              "education",
              "Education",
              "Enter your education details",
              "Include course, college name, university or board, passing year and percentage or CGPA."
            ],
            [
              "skills",
              "Technical & Soft Skills",
              "Python, HTML, Networking, Communication...",
              "List your actual technical skills, tools, programming languages and soft skills."
            ],
            [
              "projects",
              "Projects",
              "Describe your projects",
              "Mention project title, purpose, technologies used, your contribution and actual results."
            ],
            [
              "experience",
              "Work Experience",
              "Enter your work experience or leave blank",
              "Include company, job title, employment dates, responsibilities and achievements. Freshers can leave this blank."
            ],
            [
              "certifications",
              "Certifications",
              "Enter your certifications or leave blank",
              "Mention certificate name, issuing organization and completion date. Only include certificates you earned."
            ],
          ].map(([name, label, placeholder, helpText]) => (
            <label className="builder-field" key={name}>
              {label}
              <textarea
                name={name}
                value={form[name]}
                onChange={handleChange}
                placeholder={placeholder}
                rows={3}
              />
              <small className="field-help">{helpText}</small>
            </label>
          ))}

          {error && <p className="error-message">{error}</p>}

          <button className="primary-button" type="submit" disabled={loading}>
            <Sparkles size={18} />
            {loading ? "Generating Resume..." : "Generate My Resume"}
          </button>
        </form>
      </div>

      <div className="template-gallery no-print">
        <div className="gallery-heading">
          <h2>Choose Your Resume Template</h2>
          <p>Select a professional design for your resume.</p>
        </div>

        <div className="template-filters">
          {[
            "All",
            "ATS Friendly",
            "Professional",
            "Fresher",
            "Modern",
            "Creative",
            "IT & Technology",
            "Education",
            "Simple",
            "Premium Style",
          ].map((category) => (
            <button
              key={category}
              type="button"
              className={templateCategory === category ? "active" : ""}
              onClick={() => setTemplateCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="template-gallery-grid">
          {resumeTemplates
            .filter((template) =>
              templateCategory === "All" ||
              template.category === templateCategory
            )
            .map((template) => (
              <button
                type="button"
                key={template.id}
                className={`template-card ${
                  selectedTemplate === template.id ? "selected" : ""
                }`}
                onClick={() => setSelectedTemplate(template.id)}
              >
                <div className={`template-thumbnail thumbnail-${template.id}`}>
                  <div className="thumbnail-header">
                    <span></span>
                    <i></i>
                  </div>

                  <div className="thumbnail-content">
                    <span></span>
                    <span></span>
                    <span></span>
                    <div></div>
                    <span></span>
                    <span></span>
                    <div></div>
                    <span></span>
                  </div>
                </div>

                <div className="template-card-info">
                  <div>
                    <strong>{template.name}</strong>
                    <small>{template.description}</small>
                  </div>

                  {selectedTemplate === template.id && (
                    <span className="template-selected-mark">✓</span>
                  )}
                </div>
              </button>
            ))}
        </div>
      </div>

      {resume && (
        <section className="resume-result">
          <div className="resume-actions no-print">
            <h2>Your Resume</h2>

            <p className="selected-template-label">
              Selected template:{" "}
              {resumeTemplates.find(
                (template) => template.id === selectedTemplate
              )?.name || "Modern Professional"}
            </p>

            <div>
              <button
                className="primary-button"
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? "Done Editing" : "Edit Resume"}
              </button>

              <button className="primary-button" onClick={handlePrint}>
                <Download size={18} /> Print / Save as PDF
              </button>
            </div>
          </div>

          {isEditing && (
            <div className="resume-editor no-print">
              <h2>Edit Your Resume</h2>
              <p>Changes will appear immediately in the preview.</p>

              {[
                ["name", "Full Name"],
                ["email", "Email"],
                ["phone", "Phone"],
                ["location", "Location"],
                ["target_role", "Target Job Role"],
                ["professional_summary", "Professional Summary"],
              ].map(([field, label]) => (
                <label className="builder-field" key={field}>
                  {label}
                  <textarea
                    rows={field === "professional_summary" ? 4 : 2}
                    value={resume[field] || ""}
                    onChange={(e) =>
                      handleResumeChange(field, e.target.value)
                    }
                  />
                </label>
              ))}

              {[
                ["skills", "Skills"],
                ["education", "Education"],
                ["projects", "Projects"],
                ["experience", "Work Experience"],
                ["certifications", "Certifications"],
              ].map(([field, label]) => (
                <div className="editor-list" key={field}>
                  <h3>{label}</h3>

                  {(resume[field] || []).map((item, index) => (
                    <div className="editor-item" key={`${field}-${index}`}>
                      <textarea
                        rows={2}
                        value={item}
                        onChange={(e) =>
                          handleArrayChange(field, index, e.target.value)
                        }
                      />

                      <button
                        type="button"
                        className="remove-item-button"
                        onClick={() => handleRemoveItem(field, index)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}

                  <button
                    type="button"
                    className="add-item-button"
                    onClick={() => handleAddItem(field)}
                  >
                    + Add {label}
                  </button>
                </div>
              ))}
            </div>
          )}

          
<article className={`resume-paper template-${selectedTemplate}`}>
  <header className="resume-paper-header">
    <h1>{resume.name}</h1>

    {resume.target_role && <h3>{resume.target_role}</h3>}

    <p>
      {[resume.email, resume.phone, resume.location]
        .filter(Boolean)
        .join(" | ")}
    </p>
  </header>

  {selectedTemplate === "two-column" ? (
    <>
      <aside className="resume-two-column-sidebar">
        {[
          ["skills", "SKILLS"],
          ["education", "EDUCATION"],
        ].map(([field, label]) =>
          resume[field]?.length > 0 ? (
            <section className="resume-section" key={field}>
              <h2>{label}</h2>
              {renderList(resume[field])}
            </section>
          ) : null
        )}
      </aside>

      <div className="resume-two-column-main">
        {resume.professional_summary && (
          <section className="resume-section">
            <h2>PROFESSIONAL SUMMARY</h2>
            <p>{resume.professional_summary}</p>
          </section>
        )}

        {[
          ["experience", "WORK EXPERIENCE"],
          ["projects", "PROJECTS"],
          ["certifications", "CERTIFICATIONS"],
        ].map(([field, label]) =>
          resume[field]?.length > 0 ? (
            <section className="resume-section" key={field}>
              <h2>{label}</h2>
              {renderList(resume[field])}
            </section>
          ) : null
        )}
      </div>
    </>
  
) : selectedTemplate === "fresher" ? (
  <>
    {resume.professional_summary && (
      <section className="resume-section">
        <h2>CAREER OBJECTIVE</h2>
        <p>{resume.professional_summary}</p>
      </section>
    )}

    {[
      ["education", "EDUCATION"],
      ["skills", "TECHNICAL SKILLS"],
      ["projects", "ACADEMIC PROJECTS"],
      ["certifications", "CERTIFICATIONS"],
    ].map(([field, label]) =>
      resume[field]?.length > 0 ? (
        <section className="resume-section" key={field}>
          <h2>{label}</h2>
          {renderList(resume[field])}
        </section>
      ) : null
    )}
  </>
) : selectedTemplate === "technical" ? (
  <>
    {[
      ["skills", "TECHNICAL SKILLS"],
      ["projects", "TECHNICAL PROJECTS"],
    ].map(([field, label]) =>
      resume[field]?.length > 0 ? (
        <section className="resume-section" key={field}>
          <h2>{label}</h2>
          {renderList(resume[field])}
        </section>
      ) : null
    )}

    {resume.professional_summary && (
      <section className="resume-section">
        <h2>PROFESSIONAL SUMMARY</h2>
        <p>{resume.professional_summary}</p>
      </section>
    )}

    {[
      ["experience", "WORK EXPERIENCE"],
      ["education", "EDUCATION"],
      ["certifications", "CERTIFICATIONS"],
    ].map(([field, label]) =>
      resume[field]?.length > 0 ? (
        <section className="resume-section" key={field}>
          <h2>{label}</h2>
          {renderList(resume[field])}
        </section>
      ) : null
    )}
  </>
  
) : selectedTemplate === "academic" ? (
  <>
    {[
      ["education", "EDUCATION"],
      ["projects", "ACADEMIC PROJECTS"],
      ["certifications", "CERTIFICATIONS"],
      ["skills", "TECHNICAL SKILLS"],
    ].map(([field, label]) =>
      resume[field]?.length > 0 ? (
        <section className="resume-section" key={field}>
          <h2>{label}</h2>
          {renderList(resume[field])}
        </section>
      ) : null
    )}

    {resume.professional_summary && (
      <section className="resume-section">
        <h2>PROFESSIONAL SUMMARY</h2>
        <p>{resume.professional_summary}</p>
      </section>
    )}

    {resume.experience?.length > 0 && (
      <section className="resume-section">
        <h2>WORK EXPERIENCE</h2>
        {renderList(resume.experience)}
      </section>
    )}
  </>

  
) : selectedTemplate === "ats-classic" ? (
  <>
    {resume.professional_summary && (
      <section className="resume-section">
        <h2>PROFESSIONAL SUMMARY</h2>
        <p>{resume.professional_summary}</p>
      </section>
    )}

    {[
      ["skills", "SKILLS"],
      ["experience", "WORK EXPERIENCE"],
      ["education", "EDUCATION"],
      ["projects", "PROJECTS"],
      ["certifications", "CERTIFICATIONS"],
    ].map(([field, label]) =>
      resume[field]?.length > 0 ? (
        <section className="resume-section" key={field}>
          <h2>{label}</h2>
          {renderList(resume[field])}
        </section>
      ) : null
    )}
  </>

) : selectedTemplate === "executive" ? (
  <>
    {resume.professional_summary && (
      <section className="resume-section">
        <h2>EXECUTIVE SUMMARY</h2>
        <p>{resume.professional_summary}</p>
      </section>
    )}

    {[
      ["experience", "PROFESSIONAL EXPERIENCE"],
      ["skills", "CORE COMPETENCIES"],
      ["projects", "KEY PROJECTS"],
      ["education", "EDUCATION"],
      ["certifications", "CERTIFICATIONS"],
    ].map(([field, label]) =>
      resume[field]?.length > 0 ? (
        <section className="resume-section" key={field}>
          <h2>{label}</h2>
          {renderList(resume[field])}
        </section>
      ) : null
    )}
  </>

) : selectedTemplate === "compact" ? (
  <>
    {resume.professional_summary && (
      <section className="resume-section">
        <h2>SUMMARY</h2>
        <p>{resume.professional_summary}</p>
      </section>
    )}

    {[
      ["skills", "SKILLS"],
      ["experience", "EXPERIENCE"],
      ["projects", "PROJECTS"],
      ["education", "EDUCATION"],
      ["certifications", "CERTIFICATIONS"],
    ].map(([field, label]) =>
      resume[field]?.length > 0 ? (
        <section className="resume-section" key={field}>
          <h2>{label}</h2>
          {renderList(resume[field])}
        </section>
      ) : null
    )}
  </>

) : selectedTemplate === "creative" ? (
  <>
    {resume.professional_summary && (
      <section className="resume-section">
        <h2>ABOUT ME</h2>
        <p>{resume.professional_summary}</p>
      </section>
    )}

    {[
      ["skills", "MY SKILLS"],
      ["projects", "FEATURED PROJECTS & PORTFOLIO"],
      ["experience", "EXPERIENCE"],
      ["education", "EDUCATION"],
      ["certifications", "CERTIFICATIONS"],
    ].map(([field, label]) =>
      resume[field]?.length > 0 ? (
        <section className="resume-section" key={field}>
          <h2>{label}</h2>
          {renderList(resume[field])}
        </section>
      ) : null
    )}
  </>
) : professionalTemplates.includes(selectedTemplate) ? (
    <>
      {resume.professional_summary && (
        <section className="resume-section">
          <h2>PROFESSIONAL SUMMARY</h2>
          <p>{resume.professional_summary}</p>
        </section>
      )}

      {[
        ["experience", "PROFESSIONAL EXPERIENCE"],
        ["skills", "TECHNICAL SKILLS"],
        ["projects", "PROJECTS"],
        ["education", "EDUCATION"],
        ["certifications", "CERTIFICATIONS"],
      ].map(([field, label]) =>
        resume[field]?.length > 0 ? (
          <section className="resume-section" key={field}>
            <h2>{label}</h2>
            {renderList(resume[field])}
          </section>
        ) : null
      )}
    </>
  ) : (
    <>
      {resume.professional_summary && (
        <section className="resume-section">
          <h2>PROFESSIONAL SUMMARY</h2>
          <p>{resume.professional_summary}</p>
        </section>
      )}

      {[
        ["skills", "SKILLS"],
        ["education", "EDUCATION"],
        ["projects", "PROJECTS"],
        ["experience", "WORK EXPERIENCE"],
        ["certifications", "CERTIFICATIONS"],
      ].map(([field, label]) =>
        resume[field]?.length > 0 ? (
          <section className="resume-section" key={field}>
            <h2>{label}</h2>
            {renderList(resume[field])}
          </section>
        ) : null
      )}
    </>
  )}
</article>
        </section>
      )}
    </div>
  );
}
