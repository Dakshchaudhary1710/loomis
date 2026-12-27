import "./StudyPlanPage.css";
import { useEffect, useMemo, useState } from "react";
import {
  FiCalendar,
  FiCheck,
  FiClock,
  FiFlag,
  FiPlus,
  FiRepeat,
  FiTarget,
  FiArrowRight,
  FiArrowLeft,
} from "react-icons/fi";
import { readStorage, STORAGE_KEYS, writeStorage } from "../utils/storage";
import { useWorkspace } from "../context/WorkspaceContext";
import { AccessibleModal, Badge, Button, ProgressBar } from "../components/workspace/WorkspaceUI";

const DEFAULT_META = {
  goalTitle: "SDE Internship Readiness",
  targetRole: "Full-Stack Engineer",
  deadline: "Apr 30, 2027",
  durationWeeks: 4,
  dailyHours: 2,
  intensity: "Moderate",
};

const DEFAULT_ROADMAP = [
  {
    week: "Week 1",
    title: "Core Array & Pointer Patterns",
    milestone: "Solve 12 Easy/Medium array & pointer problems",
    topics: [
      { id: "w1-1", name: "Arrays & Prefix Sum", time: "3 hrs", progress: 100, status: "completed" },
      { id: "w1-2", name: "Two Pointers & Partitioning", time: "2.5 hrs", progress: 100, status: "completed" },
      { id: "w1-3", name: "Hashing & Frequency Maps", time: "2 hrs", progress: 100, status: "completed" },
    ],
  },
  {
    week: "Week 2",
    title: "Window, Search & Linear Structures",
    milestone: "Pass Sliding Window & Binary Search timed set",
    topics: [
      { id: "w2-1", name: "Sliding Window (Fixed & Variable)", time: "3.5 hrs", progress: 50, status: "current" },
      { id: "w2-2", name: "Binary Search on Answer Spaces", time: "3 hrs", progress: 50, status: "current" },
      { id: "w2-3", name: "Linked Lists & Monotonic Stacks", time: "3 hrs", progress: 0, status: "upcoming" },
    ],
  },
  {
    week: "Week 3",
    title: "Trees, Graphs & Recursion",
    milestone: "Implement BFS, DFS, and Topological Sort from scratch",
    topics: [
      { id: "w3-1", name: "Binary Trees & Lowest Common Ancestor", time: "4 hrs", progress: 0, status: "upcoming" },
      { id: "w3-2", name: "Graphs: Connected Components & BFS", time: "4 hrs", progress: 0, status: "upcoming" },
      { id: "w3-3", name: "Backtracking Decision Trees", time: "3 hrs", progress: 0, status: "upcoming" },
    ],
  },
  {
    week: "Week 4",
    title: "Dynamic Programming & Mock Interviews",
    milestone: "Complete 2 full mock technical rounds",
    topics: [
      { id: "w4-1", name: "1D & 2D Dynamic Programming", time: "5 hrs", progress: 0, status: "upcoming" },
      { id: "w4-2", name: "Resume Project Deep-Dive & CS Core", time: "3 hrs", progress: 0, status: "upcoming" },
    ],
  },
];

const DEFAULT_FOCUS = [
  { id: "f1", title: "Solve 2 Sliding Window medium problems", meta: "Practice · 35 min", completed: true },
  { id: "f2", title: "Revise Lowest Common Ancestor recursion flow", meta: "Trees · 20 min", completed: false },
  { id: "f3", title: "Review Graph BFS vs DFS template notes", meta: "Graphs · 25 min", completed: false },
];

const REVISION_ITEMS = [
  { id: "r1", topic: "Subarray Sum Equals K", reason: "Due in 2 days", pattern: "Prefix Sum" },
  { id: "r2", topic: "Search in Rotated Sorted Array", reason: "Review edge cases", pattern: "Binary Search" },
  { id: "r3", topic: "LRU Cache Design", reason: "Spaced repetition", pattern: "Linked List" },
];

const FOCUS_OPTIONS = [
  "Arrays & Hashing",
  "Trees & Graphs",
  "Dynamic Programming",
  "System Design Basics",
  "SQL & Databases",
  "Resume & Projects",
];

