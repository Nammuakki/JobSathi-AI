import { useState } from "react";
import "./JobMatch.css";
import {
  FileText,
  Upload,
  BriefcaseBusiness,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Target,
  ArrowLeft,
} from "lucide-react";
import api from "./api";

function JobMatch({ onBack }) {
  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [uploadLoading, setUploadLoading] = useState(false);
  const [matchLoading, setMatchLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleUpload = async () => {
    if (!file) {
      setError("Please select your resume PDF.");
      return;
    }

    setUploadLoading(true);
    setError("");
    setResumeText("");
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await api.post(
        "/api/v1/resume/extract",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setResumeText(response.data.extracted_text);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : "Unable to extract your resume."
      );
    } finally {
      setUploadLoading(false);
    }
  };

  const handleJobMatch = async () => {
    if (!resumeText) {
      setError("Please upload and extract your resume first.");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please paste the job description.");
      return;
    }

    setMatchLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await api.post(
        "/api/v1/job-match/analyze",
        {
          resume_text: resumeText,
          job_description: jobDescription,
        }
      );

      setResult(response.data.job_match);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : "Job matching failed. Please try again."
      );
    } finally {
      setMatchLoading(false);
    }
  };

  return (
    <div className="analyzer-page">
      <button className="back-button" onClick={onBack}>
        <ArrowLeft size={17} />
        Back to Dashboard
      </button>

      <div className="analyzer-heading">
        <div className="feature-icon purple">
          <Target size={25} />
        </div>
        <div>
          <h1>JobMatch AI</h1>
          <p>Discover how well your resume matches a job opportunity.</p>
        </div>
      </div>

      <div className="analyzer-card">
        <div className="analyzer-upload-icon">
          <FileText size={30} />
        </div>

        <h2>Upload your resume</h2>
        <p>Select your PDF resume (maximum 5 MB).</p>

        <label className="file-picker">
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(event) => {
              setFile(event.target.files?.[0] || null);
              setResumeText("");
              setResult(null);
              setError("");
            }}
          />
          <Upload size={18} />
          Choose PDF Resume
        </label>

        {file && (
          <div className="selected-file">
            <FileText size={19} />
            <span>{file.name}</span>
          </div>
        )}

        <button
          className="analyze-button"
          onClick={handleUpload}
          disabled={!file || uploadLoading}
        >
          {uploadLoading ? (
            <>
              <Loader2 className="spin" size={18} />
              Extracting Resume...
            </>
          ) : (
            "Extract Resume"
          )}
        </button>

        {resumeText && (
          <div className="success-label">
            <CheckCircle2 size={16} />
            Resume extracted successfully
          </div>
        )}
      </div>

      <div className="analyzer-card">
        <div className="analyzer-upload-icon">
          <BriefcaseBusiness size={30} />
        </div>

        <h2>Paste Job Description</h2>
        <p>
          Copy the complete job description from the company's
          careers page or job portal.
        </p>

        <textarea
          className="job-description-input"
          rows={10}
          maxLength={15000}
          placeholder="Paste the job title, responsibilities, qualifications, required skills and eligibility criteria here..."
          value={jobDescription}
          onChange={(event) => {
            setJobDescription(event.target.value);
            setResult(null);
            setError("");
          }}
        />

        <div className="result-stats">
          <div>
            <strong>{jobDescription.length}</strong>
            <span>Characters</span>
          </div>
        </div>

        <button
          className="analyze-button"
          onClick={handleJobMatch}
          disabled={
            !resumeText ||
            !jobDescription.trim() ||
            matchLoading
          }
        >
          {matchLoading ? (
            <>
              <Loader2 className="spin" size={18} />
              Comparing Resume...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Find My Job Match
            </>
          )}
        </button>

        {error && (
          <div className="error-message">
            <AlertCircle size={17} />
            {error}
          </div>
        )}
      </div>

      {result && (
        <div className="result-card">
          <span className="success-label">
            <CheckCircle2 size={16} />
            Job analysis completed
          </span>

          <h2>Job Compatibility Report</h2>

          <div className="score-section">
            <div className="score-circle">
              <strong>{result.match_score ?? "--"}</strong>
              <span>/100</span>
            </div>

            <div>
              <h3>{result.verdict}</h3>
              <p>{result.summary}</p>
            </div>
          </div>

          <div className="analysis-grid">
            <MatchSection
              title="Matching Skills"
              items={result.matched_skills}
            />

            <MatchSection
              title="Missing Skills"
              items={result.missing_skills}
            />

            <MatchSection
              title="Eligibility Gaps"
              items={result.eligibility_gaps}
            />

            <MatchSection
              title="Recommendations"
              items={result.recommendations}
            />
          </div>

          <h3>Mandatory Requirements</h3>
          <RequirementList
            items={result.mandatory_requirements}
            type="requirement"
          />

          <h3>Preferred Qualifications</h3>
          <RequirementList
            items={result.preferred_qualifications}
            type="qualification"
          />
        </div>
      )}
    </div>
  );
}

function MatchSection({ title, items }) {
  return (
    <div className="analysis-section">
      <h3>{title}</h3>

      {Array.isArray(items) && items.length > 0 ? (
        <ul>
          {items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      ) : (
        <p>No information available.</p>
      )}
    </div>
  );
}

function RequirementList({ items, type }) {
  return (
    <div className="analysis-section">
      {Array.isArray(items) && items.length > 0 ? (
        items.map((item, index) => (
          <div key={index}>
            <strong>{item[type]}</strong>
            <p>Status: {item.status}</p>
            <p>{item.evidence}</p>
          </div>
        ))
      ) : (
        <p>No information available.</p>
      )}
    </div>
  );
}

export default JobMatch;
