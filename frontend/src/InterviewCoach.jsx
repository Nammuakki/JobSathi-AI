
import { useState, useRef } from "react";
import {
  ArrowLeft,
  MessageCircle,
  Sparkles,
  Mic,
  MicOff,
  BriefcaseBusiness,
  Code,
  Users,
  Play,
  ArrowRight,
  RotateCcw,
  CheckCircle,
  LoaderCircle,
  AlertCircle,
  Lightbulb,
  Eye,
  EyeOff,
} from "lucide-react";
import "./InterviewCoach.css";

const API_URL = "http://127.0.0.1:8000";

function InterviewCoach({ onBack }) {
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const [voiceLanguage, setVoiceLanguage] = useState("en-IN");
  const recognitionRef = useRef(null);

  const [category, setCategory] = useState("HR");
  const [role, setRole] = useState("");
  const [difficulty, setDifficulty] = useState("Beginner");

  const [questions, setQuestions] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [generationError, setGenerationError] = useState("");

  const [started, setStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answer, setAnswer] = useState("");
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);

  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [evaluationError, setEvaluationError] = useState("");

  // AI Hint states
  const [hint, setHint] = useState(null);
  const [hintLoading, setHintLoading] = useState(false);
  const [hintError, setHintError] = useState("");
  const [showHint, setShowHint] = useState(false);

  // Stop voice recognition
  const stopVoiceInput = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  // AI Voice Input
  const startVoiceInput = () => {
    setSpeechError("");

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechError(
        "Voice input is not supported. Please use Google Chrome."
      );
      return;
    }

    if (isListening) {
      stopVoiceInput();
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = voiceLanguage;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          transcript += event.results[i][0].transcript;
        }
      }

      if (transcript.trim()) {
        setAnswer((previous) =>
          previous.trim()
            ? `${previous.trim()} ${transcript.trim()}`
            : transcript.trim()
        );
      }
    };

    recognition.onerror = (event) => {
      setSpeechError(`Voice input error: ${event.error}`);
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (error) {
      setSpeechError("Could not start microphone. Please try again.");
      setIsListening(false);
      recognitionRef.current = null;
    }
  };

  // Generate interview questions
  const startInterview = async () => {
    if (generating) return;

    setGenerating(true);
    setGenerationError("");

    try {
      const response = await fetch(
        `${API_URL}/api/v1/interview/generate-questions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            role: role.trim() || "Entry-Level Candidate",
            category,
            difficulty,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.detail || "Could not generate questions.");
      }

      if (!Array.isArray(data.questions) || data.questions.length !== 5) {
        throw new Error("AI did not generate five valid questions.");
      }

      setQuestions(data.questions);
      setCurrentQuestion(0);
      setAnswer("");
      setAnswers([]);
      setEvaluation(null);
      setEvaluationError("");
      setHint(null);
      setHintError("");
      setShowHint(false);
      setSpeechError("");
      setFinished(false);
      setStarted(true);
    } catch (error) {
      setGenerationError(error.message || "Unable to connect to AI.");
    } finally {
      setGenerating(false);
    }
  };

  // Generate AI Hint using Gemini
  const generateHint = async () => {
    if (hintLoading || hint) return;

    setHintLoading(true);
    setHintError("");
    setShowHint(true);

    try {
      const response = await fetch(
        `${API_URL}/api/v1/interview/hint`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: questions[currentQuestion],
            role: role.trim() || "Entry-Level Candidate",
            category,
            difficulty,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.detail || "Could not generate AI hint.");
      }

      if (!data.hint || typeof data.hint !== "object") {
        throw new Error("AI returned an invalid hint.");
      }

      setHint(data.hint);
    } catch (error) {
      setHintError(error.message || "Unable to generate hint.");
    } finally {
      setHintLoading(false);
    }
  };

  // Evaluate candidate answer
  const submitAnswer = async () => {
    if (!answer.trim() || evaluating) return;

    stopVoiceInput();
    setEvaluating(true);
    setEvaluation(null);
    setEvaluationError("");

    try {
      const response = await fetch(
        `${API_URL}/api/v1/interview/evaluate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: questions[currentQuestion],
            answer: answer.trim(),
            category,
            role: role.trim() || "Entry-Level Candidate",
            difficulty,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.detail || "Could not evaluate your answer.");
      }

      setEvaluation(data.evaluation);
    } catch (error) {
      setEvaluationError(error.message || "AI evaluation failed.");
    } finally {
      setEvaluating(false);
    }
  };

  // Continue to next question
 