function normalizeRoadmap(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_ROADMAP;
  return raw.map((week, wIdx) => ({
    ...week,
    milestone: week.milestone || `Complete ${week.title}`,
    topics: (week.topics || []).map((t, tIdx) => ({
      id: t.id || `w${wIdx + 1}-${tIdx + 1}`,
      name: t.name,
      time: t.time || "2.5 hrs",
      progress: typeof t.progress === "number" ? t.progress : 0,
      status:
        t.progress === 100
          ? "completed"
          : t.progress > 0
          ? "current"
          : "upcoming",
    })),
  }));
}

function buildPlan({ targetRole, durationWeeks, dailyHours, selectedFocus }) {
  const tracks = {
    "Full-Stack Engineer": [
      { title: "Core DSA & Problem Patterns", names: ["Arrays, Prefix Sum & Hashing", "Two Pointers & Sliding Window", "Binary Search & Stacks"] },
      { title: "Trees, Graphs & Recursion", names: ["Tree Traversals & LCA", "Graph BFS/DFS & Topo Sort", "Backtracking Templates"] },
      { title: "Backend, APIs & Databases", names: ["REST API Design & Auth (JWT)", "SQL Indexing & Query Tuning", "Caching & Error Handling"] },
      { title: "Frontend Architecture & Mocks", names: ["React State & Performance", "System Design Fundamentals", "Timed Mock Interviews"] },
      { title: "Dynamic Programming & Greedy", names: ["Memoization & Tabulation", "Interval & Greedy Patterns", "Hard Problem Synthesis"] },
      { title: "Final Internship Readiness", names: ["Resume Bullet Quantification", "Project Architecture Defense", "Company-Specific Rounds"] },
    ],
    "Backend Engineer": [
      { title: "Data Structures & Complexity", names: ["Hash Maps, Heaps & Queues", "Graphs & Shortest Paths", "Core Algorithmic Patterns"] },
      { title: "APIs & Service Architecture", names: ["REST & Pagination Patterns", "Auth, Sessions & Rate Limiting", "Middleware & Observability"] },
      { title: "Databases & Distributed Data", names: ["Relational Schema & Joins", "B-Tree Indexing & Transactions", "Redis Caching Strategies"] },
      { title: "Concurrency & System Design", names: ["Async Queues & Workers", "Load Balancing & Scaling", "Mock Backend Interviews"] },
      { title: "Dynamic Programming", names: ["1D/2D DP Essentials", "Graph + DP Combinations", "Timed Practice Sets"] },
      { title: "Interview Wrap-Up", names: ["SQL Live Drills", "Project Deep Dives", "Behavioral STAR Stories"] },
    ],
    "Frontend Engineer": [
      { title: "JavaScript & Browser Core", names: ["Event Loop, Closures & Promises", "DOM Events & Accessibility", "Memory & Rendering Pipeline"] },
      { title: "React Architecture", names: ["Hooks, Context & Reconciliation", "State Colocation Patterns", "Performance Profiling"] },
      { title: "DSA for Frontend Rounds", names: ["Arrays, Strings & Hashing", "Trees, Recursion & DOM Traversal", "Sliding Window & Two Pointers"] },
      { title: "UI Engineering & Testing", names: ["Responsive CSS & Design Tokens", "Component Testing Strategy", "Core Web Vitals & Caching"] },
      { title: "Machine Coding Prep", names: ["Build Reusable Data Tables", "Debounced Search & Modals", "Timed UI Build Sessions"] },
      { title: "Interview Readiness", names: ["Portfolio Walkthrough", "Frontend System Design", "Mock Technical Rounds"] },
    ],
    "DSA & Competitive Prep": [
      { title: "Linear Patterns", names: ["Arrays & Prefix Sum", "Two Pointers & Sliding Window", "Hashing & Frequency Maps"] },
      { title: "Search & Linked Structures", names: ["Binary Search on Answer", "Linked List Pointer Rewiring", "Monotonic Stack & Queue"] },
      { title: "Trees & Backtracking", names: ["DFS/BFS on Binary Trees", "BST Invariants & LCA", "Subsets & Combination Sum"] },
      { title: "Graphs & Heaps", names: ["BFS/DFS & Connected Components", "Topological Sort & Union-Find", "Priority Queue Top-K"] },
      { title: "Dynamic Programming", names: ["1D DP & State Transitions", "0/1 Knapsack & Subsequences", "Grid & Interval DP"] },
      { title: "Speed & Accuracy", names: ["Timed Medium Sets", "Mixed Pattern Recognition", "Mock Coding Rounds"] },
    ],
  };

  const hoursPerTopic = dailyHours >= 3 ? "4 hrs" : dailyHours >= 2 ? "3 hrs" : "1.5 hrs";
  const source = tracks[targetRole] || tracks["Full-Stack Engineer"];

  return Array.from({ length: durationWeeks }, (_, i) => {
    const block = source[i % source.length];
    return {
      week: `Week ${i + 1}`,
      title: block.title,
      milestone:
        selectedFocus.length > 0 && i === 0
          ? `Prioritize ${selectedFocus.slice(0, 2).join(" & ")}`
          : `Complete ${block.names.length} core units (${dailyHours}h/day pace)`,
      topics: block.names.map((name, tIdx) => ({
        id: `gen-w${i + 1}-${tIdx + 1}`,
        name,
        time: hoursPerTopic,
        progress: 0,
        status: i === 0 && tIdx === 0 ? "current" : "upcoming",
      })),
    };
  });
}

