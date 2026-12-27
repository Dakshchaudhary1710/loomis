import "./QuestionBankPage.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiBookmark,
  FiBookOpen,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiCode,
  FiCpu,
  FiPlay,
  FiRotateCcw,
  FiSearch,
  FiSend,
  FiX,
} from "react-icons/fi";
import { DSA_PATTERNS } from "../data/practiceData";
import { useWorkspace } from "../context/WorkspaceContext";
import { Badge, Button, EmptyState, ProgressBar, Tabs } from "../components/workspace/WorkspaceUI";

const DIFFICULTY_TONE = {
  Easy: "success",
  Medium: "warning",
  Hard: "danger",
};

const DIFFICULTY_RANK = { Easy: 1, Medium: 2, Hard: 3 };

const LANGUAGES = [
  { id: "javascript", label: "JavaScript" },
  { id: "python", label: "Python" },
  { id: "java", label: "Java" },
  { id: "cpp", label: "C++" },
];

function masteryFromRatio(solved, total) {
  if (total === 0 || solved === 0) return { label: "Not Started", tone: "neutral" };
  const pct = (solved / total) * 100;
  if (pct >= 67) return { label: "Strong", tone: "success" };
  if (pct >= 34) return { label: "In Progress", tone: "accent" };
  return { label: "Needs Focus", tone: "warning" };
}

/* ========================= Coding Workspace Modal ========================= */

