import "./ResumeAnalysisPage.css";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiAlertCircle,
  FiCheck,
  FiCheckCircle,
  FiCpu,
  FiFileText,
  FiHelpCircle,
  FiLayers,
  FiTarget,
  FiTrendingUp,
  FiUpload,
} from "react-icons/fi";
import { useWorkspace } from "../context/WorkspaceContext";
import { Badge, Button, EmptyState, ProgressBar, Tabs } from "../components/workspace/WorkspaceUI";

const ACCEPTED_EXT = [".pdf", ".doc", ".docx"];
const MAX_FILE_BYTES = 5 * 1024 * 1024;

const EVIDENCE_META = {
  demonstrated: { label: "Demonstrated", tone: "success", icon: FiCheckCircle },
  partial: { label: "Partially demonstrated", tone: "warning", icon: FiTrendingUp },
  missing: { label: "Not demonstrated", tone: "neutral", icon: FiAlertCircle },
  confirm: { label: "Needs confirmation", tone: "accent", icon: FiHelpCircle },
};

const SAMPLE_ANALYSIS = {
  resumeFileName: null,
  extractedSkills: ["React", "JavaScript", "HTML5", "CSS3", "Git", "REST APIs", "SQL basics"],
  extractedExperience: [
    { role: "Frontend Project — Loomis AI Coach", detail: "Built React SPA with routing, theming, and local state persistence." },
    { role: "Coursework & Lab Work", detail: "Data Structures, DBMS, Operating Systems, and Object-Oriented Programming." },
  ],
  requiredSkills: [
    { name: "React & Modern UI", state: "demonstrated", note: "Clearly evidenced through SPA component architecture." },
    { name: "JavaScript (ES6+)", state: "demonstrated", note: "Evidenced in interactive client-side logic." },
    { name: "REST API Integration", state: "partial", note: "Client structure exists; production API error handling needs concrete project evidence." },
    { name: "TypeScript", state: "missing", note: "No resume mention found — add a project or clarify familiarity." },
    { name: "Automated Testing", state: "confirm", note: "Not listed in resume text; confirm whether unit/E2E tests were written." },
  ],
  preferredSkills: [
    { name: "Docker / Containers", state: "missing", note: "Nice-to-have for deployment workflows." },
    { name: "CI/CD Pipelines", state: "confirm", note: "Deployment platform referenced; confirm workflow automation." },
    { name: "SQL Indexing & Tuning", state: "partial", note: "Basic DBMS listed; optimization examples would strengthen evidence." },
  ],
  roadmap: [
    {
      id: "rm-1",
      priority: "High",
      title: "Add measurable REST API integration evidence",
      target: "Within 1 week",
      detail: "Document request validation, error states, and auth handling in a portfolio project.",
      done: false,
    },
    {
      id: "rm-2",
      priority: "High",
      title: "Confirm & highlight automated testing exposure",
      target: "Within 2 weeks",
      detail: "Add test coverage details or write a focused test suite for key user flows.",
      done: false,
    },
    {
      id: "rm-3",
      priority: "Medium",
      title: "Strengthen SQL indexing project examples",
      target: "Within 3 weeks",
      detail: "Summarize schema design, joins, and query performance improvements.",
      done: false,
    },
    {
      id: "rm-4",
      priority: "Low",
      title: "Explore TypeScript & Docker fundamentals",
      target: "Within 4 weeks",
      detail: "Optional stretch items that match preferred job description criteria.",
      done: false,
    },
  ],
};

function validateFile(file) {
  if (!file) return "Please select a resume file.";
  const lower = file.name.toLowerCase();
  const hasValidExt = ACCEPTED_EXT.some((ext) => lower.endsWith(ext));
  if (!hasValidExt) return "Unsupported file type. Upload a PDF, DOC, or DOCX file.";
  if (file.size > MAX_FILE_BYTES) return "File is too large. Maximum supported size is 5 MB.";
  return null;
}