export default function StudyPlanPage() {
  const { pushToast } = useWorkspace();

  const [meta, setMeta] = useState(() => ({
    ...DEFAULT_META,
    ...readStorage(STORAGE_KEYS.studyMeta, {}),
  }));

  const [roadmap, setRoadmap] = useState(() =>
    normalizeRoadmap(readStorage(STORAGE_KEYS.studyRoadmap, DEFAULT_ROADMAP))
  );

  const [focusItems, setFocusItems] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.studyFocus, DEFAULT_FOCUS);
    if (!Array.isArray(saved) || saved.length === 0) return DEFAULT_FOCUS;
    return saved.map((item, idx) =>
      item.id
        ? item
        : {
            id: `f_mig_${idx}`,
            title: item.text || item.title,
            meta: item.meta || "Daily task",
            completed: Boolean(item.completed),
          }
    );
  });

  // Multi-step creator modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [draftRole, setDraftRole] = useState(meta.targetRole);
  const [draftGoal, setDraftGoal] = useState(meta.goalTitle);
  const [draftWeeks, setDraftWeeks] = useState(meta.durationWeeks);
  const [draftDailyHours, setDraftDailyHours] = useState(meta.dailyHours);
  const [draftFocus, setDraftFocus] = useState(["Arrays & Hashing", "Trees & Graphs"]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.studyRoadmap, roadmap);
  }, [roadmap]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.studyFocus, focusItems);
  }, [focusItems]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.studyMeta, meta);
  }, [meta]);

  const { overallPct, completedTopics, totalTopics } = useMemo(() => {
    let total = 0;
    let sum = 0;
    let done = 0;
    roadmap.forEach((w) => {
      w.topics.forEach((t) => {
        total += 1;
        sum += t.progress;
        if (t.progress === 100) done += 1;
      });
    });
    return {
      overallPct: total ? Math.round(sum / total) : 0,
      completedTopics: done,
      totalTopics: total,
    };
  }, [roadmap]);

  const remainingFocus = focusItems.filter((f) => !f.completed).length;
  const estRemainingMinutes = remainingFocus * 25;

  const cycleTopicStatus = (weekIdx, topicId) => {
    setRoadmap((prev) =>
      prev.map((week, idx) => {
        if (idx !== weekIdx) return week;
        return {
          ...week,
          topics: week.topics.map((t) => {
            if (t.id !== topicId) return t;
            const nextProgress = t.progress === 0 ? 50 : t.progress === 50 ? 100 : 0;
            const nextStatus =
              nextProgress === 100 ? "completed" : nextProgress > 0 ? "current" : "upcoming";
            return { ...t, progress: nextProgress, status: nextStatus };
          }),
        };
      })
    );
  };

  const toggleFocus = (id) => {
    setFocusItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const openCreator = () => {
    setDraftRole(meta.targetRole);
    setDraftGoal(meta.goalTitle);
    setDraftWeeks(meta.durationWeeks);
    setDraftDailyHours(meta.dailyHours);
    setStep(1);
    setModalOpen(true);
  };

  const toggleDraftFocus = (item) => {
    setDraftFocus((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleConfirmPlan = () => {
    const newPlan = buildPlan({
      targetRole: draftRole,
      durationWeeks: Number(draftWeeks),
      dailyHours: Number(draftDailyHours),
      selectedFocus: draftFocus,
    });
    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + Number(draftWeeks) * 7);
    const formattedDeadline = deadlineDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    setRoadmap(newPlan);
    setMeta({
      goalTitle: draftGoal.trim() || `${draftRole} Readiness`,
      targetRole: draftRole,
      deadline: formattedDeadline,
      durationWeeks: Number(draftWeeks),
      dailyHours: Number(draftDailyHours),
      intensity: draftDailyHours >= 3 ? "Intensive" : draftDailyHours >= 2 ? "Moderate" : "Light",
    });
    setFocusItems([
      {
        id: `f_${Date.now()}_1`,
        title: `Start ${newPlan[0].topics[0].name}`,
        meta: `Week 1 · ${draftDailyHours}h/day pace`,
        completed: false,
      },
      {
        id: `f_${Date.now()}_2`,
        title: `Practice 2 problems in ${draftFocus[0] || "core patterns"}`,
        meta: "Practice · 35 min",
        completed: false,
      },
      {
        id: `f_${Date.now()}_3`,
        title: "Write brief pattern recognition notes",
        meta: "Revision · 15 min",
        completed: false,
      },
    ]);
    setModalOpen(false);
    pushToast(`Created ${draftWeeks}-week ${draftRole} study plan`, "success");
  };

  return (
    <div className="lm-page">
      {/* Header */}
      <div className="lm-page-head">
        <div>
          <h1 className="lm-page-title">Study Plan</h1>
          <p className="lm-page-subtitle">
            Build personalized learning roadmaps, manage daily tasks and track your goals.
          </p>
        </div>
        <Button variant="primary" onClick={openCreator}>
          <FiPlus size={15} /> Create study plan
        </Button>
      </div>

      {/* Goal Summary Bar */}
      <section className="lm-card sp-goal-bar">
        <div className="sp-goal-bar__info">
          <div className="sp-goal-bar__tags">
            <Badge tone="accent">
              <FiTarget size={11} /> {meta.targetRole}
            </Badge>
            <Badge tone="neutral">
              <FiCalendar size={11} /> Target: {meta.deadline}
            </Badge>
            <Badge tone="neutral">
              <FiClock size={11} /> {meta.dailyHours}h / day · {meta.intensity}
            </Badge>
          </div>
          <h2 className="sp-goal-bar__title">{meta.goalTitle}</h2>
        </div>

        <div className="sp-goal-bar__progress">
          <div className="sp-goal-bar__pct-row">
            <span>
              {completedTopics} of {totalTopics} units completed
            </span>
            <strong>{overallPct}%</strong>
          </div>
          <ProgressBar value={overallPct} size="lg" label="Overall study plan progress" />
        </div>
      </section>

      {/* Main Layout */}
      <div className="sp-layout">
        {/* Roadmap Timeline */}
        <section className="sp-roadmap" aria-label="Learning roadmap">
          {roadmap.map((week, wIdx) => {
            const doneCount = week.topics.filter((t) => t.progress === 100).length;
            const weekDone = doneCount === week.topics.length && week.topics.length > 0;
            const weekStarted = week.topics.some((t) => t.progress > 0);
            const weekState = weekDone ? "completed" : weekStarted ? "current" : "upcoming";

            return (
              <div key={week.week} className={`sp-week is-${weekState}`}>
                <div className="sp-week__rail" aria-hidden="true">
                  <span className="sp-week__dot">
                    {weekDone && <FiCheck size={11} />}
                  </span>
                  {wIdx !== roadmap.length - 1 && <span className="sp-week__line" />}
                </div>

                <div className="lm-card sp-week__card">
                  <div className="sp-week__head">
                    <div>
                      <span className="sp-week__label">{week.week}</span>
                      <h3 className="sp-week__title">{week.title}</h3>
                    </div>
                    <Badge
                      tone={
                        weekDone ? "success" : weekStarted ? "accent" : "neutral"
                      }
                    >
                      {weekDone
                        ? "Completed"
                        : weekStarted
                        ? `${doneCount}/${week.topics.length} done`
                        : "Upcoming"}
                    </Badge>
                  </div>

                  <div className="sp-week__milestone">
                    <FiFlag size={13} aria-hidden="true" />
                    <span>Milestone: {week.milestone}</span>
                  </div>

                  <div className="sp-topics">
                    {week.topics.map((topic) => (
                      <div key={topic.id} className="sp-topic">
                        <div className="sp-topic__main">
                          <span className="sp-topic__name">{topic.name}</span>
                          <span className="sp-topic__time">
                            <FiClock size={12} aria-hidden="true" /> {topic.time}
                          </span>
                        </div>

                        <div className="sp-topic__controls">
                          <div className="sp-topic__bar">
                            <ProgressBar
                              value={topic.progress}
                              size="sm"
                              tone={topic.progress === 100 ? "success" : "accent"}
                              label={`${topic.name} progress`}
                            />
                          </div>
                          <span className="sp-topic__pct">{topic.progress}%</span>
                          <Button
                            size="sm"
                            variant={topic.progress === 100 ? "secondary" : "ghost"}
                            onClick={() => cycleTopicStatus(wIdx, topic.id)}
                          >
                            {topic.progress === 100
                              ? "Done"
                              : topic.progress > 0
                              ? "Mark done"
                              : "Start"}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Right Side Panel */}
        <aside className="sp-aside">
          {/* Daily Tasks */}
          <div className="lm-card">
            <div className="lm-section-head">
              <div>
                <h2 className="lm-section-title">Daily tasks</h2>
                <span className="lm-section-meta">
                  {remainingFocus === 0
                    ? "All tasks complete"
                    : `~${estRemainingMinutes} min remaining`}
                </span>
              </div>
              <Badge tone={remainingFocus === 0 ? "success" : "neutral"}>
                {focusItems.length - remainingFocus}/{focusItems.length}
              </Badge>
            </div>

            <div className="sp-task-list">
              {focusItems.map((item) => (
                <label
                  key={item.id}
                  className={`dash-task-item ${item.completed ? "is-done" : ""}`}
                >
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => toggleFocus(item.id)}
                    className="dash-task-item__input"
                  />
                  <span className="dash-task-item__box" aria-hidden="true">
                    {item.completed && <FiCheck size={11} />}
                  </span>
                  <span className="dash-task-item__body">
                    <span className="dash-task-item__title">{item.title}</span>
                    <span className="dash-task-item__meta">{item.meta}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Revision Tasks */}
          <div className="lm-card">
            <div className="lm-section-head">
              <div>
                <h2 className="lm-section-title">Revision queue</h2>
                <span className="lm-section-meta">Spaced repetition items</span>
              </div>
              <FiRepeat size={14} className="dash-kpi__icon" aria-hidden="true" />
            </div>

            <div className="sp-revision-list">
              {REVISION_ITEMS.map((item) => (
                <div key={item.id} className="sp-revision-item">
                  <div>
                    <p className="sp-revision-item__title">{item.topic}</p>
                    <span className="sp-revision-item__meta">
                      {item.pattern} · {item.reason}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Deadlines */}
          <div className="lm-card">
            <div className="lm-section-head">
              <div>
                <h2 className="lm-section-title">Upcoming deadlines</h2>
              </div>
              <FiCalendar size={14} className="dash-kpi__icon" aria-hidden="true" />
            </div>
            <div className="sp-deadline-list">
              <div className="sp-deadline-row">
                <span>Week 2 milestone</span>
                <span className="lm-section-meta">In 4 days</span>
              </div>
              <div className="sp-deadline-row">
                <span>Mock technical round #1</span>
                <span className="lm-section-meta">In 11 days</span>
              </div>
              <div className="sp-deadline-row">
                <span>Final goal: {meta.goalTitle}</span>
                <span className="lm-section-meta">{meta.deadline}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Multi-step Study Plan Creator */}
      <AccessibleModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create study plan"
        description={`Step ${step} of 3 — customize your roadmap structure.`}
        footer={
          <>
            {step > 1 ? (
              <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>
                <FiArrowLeft size={14} /> Back
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
            )}
            {step < 3 ? (
              <Button variant="primary" onClick={() => setStep((s) => s + 1)}>
                Next <FiArrowRight size={14} />
              </Button>
            ) : (
              <Button variant="primary" onClick={handleConfirmPlan}>
                Generate plan
              </Button>
            )}
          </>
        }
      >
        <div className="sp-steps-bar" aria-label="Creation progress">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`sp-step-pill ${s === step ? "is-active" : s < step ? "is-done" : ""}`}
            >
              <span>{s}</span>
              <small>{s === 1 ? "Goal" : s === 2 ? "Schedule" : "Focus"}</small>
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="sp-form-stack">
            <div className="sp-field">
              <label htmlFor="sp-goal-input">Goal title</label>
              <input
                id="sp-goal-input"
                type="text"
                className="lm-input"
                value={draftGoal}
                onChange={(e) => setDraftGoal(e.target.value)}
                placeholder="e.g. Summer 2027 SDE Internship"
              />
            </div>
            <div className="sp-field">
              <label htmlFor="sp-role-select">Target engineering track</label>
              <select
                id="sp-role-select"
                className="lm-select"
                value={draftRole}
                onChange={(e) => setDraftRole(e.target.value)}
              >
                <option value="Full-Stack Engineer">Full-Stack Engineer</option>
                <option value="Backend Engineer">Backend Engineer</option>
                <option value="Frontend Engineer">Frontend Engineer</option>
                <option value="DSA & Competitive Prep">DSA &amp; Competitive Prep</option>
              </select>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="sp-form-stack">
            <div className="sp-field">
              <label htmlFor="sp-duration-select">Plan duration</label>
              <select
                id="sp-duration-select"
                className="lm-select"
                value={draftWeeks}
                onChange={(e) => setDraftWeeks(Number(e.target.value))}
              >
                <option value={2}>2 Weeks (Express sprint)</option>
                <option value={4}>4 Weeks (Standard preparation)</option>
                <option value={6}>6 Weeks (Comprehensive)</option>
              </select>
            </div>
            <div className="sp-field">
              <label htmlFor="sp-hours-select">Daily study commitment</label>
              <select
                id="sp-hours-select"
                className="lm-select"
                value={draftDailyHours}
                onChange={(e) => setDraftDailyHours(Number(e.target.value))}
              >
                <option value={1}>1 hour / day (Light)</option>
                <option value={2}>2 hours / day (Moderate)</option>
                <option value={3}>3+ hours / day (Intensive)</option>
              </select>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="sp-form-stack">
            <div className="sp-field">
              <label>Priority focus areas</label>
              <div className="sp-focus-grid">
                {FOCUS_OPTIONS.map((topic) => {
                  const selected = draftFocus.includes(topic);
                  return (
                    <button
                      key={topic}
                      type="button"
                      className={`sp-focus-chip ${selected ? "is-selected" : ""}`}
                      onClick={() => toggleDraftFocus(topic)}
                      aria-pressed={selected}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="sp-review-box">
              <strong>Plan summary</strong>
              <p>
                {draftWeeks}-week <strong>{draftRole}</strong> plan at{" "}
                <strong>{draftDailyHours}h/day</strong> ({draftWeeks * 7 * draftDailyHours} total
                hours). Focus: {draftFocus.length ? draftFocus.join(", ") : "Balanced curriculum"}.
              </p>
            </div>
          </div>
        )}
      </AccessibleModal>
    </div>
  );
}