function CodingWorkspace({ question, pattern, onClose }) {
  const { practiceProgress, recordSubmission, toggleBookmark, pushToast } = useWorkspace();
  const navigate = useNavigate();

  const [language, setLanguage] = useState("javascript");
  const [buffers, setBuffers] = useState(() => ({ ...question.starterCode }));
  const [leftTab, setLeftTab] = useState("problem");
  const [status, setStatus] = useState("idle"); // idle | running | submitting
  const [output, setOutput] = useState(null);
  const timerRef = useRef(null);

  const isBookmarked = practiceProgress.bookmarkedIds.includes(question.id);
  const history = useMemo(
    () => practiceProgress.submissions.filter((s) => s.questionId === question.id),
    [practiceProgress.submissions, question.id]
  );

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      clearTimeout(timerRef.current);
    };
  }, [onClose]);

  const handleCodeChange = (val) => {
    setBuffers((prev) => ({ ...prev, [language]: val }));
  };

  const handleRun = () => {
    if (status !== "idle") return;
    setStatus("running");
    setOutput(null);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setStatus("idle");
      setOutput({
        tone: "info",
        title: "Sample test output (local simulation)",
        lines: [
          `Language: ${language}`,
          "Case 1: Expected output matched (mock check)",
          "Case 2: Edge case check completed (mock check)",
          "Note: Connect a code-execution backend to run real test suites.",
        ],
      });
      recordSubmission(question, language, "Sample Passed", "—");
    }, 600);
  };

  const handleSubmit = () => {
    if (status !== "idle") return;
    setStatus("submitting");
    setOutput(null);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setStatus("idle");
      const mockRuntime = `${52 + (question.title.length % 28)} ms`;
      setOutput({
        tone: "success",
        title: "Submission recorded (local demo)",
        lines: [
          `Status: Accepted · ${mockRuntime}`,
          `Pattern: ${pattern.name}`,
          "Added to your submission history and pattern progress.",
        ],
      });
      recordSubmission(question, language, "Accepted", mockRuntime);
      pushToast(`Marked "${question.title}" as solved`, "success");
    }, 800);
  };

  const handleAskAI = () => {
    onClose();
    navigate("/main/aicoach", {
      state: {
        prompt: `Give me a step-by-step hint (not the full code) for "${question.title}" using the ${pattern.name} pattern.`,
      },
    });
  };

  return (
    <div className="cw-overlay" role="dialog" aria-modal="true" aria-label={`Coding workspace: ${question.title}`}>
      <div className="cw-shell">
        {/* Top toolbar */}
        <div className="cw-topbar">
          <div className="cw-topbar__left">
            <button type="button" className="lm-icon-btn" onClick={onClose} aria-label="Close workspace">
              <FiArrowLeft size={16} />
            </button>
            <div className="cw-topbar__title-wrap">
              <span className="cw-topbar__pattern">{pattern.name}</span>
              <h2 className="cw-topbar__title">{question.title}</h2>
            </div>
            <Badge tone={DIFFICULTY_TONE[question.difficulty]}>{question.difficulty}</Badge>
          </div>

          <div className="cw-topbar__right">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => toggleBookmark(question.id)}
              aria-pressed={isBookmarked}
            >
              <FiBookmark size={14} fill={isBookmarked ? "currentColor" : "none"} />
              {isBookmarked ? "Saved" : "Save"}
            </Button>
            <Button size="sm" variant="secondary" onClick={handleAskAI}>
              <FiCpu size={14} /> Ask Loomis AI
            </Button>
            <button type="button" className="lm-icon-btn" onClick={onClose} aria-label="Close dialog">
              <FiX size={16} />
            </button>
          </div>
        </div>

        {/* Split body */}
        <div className="cw-body">
          {/* Left: problem + submission history */}
          <div className="cw-pane cw-pane--left">
            <Tabs
              ariaLabel="Problem panel tabs"
              activeId={leftTab}
              onChange={setLeftTab}
              items={[
                { id: "problem", label: "Description" },
                { id: "history", label: "Submissions", count: history.length },
              ]}
            />

            {leftTab === "problem" ? (
              <div className="cw-problem">
                <p className="cw-problem__desc">{question.description}</p>

                <div className="cw-problem__meta">
                  <span>Acceptance: <strong>{question.acceptance}</strong></span>
                  <span>Avg. time: <strong>{question.avgTime}</strong></span>
                </div>

                <div className="cw-examples">
                  {question.examples.map((ex, i) => (
                    <div key={i} className="cw-example">
                      <span className="cw-example__label">Example {i + 1}</span>
                      <div className="cw-example__box lm-mono">
                        <div><span>Input:</span> {ex.input}</div>
                        <div><span>Output:</span> {ex.output}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {question.companies?.length > 0 && (
                  <div className="cw-companies">
                    <span className="cw-example__label">Commonly asked at</span>
                    <div className="cw-companies__list">
                      {question.companies.map((c) => (
                        <Badge key={c} tone="neutral">{c}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="cw-history">
                {history.length === 0 ? (
                  <EmptyState
                    icon={FiClock}
                    title="No submissions yet"
                    description="Run sample tests or submit your solution to build a history for this problem."
                  />
                ) : (
                  history.map((sub) => (
                    <div key={sub.id} className="cw-history__row">
                      <div>
                        <Badge tone={sub.status === "Accepted" ? "success" : "neutral"}>
                          {sub.status}
                        </Badge>
                        <span className="cw-history__lang">{sub.language}</span>
                      </div>
                      <span className="cw-history__meta">
                        {sub.runtime} · {sub.timestamp}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Right: editor + console */}
          <div className="cw-pane cw-pane--right">
            <div className="cw-editor-toolbar">
              <select
                className="lm-select cw-lang-select"
                aria-label="Programming language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.id} value={l.id}>{l.label}</option>
                ))}
              </select>

              <div className="cw-editor-actions">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleCodeChange(question.starterCode[language])}
                  title="Reset to starter code"
                >
                  <FiRotateCcw size={13} /> Reset
                </Button>
                <Button size="sm" variant="secondary" onClick={handleRun} disabled={status !== "idle"}>
                  <FiPlay size={13} /> {status === "running" ? "Running…" : "Run"}
                </Button>
                <Button size="sm" variant="primary" onClick={handleSubmit} disabled={status !== "idle"}>
                  <FiSend size={13} /> {status === "submitting" ? "Submitting…" : "Submit"}
                </Button>
              </div>
            </div>

            <textarea
              className="cw-editor lm-mono"
              value={buffers[language] || ""}
              onChange={(e) => handleCodeChange(e.target.value)}
              spellCheck={false}
              aria-label="Code editor"
            />

            <div className={`cw-console ${output ? `is-${output.tone}` : ""}`}>
              <div className="cw-console__head">Test Output</div>
              {!output && status === "idle" && (
                <p className="cw-console__hint">
                  Click <strong>Run</strong> to test sample cases or <strong>Submit</strong> to record progress.
                </p>
              )}
              {status !== "idle" && (
                <p className="cw-console__hint">
                  {status === "running" ? "Running sample checks…" : "Recording submission…"}
                </p>
              )}
              {output && (
                <div className="cw-console__output">
                  <strong>{output.title}</strong>
                  {output.lines.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ========================= Main Practice Page ========================= */

export default function QuestionBankPage() {
  const { practiceProgress, toggleBookmark } = useWorkspace();
  const navigate = useNavigate();

  const [selectedPatternId, setSelectedPatternId] = useState(null);
  const [search, setSearch] = useState("");
  const [masteryFilter, setMasteryFilter] = useState("all");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [activeQuestion, setActiveQuestion] = useState(null);

  const enrichedPatterns = useMemo(() => {
    return DSA_PATTERNS.map((p) => {
      const total = p.questions.length;
      const solved = p.questions.filter((q) => practiceProgress.solvedIds.includes(q.id)).length;
      const pct = total ? Math.round((solved / total) * 100) : 0;
      const mastery = masteryFromRatio(solved, total);
      return { ...p, total, solved, pct, mastery };
    });
  }, [practiceProgress.solvedIds]);

  const filteredPatterns = useMemo(() => {
    return enrichedPatterns.filter((p) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesPattern = p.name.toLowerCase().includes(q) || p.shortDesc.toLowerCase().includes(q);
        const matchesQuestion = p.questions.some((item) => item.title.toLowerCase().includes(q));
        if (!matchesPattern && !matchesQuestion) return false;
      }
      if (masteryFilter === "strong") return p.mastery.label === "Strong";
      if (masteryFilter === "progress") return p.mastery.label === "In Progress";
      if (masteryFilter === "focus") return p.mastery.label === "Needs Focus";
      if (masteryFilter === "new") return p.mastery.label === "Not Started";
      return true;
    });
  }, [enrichedPatterns, search, masteryFilter]);

  const selectedPattern = useMemo(
    () => enrichedPatterns.find((p) => p.id === selectedPatternId) || null,
    [enrichedPatterns, selectedPatternId]
  );

  const patternQuestions = useMemo(() => {
    if (!selectedPattern) return [];
    let list = [...selectedPattern.questions];
    if (difficultyFilter !== "All") {
      list = list.filter((q) => q.difficulty === difficultyFilter);
    }
    if (sortBy === "difficulty-asc") {
      list.sort((a, b) => DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty]);
    } else if (sortBy === "difficulty-desc") {
      list.sort((a, b) => DIFFICULTY_RANK[b.difficulty] - DIFFICULTY_RANK[a.difficulty]);
    } else if (sortBy === "acceptance") {
      list.sort((a, b) => parseFloat(b.acceptance) - parseFloat(a.acceptance));
    }
    return list;
  }, [selectedPattern, difficultyFilter, sortBy]);

  const resetFilters = () => {
    setSearch("");
    setMasteryFilter("all");
  };

  /* -------------------- Pattern Detail View -------------------- */
  if (selectedPattern) {
    return (
      <div className="lm-page">
        <div className="pr-detail-nav">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedPatternId(null);
              setDifficultyFilter("All");
              setSortBy("default");
            }}
          >
            <FiArrowLeft size={14} /> All patterns
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              navigate("/main/aicoach", {
                state: {
                  prompt: `Teach me the ${selectedPattern.name} pattern step by step with recognition cues and one annotated example.`,
                },
              })
            }
          >
            <FiCpu size={14} /> Explain with Loomis AI
          </Button>
        </div>

        <section className="lm-card pr-detail-hero">
          <div className="pr-detail-hero__main">
            <div className="pr-detail-hero__badges">
              <Badge tone={selectedPattern.mastery.tone}>{selectedPattern.mastery.label}</Badge>
              <Badge tone="neutral">{selectedPattern.proficiency}</Badge>
            </div>
            <h1 className="lm-page-title">{selectedPattern.name}</h1>
            <p className="lm-page-subtitle">{selectedPattern.explanation}</p>
          </div>
          <div className="pr-detail-hero__stats">
            <div className="pr-detail-stat">
              <span>Completed</span>
              <strong>
                {selectedPattern.solved} / {selectedPattern.total}
              </strong>
            </div>
            <ProgressBar
              value={selectedPattern.pct}
              tone={selectedPattern.mastery.tone === "success" ? "success" : "accent"}
              size="lg"
              label={`${selectedPattern.name} completion`}
            />
            <span className="lm-section-meta">{selectedPattern.pct}% mastery · Spaced revision enabled</span>
          </div>
        </section>

        <section className="pr-detail-guides">
          <div className="lm-card">
            <h2 className="lm-section-title" style={{ marginBottom: 10 }}>Recognition cues</h2>
            <ul className="pr-cue-list">
              {selectedPattern.cues.map((cue) => (
                <li key={cue}>{cue}</li>
              ))}
            </ul>
          </div>

          <div className="lm-card">
            <h2 className="lm-section-title" style={{ marginBottom: 10 }}>When to use</h2>
            <p className="pr-guide-text">{selectedPattern.whenToUse}</p>
          </div>

          <div className="lm-card">
            <h2 className="lm-section-title" style={{ marginBottom: 10 }}>Learning resources</h2>
            <div className="pr-resources">
              {selectedPattern.resources.map((res) => (
                <div key={res.title} className="pr-resource-row">
                  <FiBookOpen size={14} className="dash-kpi__icon" aria-hidden="true" />
                  <div>
                    <p>{res.title}</p>
                    <span>
                      {res.type} · {res.duration}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="lm-card">
          <div className="pr-q-head">
            <div>
              <h2 className="lm-section-title">Practice problems</h2>
              <span className="lm-section-meta">
                {patternQuestions.length} problem{patternQuestions.length !== 1 ? "s" : ""} shown
              </span>
            </div>

            <div className="pr-q-controls">
              <div className="pr-diff-pills" role="group" aria-label="Filter by difficulty">
                {["All", "Easy", "Medium", "Hard"].map((d) => (
                  <Button
                    key={d}
                    size="sm"
                    variant={difficultyFilter === d ? "primary" : "ghost"}
                    onClick={() => setDifficultyFilter(d)}
                  >
                    {d}
                  </Button>
                ))}
              </div>
              <select
                className="lm-select pr-sort-select"
                aria-label="Sort problems"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="default">Sort: Recommended</option>
                <option value="difficulty-asc">Difficulty: Easy → Hard</option>
                <option value="difficulty-desc">Difficulty: Hard → Easy</option>
                <option value="acceptance">Acceptance: High → Low</option>
              </select>
            </div>
          </div>

          {patternQuestions.length === 0 ? (
            <EmptyState
              icon={FiCode}
              title="No problems match this filter"
              description="Try switching back to All difficulties."
              action={
                <Button size="sm" onClick={() => setDifficultyFilter("All")}>
                  Reset difficulty
                </Button>
              }
            />
          ) : (
            <div className="pr-table-wrap">
              <table className="pr-table">
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Problem</th>
                    <th>Difficulty</th>
                    <th>Acceptance</th>
                    <th>Avg. Time</th>
                    <th className="pr-col-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {patternQuestions.map((q) => {
                    const isSolved = practiceProgress.solvedIds.includes(q.id);
                    const isSaved = practiceProgress.bookmarkedIds.includes(q.id);
                    return (
                      <tr key={q.id}>
                        <td>
                          {isSolved ? (
                            <span className="pr-status is-solved" title="Solved">
                              <FiCheckCircle size={15} />
                            </span>
                          ) : (
                            <span className="pr-status" aria-label="Not solved" />
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="pr-q-link"
                            onClick={() => setActiveQuestion(q)}
                          >
                            {q.title}
                          </button>
                        </td>
                        <td>
                          <Badge tone={DIFFICULTY_TONE[q.difficulty]}>{q.difficulty}</Badge>
                        </td>
                        <td className="pr-num">{q.acceptance}</td>
                        <td className="pr-num">{q.avgTime}</td>
                        <td className="pr-col-right">
                          <div className="pr-row-actions">
                            <button
                              type="button"
                              className={`lm-icon-btn ${isSaved ? "pr-saved" : ""}`}
                              onClick={() => toggleBookmark(q.id)}
                              aria-label={isSaved ? "Remove bookmark" : "Bookmark problem"}
                            >
                              <FiBookmark size={14} fill={isSaved ? "currentColor" : "none"} />
                            </button>
                            <Button size="sm" variant="secondary" onClick={() => setActiveQuestion(q)}>
                              Solve
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {activeQuestion && (
          <CodingWorkspace
            question={activeQuestion}
            pattern={selectedPattern}
            onClose={() => setActiveQuestion(null)}
          />
        )}
      </div>
    );
  }

  /* -------------------- Patterns Catalog View -------------------- */
  const totalSolved = practiceProgress.solvedIds.length;
  const totalCount = DSA_PATTERNS.reduce((sum, p) => sum + p.questions.length, 0);

  return (
    <div className="lm-page">
      <div className="lm-page-head">
        <div>
          <h1 className="lm-page-title">Practice</h1>
          <p className="lm-page-subtitle">
            Build transferable intuition by mastering core DSA patterns before memorizing problems.
          </p>
        </div>
        <Badge tone="neutral">
          <FiCheck size={12} /> {totalSolved} / {totalCount} solved across 14 patterns
        </Badge>
      </div>

      {/* Filter Toolbar */}
      <div className="pr-toolbar">
        <div className="lm-search-field pr-search">
          <FiSearch aria-hidden="true" />
          <input
            type="text"
            className="lm-input"
            placeholder="Search patterns or problem titles…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search patterns or problems"
          />
        </div>

        <div className="pr-mastery-filters" role="group" aria-label="Filter by mastery state">
          {[
            { id: "all", label: "All" },
            { id: "strong", label: "Strong" },
            { id: "progress", label: "In Progress" },
            { id: "focus", label: "Needs Focus" },
            { id: "new", label: "Not Started" },
          ].map((item) => (
            <Button
              key={item.id}
              size="sm"
              variant={masteryFilter === item.id ? "primary" : "secondary"}
              onClick={() => setMasteryFilter(item.id)}
            >
              {item.label}
            </Button>
          ))}
          {(search || masteryFilter !== "all") && (
            <Button size="sm" variant="ghost" onClick={resetFilters}>
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Patterns Grid */}
      {filteredPatterns.length === 0 ? (
        <div className="lm-card">
          <EmptyState
            icon={FiSearch}
            title="No patterns found"
            description="No DSA patterns match your current search or mastery filter."
            action={
              <Button size="sm" onClick={resetFilters}>
                Reset filters
              </Button>
            }
          />
        </div>
      ) : (
        <section className="pr-grid" aria-label="DSA patterns">
          {filteredPatterns.map((pattern) => (
            <button
              key={pattern.id}
              type="button"
              className="lm-card lm-card--interactive pr-pattern-card"
              onClick={() => setSelectedPatternId(pattern.id)}
            >
              <div className="pr-pattern-card__top">
                <Badge tone={pattern.mastery.tone}>{pattern.mastery.label}</Badge>
                <span className="pr-pattern-card__prof">{pattern.proficiency}</span>
              </div>
              <h2 className="pr-pattern-card__title">{pattern.name}</h2>
              <p className="pr-pattern-card__desc">{pattern.shortDesc}</p>
              <div className="pr-pattern-card__footer">
                <div className="pr-pattern-card__meta">
                  <span>
                    {pattern.solved} / {pattern.total} completed
                  </span>
                  <strong>{pattern.pct}%</strong>
                </div>
                <ProgressBar
                  value={pattern.pct}
                  size="sm"
                  tone={pattern.mastery.tone === "success" ? "success" : "accent"}
                  label={`${pattern.name} progress`}
                />
              </div>
            </button>
          ))}
        </section>
      )}
    </div>
  );
}