export default function ResumeAnalysisPage() {
  const navigate = useNavigate();
  const { pushToast } = useWorkspace();

  const [activeTab, setActiveTab] = useState("analyzer");
  const [resumeFile, setResumeFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState("");
  const [jdText, setJdText] = useState("");
  const [jdError, setJdError] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [roadmapItems, setRoadmapItems] = useState(SAMPLE_ANALYSIS.roadmap);

  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const applyFile = (file) => {
    const err = validateFile(file);
    if (err) {
      setFileError(err);
      setResumeFile(null);
      return;
    }
    setFileError("");
    setResumeFile(file);
  };

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    if (file) applyFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) applyFile(file);
  };

  const handleAnalyze = () => {
    let valid = true;
    if (!resumeFile) {
      setFileError("Upload a resume file before running analysis.");
      valid = false;
    }
    if (!jdText.trim()) {
      setJdError("Paste a target job description to compare against.");
      valid = false;
    } else {
      setJdError("");
    }
    if (!valid) return;

    setIsAnalyzing(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsAnalyzing(false);
      setHasAnalyzed(true);
      setActiveTab("jd");
      pushToast("Preview gap report generated", "success");
    }, 650);
  };

  const toggleRoadmapItem = (id) => {
    setRoadmapItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const handleReviewWithAI = () => {
    const prompt = `Review my resume gap report:\n- Resume: ${resumeFile?.name || "Sample preview"}\n- Demonstrated: React & Modern UI, JavaScript (ES6+)\n- Partially demonstrated: REST API Integration, SQL Indexing\n- Needs confirmation: Automated Testing, CI/CD\n- Not demonstrated: TypeScript, Docker\n\nHelp me prioritize concrete improvements to strengthen my evidence for an SDE internship.`;
    navigate("/main/aicoach", { state: { prompt } });
  };

  const allSkills = [...SAMPLE_ANALYSIS.requiredSkills, ...SAMPLE_ANALYSIS.preferredSkills];
  const counts = {
    demonstrated: allSkills.filter((s) => s.state === "demonstrated").length,
    partial: allSkills.filter((s) => s.state === "partial").length,
    missing: allSkills.filter((s) => s.state === "missing").length,
    confirm: allSkills.filter((s) => s.state === "confirm").length,
  };
  const completedRoadmap = roadmapItems.filter((i) => i.done).length;
  const evidencePct = Math.round(
    ((counts.demonstrated + counts.partial * 0.5) / allSkills.length) * 100
  );

  return (
    <div className="lm-page">
      {/* Header */}
      <div className="lm-page-head">
        <div>
          <h1 className="lm-page-title">Resume</h1>
          <p className="lm-page-subtitle">
            Analyze your resume against job descriptions, identify skill gaps and build a personalized preparation roadmap.
          </p>
        </div>
        <div className="dash-head-actions">
          <span className="lm-sample-note">Local preview · Connect backend for live parsing</span>
          <Button variant="secondary" onClick={handleReviewWithAI}>
            <FiCpu size={14} /> Review with Loomis AI
          </Button>
        </div>
      </div>

      <Tabs
        ariaLabel="Resume workspace sections"
        activeId={activeTab}
        onChange={setActiveTab}
        items={[
          { id: "analyzer", label: "Resume Analyzer", icon: <FiFileText size={14} /> },
          { id: "jd", label: "Job Description Analyzer", icon: <FiTarget size={14} /> },
          { id: "roadmap", label: "Resume-to-Roadmap", icon: <FiLayers size={14} />, count: `${completedRoadmap}/${roadmapItems.length}` },
          { id: "readiness", label: "Readiness Tracker", icon: <FiTrendingUp size={14} /> },
        ]}
      />

      {/* TAB 1: Resume Analyzer */}
      {activeTab === "analyzer" && (
        <div className="res-grid">
          <div className="lm-card res-upload-card">
            <div className="lm-section-head">
              <div>
                <h2 className="lm-section-title">Upload resume</h2>
                <span className="lm-section-meta">PDF, DOC, or DOCX · up to 5 MB</span>
              </div>
            </div>

            <label
              className={`res-dropzone ${isDragging ? "is-dragging" : ""} ${fileError ? "is-error" : ""}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileInput}
                className="res-file-input"
              />
              <div className="res-dropzone__icon">
                <FiUpload size={18} />
              </div>
              {resumeFile ? (
                <>
                  <strong>{resumeFile.name}</strong>
                  <span>{(resumeFile.size / 1024).toFixed(0)} KB · Click or drop to replace</span>
                </>
              ) : (
                <>
                  <strong>Drag &amp; drop your resume here</strong>
                  <span>or click to browse from your computer</span>
                </>
              )}
            </label>

            {fileError && (
              <p className="res-error" role="alert">
                <FiAlertCircle size={13} /> {fileError}
              </p>
            )}

            <div className="res-jd-block">
              <label htmlFor="res-jd-input" className="res-label">
                Target job description
              </label>
              <textarea
                id="res-jd-input"
                className="lm-textarea"
                rows={6}
                placeholder="Paste the role summary, required qualifications, and preferred skills…"
                value={jdText}
                onChange={(e) => {
                  setJdText(e.target.value);
                  if (jdError && e.target.value.trim()) setJdError("");
                }}
              />
              <div className="res-jd-foot">
                <span className="lm-section-meta">{jdText.length} characters</span>
                <Button variant="primary" onClick={handleAnalyze} disabled={isAnalyzing}>
                  {isAnalyzing ? "Analyzing…" : "Analyze alignment"}
                </Button>
              </div>
              {jdError && (
                <p className="res-error" role="alert">
                  <FiAlertCircle size={13} /> {jdError}
                </p>
              )}
            </div>
          </div>

          <div className="lm-card">
            <div className="lm-section-head">
              <div>
                <h2 className="lm-section-title">Extracted profile preview</h2>
                <span className="lm-section-meta">
                  {hasAnalyzed ? "Sample extraction after analysis" : "Sample structure — upload & analyze to update"}
                </span>
              </div>
            </div>

            <div className="res-extracted-section">
              <span className="res-kicker">Skills detected</span>
              <div className="res-chips">
                {SAMPLE_ANALYSIS.extractedSkills.map((skill) => (
                  <Badge key={skill} tone="neutral">{skill}</Badge>
                ))}
              </div>
            </div>

            <div className="res-extracted-section">
              <span className="res-kicker">Experience &amp; coursework</span>
              <div className="res-exp-list">
                {SAMPLE_ANALYSIS.extractedExperience.map((item) => (
                  <div key={item.role} className="res-exp-item">
                    <strong>{item.role}</strong>
                    <p>{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Job Description Analyzer */}
      {activeTab === "jd" && (
        <div className="lm-page" style={{ gap: 16 }}>
          <div className="res-note-banner">
            <FiHelpCircle size={15} aria-hidden="true" />
            <p>
              <strong>Evidence-based framing:</strong> Skills marked{" "}
              <em>Not demonstrated</em> or <em>Needs confirmation</em> reflect missing resume
              evidence — not necessarily a lack of ability. Add project proof or confirm your
              familiarity before treating them as gaps.
            </p>
          </div>

          <section className="res-legend-strip">
            {Object.entries(EVIDENCE_META).map(([key, meta]) => (
              <div key={key} className="lm-card lm-card--compact res-legend-card">
                <Badge tone={meta.tone}>{meta.label}</Badge>
                <strong>{counts[key]}</strong>
              </div>
            ))}
          </section>

          <div className="res-grid">
            <div className="lm-card">
              <div className="lm-section-head">
                <h2 className="lm-section-title">Required skills</h2>
                <span className="lm-section-meta">{SAMPLE_ANALYSIS.requiredSkills.length} items</span>
              </div>
              <div className="res-skill-list">
                {SAMPLE_ANALYSIS.requiredSkills.map((skill) => {
                  const meta = EVIDENCE_META[skill.state];
                  return (
                    <div key={skill.name} className="res-skill-row">
                      <div className="res-skill-row__head">
                        <strong>{skill.name}</strong>
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                      </div>
                      <p>{skill.note}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lm-card">
              <div className="lm-section-head">
                <h2 className="lm-section-title">Preferred skills</h2>
                <span className="lm-section-meta">{SAMPLE_ANALYSIS.preferredSkills.length} items</span>
              </div>
              <div className="res-skill-list">
                {SAMPLE_ANALYSIS.preferredSkills.map((skill) => {
                  const meta = EVIDENCE_META[skill.state];
                  return (
                    <div key={skill.name} className="res-skill-row">
                      <div className="res-skill-row__head">
                        <strong>{skill.name}</strong>
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                      </div>
                      <p>{skill.note}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Resume-to-Roadmap */}
      {activeTab === "roadmap" && (
        <div className="lm-card">
          <div className="lm-section-head">
            <div>
              <h2 className="lm-section-title">Prioritized preparation roadmap</h2>
              <span className="lm-section-meta">
                {completedRoadmap} of {roadmapItems.length} actions completed
              </span>
            </div>
            <Button size="sm" variant="secondary" onClick={handleReviewWithAI}>
              Refine with AI
            </Button>
          </div>

          <div className="res-roadmap-list">
            {roadmapItems.map((item) => (
              <label
                key={item.id}
                className={`res-roadmap-item ${item.done ? "is-done" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => toggleRoadmapItem(item.id)}
                  className="dash-task-item__input"
                />
                <span className="dash-task-item__box" aria-hidden="true">
                  {item.done && <FiCheck size={11} />}
                </span>
                <div className="res-roadmap-item__body">
                  <div className="res-roadmap-item__top">
                    <span className="res-roadmap-item__title">{item.title}</span>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <Badge
                        tone={
                          item.priority === "High"
                            ? "danger"
                            : item.priority === "Medium"
                            ? "warning"
                            : "neutral"
                        }
                      >
                        {item.priority} priority
                      </Badge>
                      <span className="lm-section-meta">{item.target}</span>
                    </div>
                  </div>
                  <p>{item.detail}</p>
                </div>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Readiness Tracker */}
      {activeTab === "readiness" && (
        <div className="res-grid">
          <div className="lm-card res-readiness-summary">
            <h2 className="lm-section-title">Evidence readiness overview</h2>
            <p className="lm-page-subtitle">
              Weighted by demonstrated and partially demonstrated skills in the sample report.
            </p>
            <div className="res-readiness-score">
              <strong>{evidencePct}%</strong>
              <span>evidence coverage</span>
            </div>
            <ProgressBar value={evidencePct} size="lg" label="Resume evidence coverage" />
            <div className="res-readiness-breakdown">
              <div><span>Demonstrated</span><strong>{counts.demonstrated}</strong></div>
              <div><span>Partially demonstrated</span><strong>{counts.partial}</strong></div>
              <div><span>Needs confirmation</span><strong>{counts.confirm}</strong></div>
              <div><span>Not demonstrated</span><strong>{counts.missing}</strong></div>
            </div>
          </div>

          <div className="lm-card">
            <h2 className="lm-section-title" style={{ marginBottom: 12 }}>Roadmap milestones</h2>
            {roadmapItems.length === 0 ? (
              <EmptyState icon={FiLayers} title="No milestones yet" description="Run a gap analysis first." />
            ) : (
              <div className="res-milestone-list">
                {roadmapItems.map((item) => (
                  <div key={item.id} className="res-milestone-row">
                    <div>
                      <p>{item.title}</p>
                      <span>{item.target}</span>
                    </div>
                    <Badge tone={item.done ? "success" : "neutral"}>
                      {item.done ? "Done" : "Pending"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
