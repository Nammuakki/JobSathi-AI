
import { useState } from "react";
import "./ResumeAnalyzer.css";
import {
  Upload,
  FileText,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Sparkles,
  Target,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import api from "./api";

function ResumeAnalyzer({ onBack }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const [analyzeLoading, setAnalyzeLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [analysisError, setAnalysisError] = useState("");

  const handleUpload = async () => {
    if (!file) {
      setError("Please select your resume PDF first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setAnalysis(null);
    setAnalysisError("");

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

      setResult(response.data);
    } catch (err) {
      const detail = err.response?.data?.detail;

      const errorMessage = Array.isArray(detail)
        ? detail.map((item) => item.msg).join(", ")
        : typeof detail === "string"
          ? detail
          : "Unable to process your resume. Please try again.";

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Gemini AI resume analysis
  const handleAnalyze = async () => {
    if (!result?.extracted_text) {
      setAnalysisError("Please upload your resume first.");
      return;
    }

    setAnalyzeLoading(true);
    setAnalysisError("");
    setAnalysis(null);

    try {
      const response = await api.post(
        "/api/v1/resume/analyze",
        {
          resume_text: result.extracted_text,
        }
      );

      setAnalysis(response.data.analysis);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setAnalysisError(
        typeof detail === "string"
          ? detail
          : "AI analysis failed. Please try again."
      );
    } finally {
      setAnalyzeLoading(false);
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
          <FileText size={25} />
        </div>
        <div>
          <h1>Resume Analyzer</h1>
          <p>
            Upload your resume and let JobSathi AI understand your profile.
          </p>
        </div>
      </div>

      {/* Upload section */}
      <div className="analyzer-card">
        <div className="analyzer-upload-icon">
          <Upload size={30} />
        </div>

        <h2>Upload your resume</h2>
        <p>Choose your resume in PDF format (maximum 5 MB).</p>

        <label className="file-picker">
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(event) => {
              setFile(event.target.files?.[0] || null);
              setResult(null);
              setAnalysis(null);
              setError("");
              setAnalysisError("");
            }}
          />
          <Upload size={18} />
          Choose PDF Resume
        </label>

        {file && (
          <div className="selected-file">
            <FileText size={19} />
            <span>{file.name}</span>
            <CheckCircle2 size={17} />
          </div>
        )}

        <button
          className="analyze-button"
          onClick={handleUpload}
          disabled={loading || !file}
        >
          {loading ? (
            <>
              <Loader2 className="spin" size={18} />
              Extracting Resume...
            </>
          ) : (
            "Extract Resume Text"
          )}
        </button>

        {error && (
          <div className="error-message">
            <AlertCircle size={17} />
            {error}
          </div>
        )}
      </div>

      {/* Extracted resume */}
      {result && (
        <div className="result-card">
          <div className="result-header">
            <div>
              <span className="success-label">
                <CheckCircle2 size={16} />
                PDF extracted successfully
              </span>
              <h2>{result.filename}</h2>
            </div>
          </div>

          <div className="result-stats">
            <div>
              <strong>{result.pages}</strong>
              <span>Pages</span>
            </div>
            <div>
              <strong>{result.characters}</strong>
              <span>Characters</span>
            </div>
          </div>

          <h3>Extracted Resume Content</h3>
          <pre className="resume-text">{result.extracted_text}</pre>

          <button
            className="analyze-button"
            onClick={handleAnalyze}
            disabled={analyzeLoading}
          >
            {analyzeLoading ? (
              <>
                <Loader2 className="spin" size={18} />
                AI is analyzing your resume...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Analyze with JobSathi AI
              </>
            )}
          </button>

          {analysisError && (
            <div className="error-message">
              <AlertCircle size={17} />
              {analysisError}
            </div>
          )}
        </div>
      )}

      {/* Gemini analysis results */}
      {analysis && (
        <div className="result-card ai-analysis">
          <div className="result-header">
            <div>
              <span className="success-label">
                <Sparkles size={16} />
                AI Analysis Complete
              </span>
              <h2>Your Resume Report</h2>
            </div>
          </div>

          <div className="score-section">
            <div className="score-circle">
              <strong>{analysis.score ?? "--"}</strong>
              <span>/100</span>
            </div>
            <div>
              <h3>Resume Score</h3>
              <p>
                {analysis.summary}
              </p>
            </div>
          </div>

          <div className="analysis-grid">
            <AnalysisSection
              title="Strengths"
              icon={<TrendingUp size={19} />}
              items={analysis.strengths}
            />

            <AnalysisSection
              title="Areas to Improve"
              icon={<AlertTriangle size={19} />}
              items={analysis.weaknesses}
            />

            <AnalysisSection
              title="Technical Skills"
              icon={<Target size={19} />}
              items={analysis.technical_skills}
            />

            <AnalysisSection
              title="Soft Skills"
              icon={<CheckCircle2 size={19} />}
              items={analysis.soft_skills}
            />

            <AnalysisSection
              title="Suggested Skills"
              icon={<Sparkles size={19} />}
              items={analysis.missing_skills}
            />

            <AnalysisSection
              title="Improvement Suggestions"
              icon={<TrendingUp size={19} />}
              items={analysis.improvements}
            />
          </div>

          <div className="ats-feedback">
            <h3>ATS Compatibility Feedback</h3>
            <p>{analysis.ats_feedback}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function AnalysisSection({ title, icon, items }) {
  return (
    <div className="analysis-section">
      <h3>
        {icon}
        {title}
      </h3>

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

export default ResumeAnalyzer;