const continueInterview = () => {
  if (!evaluation) return;

  const updatedAnswers = [
    ...answers,
    {
      question: questions[currentQuestion],
      answer: answer.trim(),
      evaluation,
    },
  ];

  stopVoiceInput();

  setAnswers(updatedAnswers);
  setAnswer("");
  setEvaluation(null);
  setEvaluationError("");
  setSpeechError("");

  setHint(null);
  setHintError("");
  setHintLoading(false);
  setShowHint(false);

  if (currentQuestion === questions.length - 1) {
    const totalScore = updatedAnswers.reduce(
      (total, item) => total + item.evaluation.score,
      0
    );

    const session = {
      id: Date.now(),
      date: new Date().toISOString(),
      role: role.trim() || "Entry-Level Candidate",
      category,
      difficulty,
      averageScore: Math.round(totalScore / updatedAnswers.length),
      answers: updatedAnswers,
    };

    try {
      const history = JSON.parse(
        localStorage.getItem("jobsathi_interview_history") || "[]"
      );

      history.unshift(session);

      localStorage.setItem(
        "jobsathi_interview_history",
        JSON.stringify(history)
      );

      setFinished(true);
    } catch (error) {
      console.error("Could not save interview history:", error);
      setFinished(true);
    }
  } else {
    setCurrentQuestion((previous) => previous + 1);
  }
};


  // Restart interview
  const restartInterview = () => {
    stopVoiceInput();
    setStarted(false);
    setFinished(false);
    setCurrentQuestion(0);
    setAnswer("");
    setAnswers([]);
    setQuestions([]);
    setEvaluation(null);
    setEvaluationError("");
    setGenerationError("");
    setHint(null);
    setHintError("");
    setHintLoading(false);
    setShowHint(false);
    setSpeechError("");
  };

  return (
    <div className="interview-coach">

      <button className="interview-back" onClick={onBack}>
        <ArrowLeft size={18} /> Back to Dashboard
      </button>

      <section className="interview-heading">
        <div className="interview-heading-icon">
          <MessageCircle size={27} />
        </div>

        <div>
          <span className="interview-tag">
            <Sparkles size={13} /> AI CAREER PRACTICE
          </span>
          <h1>Interview Coach</h1>
          <p>
            Practice interview questions, build confidence, and prepare
            for your next opportunity.
          </p>
        </div>
      </section>

      {/* INTERVIEW SETUP */}
      {!started && (
        <section className="interview-setup">

          <div className="interview-section-title">
            <h2>Prepare for your interview</h2>
            <p>Customize your AI-powered practice session.</p>
          </div>

          <div className="interview-field">
            <label>Target Job Role</label>
            <input
              type="text"
              placeholder="Example: Network Support Engineer"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
          </div>

          <div className="interview-field">
            <label>Choose Interview Type</label>

            <div className="interview-category-grid">

              <button
                className={category === "HR" ? "selected" : ""}
                onClick={() => setCategory("HR")}
                disabled={generating}
              >
                <Users size={23} />
                <strong>HR Interview</strong>
                <span>Common HR questions</span>
              </button>

              <button
                className={category === "Technical" ? "selected" : ""}
                onClick={() => setCategory("Technical")}
                disabled={generating}
              >
                <Code size={23} />
                <strong>Technical</strong>
                <span>Technical knowledge</span>
              </button>

              <button
                className={category === "Customer Support" ? "selected" : ""}
                onClick={() => setCategory("Customer Support")}
                disabled={generating}
              >
                <BriefcaseBusiness size={23} />
                <strong>Customer Support</strong>
                <span>Customer handling skills</span>
              </button>

            </div>
          </div>

          <div className="interview-field">
            <label>Difficulty Level</label>

            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              disabled={generating}
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>

          {generationError && (
            <div className="interview-ai-error">
              <AlertCircle size={19} />
              <span>{generationError}</span>
            </div>
          )}

          <div className="interview-start-area">
            <div>
              <strong>5 AI-Generated Questions</strong>
              <span>Personalized questions and AI answer evaluation</span>
            </div>

            <button
              className="interview-start-button"
              onClick={startInterview}
              disabled={generating}
            >
              {generating ? (
                <>
                  <LoaderCircle size={18} className="interview-loader" />
                  Generating Questions...
                </>
              ) : (
                <>
                  <Play size={18} /> Start Interview
                </>
              )}
            </button>
          </div>

        </section>
      )}

      {/* INTERVIEW SESSION */}
      {started && !finished && (
        <section className="interview-session">

          <div className="interview-session-top">
            <div>
              <span>AI-GENERATED INTERVIEW SESSION</span>
              <h2>{category} Practice</h2>
              <p>{role.trim() || "Entry-Level Candidate"}</p>
            </div>

            <span className="interview-difficulty">{difficulty}</span>
          </div>

          <div className="interview-progress">
            <div
              style={{
                width: `${((currentQuestion + 1) / questions.length) * 100}%`,
              }}
            />
          </div>

          <p className="interview-question-count">
            Question {currentQuestion + 1} of {questions.length}
          </p>

          {/* QUESTION CARD */}
          <div className="interview-question-card">
            <span>YOUR QUESTION</span>
            <h2>{questions[currentQuestion]}</h2>
          </div>

          {/* AI HINT FEATURE */}
          {!evaluation && (
            <div className="ai-hint-container">

              <div className="ai-hint-header">
                <div className="ai-hint-title">
                  <Lightbulb size={21} />
                  <div>
                    <h3>AI Answer Assistant</h3>
                    <p>Need help thinking about your answer?</p>
                  </div>
                </div>

                {!hint && (
                  <button
                    className="ai-hint-button"
                    onClick={generateHint}
                    disabled={hintLoading}
                  >
                    {hintLoading ? (
                      <>
                        <LoaderCircle size={17} className="interview-loader" />
                        Thinking...
                      </>
                    ) : (
                      <>
                        <Sparkles size={17} />
                        Get AI Hint
                      </>
                    )}
                  </button>
                )}

                {hint && (
                  <button
                    className="ai-hint-toggle"
                    onClick={() => setShowHint(!showHint)}
                  >
                    {showHint ? (
                      <>
                        <EyeOff size={17} /> Hide Hint
                      </>
                    ) : (
                      <>
                        <Eye size={17} /> Show Hint
                      </>
                    )}
                  </button>
                )}
              </div>

              {hintLoading && (
                <div className="ai-hint-loading">
                  <LoaderCircle size={20} className="interview-loader" />
                  Gemini is preparing a helpful hint...
                </div>
              )}

              {hintError && (
                <div className="interview-ai-error">
                  <AlertCircle size={18} />
                  <span>{hintError}</span>
                  <button onClick={generateHint}>Try Again</button>
                </div>
              )}

              {hint && showHint && (
                <div className="ai-hint-content">

                  <div className="ai-hint-main">
                    <span>YOUR AI HINT</span>
                    <p>{hint.hint}</p>
                  </div>

                  <div className="ai-hint-points">
                    <h4>Important Key Points</h4>
                    <ul>
                      {hint.key_points.map((point, index) => (
                        <li key={index}>{point}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="ai-hint-approach">
                    <h4>Suggested Answer Approach</h4>
                    <p>{hint.approach}</p>
                  </div>

                </div>
              )}

            </div>
          )}

          {/* ANSWER AREA WITH VOICE INPUT */}
          {!evaluation && (
            <div className="interview-answer-area">
              <label>Your Answer</label>

              <textarea
                rows="7"
                placeholder="Type your answer or use the microphone..."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                disabled={evaluating}
              />
<div className="voice-language-selector">
  <label htmlFor="voiceLanguage">Choose Speaking Language</label>

  <select
    id="voiceLanguage"
    value={voiceLanguage}
    onChange={(e) => setVoiceLanguage(e.target.value)}
    disabled={isListening || evaluating}
  >
    <option value="en-IN">English (India)</option>
    <option value="te-IN">తెలుగు (Telugu)</option>
    <option value="hi-IN">हिन्दी (Hindi)</option>
  </select>
</div>
              <div className="voice-input-controls">
                <button
                  type="button"
                  className={`voice-input-button ${isListening ? "recording" : ""}`}
                  onClick={startVoiceInput}
                  disabled={evaluating}
                >
                  {isListening ? (
                    <>
                      <MicOff size={18} />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic size={18} />
                      Speak Your Answer
                    </>
                  )}
                </button>

                {isListening && (
                  <span className="voice-recording-status">
                    Listening... Speak now
                  </span>
                )}
              </div>

              {speechError && (
                <div className="interview-ai-error">
                  <AlertCircle size={18} />
                  <span>{speechError}</span>
                </div>
              )}

              <p>Type your answer or speak using your microphone.</p>
            </div>
          )}

          {evaluationError && (
            <div className="interview-ai-error">
              <AlertCircle size={19} />
              <span>{evaluationError}</span>
            </div>
          )}

          {!evaluation && (
            <button
              className="interview-start-button interview-next-button"
              onClick={submitAnswer}
              disabled={!answer.trim() || evaluating}
            >
              {evaluating ? (
                <>
                  <LoaderCircle size={18} className="interview-loader" />
                  AI is evaluating...
                </>
              ) : (
                <>
                  Evaluate My Answer
                  <Sparkles size={18} />
                </>
              )}
            </button>
          )}

          {/* AI EVALUATION */}
          {evaluation && (
            <div className="interview-ai-feedback">

              <div className="interview-feedback-heading">
                <div>
                  <span>GEMINI AI FEEDBACK</span>
                  <h2>Your Answer Evaluation</h2>
                </div>

                <div className="interview-score">
                  <strong>{evaluation.score}/100</strong>
                  <span>Overall Score</span>
                </div>
              </div>

              <h3>{evaluation.verdict}</h3>

              <div className="interview-score-grid">
                <div>
                  <strong>{evaluation.technical_accuracy}/100</strong>
                  <span>Technical Accuracy</span>
                </div>

                <div>
                  <strong>{evaluation.communication}/100</strong>
                  <span>Communication</span>
                </div>

                <div>
                  <strong>{evaluation.relevance}/100</strong>
                  <span>Relevance</span>
                </div>
              </div>

              <div className="interview-feedback-section">
                <h4>Overall Feedback</h4>
                <p>{evaluation.feedback}</p>
              </div>

              <div className="interview-feedback-section">
                <h4>Strengths</h4>
                {evaluation.strengths?.length ? (
                  <ul>
                    {evaluation.strengths.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No specific strengths were listed.</p>
                )}
              </div>

              <div className="interview-feedback-section">
                <h4>Areas to Improve</h4>
                {evaluation.improvements?.length ? (
                  <ul>
                    {evaluation.improvements.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No specific improvements were listed.</p>
                )}
              </div>

              <div className="interview-feedback-section">
                <h4>Missing Points</h4>
                {evaluation.missing_points?.length ? (
                  <ul>
                    {evaluation.missing_points.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No important missing points were identified.</p>
                )}
              </div>

              <div className="interview-improved-answer">
                <h4>
                  <Sparkles size={17} /> AI Suggested Answer
                </h4>
                <p>{evaluation.improved_answer}</p>
              </div>

              <button
                className="interview-start-button interview-next-button"
                onClick={continueInterview}
              >
                {currentQuestion === questions.length - 1
                  ? "Complete Interview"
                  : "Continue to Next Question"}
                <ArrowRight size={18} />
              </button>

            </div>
          )}

        </section>
      )}

      {/* COMPLETED INTERVIEW */}
      {finished && (
        <section className="interview-finished">

          <div className="interview-finished-icon">
            <CheckCircle size={38} />
          </div>

          <h2>Practice Session Completed!</h2>

          <p>
            Great effort! You answered all {answers.length} questions.
          </p>

          {answers.length > 0 && (
            <div className="interview-final-score">
              <strong>
                {Math.round(
                  answers.reduce(
                    (total, item) => total + item.evaluation.score,
                    0
                  ) / answers.length
                )}
                /100
              </strong>
              <span>Average Interview Score</span>
            </div>
          )}

          <div className="interview-answer-review">
            {answers.map((item, index) => (
              <article key={index}>
                <strong>
                  Question {index + 1} · Score: {item.evaluation.score}/100
                </strong>

                <h3>{item.question}</h3>
                <p>{item.answer}</p>

                <p>
                  <strong>AI Feedback:</strong>{" "}
                  {item.evaluation.feedback}
                </p>
              </article>
            ))}
          </div>

          <button
            className="interview-start-button"
            onClick={restartInterview}
          >
            <RotateCcw size={18} /> Practice Again
          </button>

        </section>
      )}

    </div>
  );
}

export default InterviewCoach;
