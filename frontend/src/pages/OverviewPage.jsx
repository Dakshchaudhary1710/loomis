import "./OverviewPage.css";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  FiArrowRight,
  FiCheck,
  FiClock,
  FiCode,
  FiCompass,
  FiZap,
  FiCheckSquare,
  FiActivity,
  FiAlertCircle,
} from "react-icons/fi";
import { useWorkspace } from "../context/WorkspaceContext";
import { DSA_PATTERNS, WEEKLY_ACTIVITY_SAMPLE } from "../data/practiceData";
import { readStorage, STORAGE_KEYS, writeStorage } from "../utils/storage";
import { Badge, Button, ProgressBar } from "../components/workspace/WorkspaceUI";

const DEFAULT_TODAY_TASKS = [
  { id: "t1", title: "Solve 2 Sliding Window medium problems", meta: "Practice · ~35 min", completed: true },
  { id: "t2", title: "Revise Lowest Common Ancestor recursion flow", meta: "Trees · ~20 min", completed: false },
  { id: "t3", title: "Review Graph BFS vs DFS template notes", meta: "Graphs · ~25 min", completed: false },
  { id: "t4", title: "Update resume project bullets with metrics", meta: "Resume · ~15 min", completed: false },
];

function ActivityTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="dash-chart-tooltip">
      <strong>{label}</strong>
      <span>{row.hours} hrs studied</span>
      <span>{row.problems} problems attempted</span>
    </div>
  );
}

export default function OverviewPage() {
  const { profile, preferences, practiceProgress, totalQuestions } = useWorkspace();

  const [todayTasks, setTodayTasks] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.studyFocus, null);
    if (Array.isArray(saved) && saved.length > 0 && saved[0].id) return saved;
    if (Array.isArray(saved) && saved.length > 0 && saved[0].text) {
      return saved.map((item, idx) => ({
        id: `migrated_${idx}`,
        title: item.text,
        meta: "Study Plan task",
        completed: Boolean(item.completed),
      }));
    }
    return DEFAULT_TODAY_TASKS;
  });

  const [masteryFilter, setMasteryFilter] = useState("all");

  const toggleTask = (id) => {
    setTodayTasks((prev) => {
      const next = prev.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      );
      writeStorage(STORAGE_KEYS.studyFocus, next);
      return next;
    });
  };

  const completedTasks = todayTasks.filter((t) => t.completed).length;
  const weeklyHours = useMemo(
    () => WEEKLY_ACTIVITY_SAMPLE.reduce((sum, d) => sum + d.hours, 0).toFixed(1),
    []
  );

  const patternStats = useMemo(() => {
    return DSA_PATTERNS.map((p) => {
      const total = p.questions.length;
      const solved = p.questions.filter((q) => practiceProgress.solvedIds.includes(q.id)).length;
      const pct = total ? Math.round((solved / total) * 100) : 0;
      const state = pct >= 67 ? "strong" : pct > 0 ? "progress" : "gap";
      return { id: p.id, name: p.name, solved, total, pct, state };
    });
  }, [practiceProgress.solvedIds]);

  const filteredMastery = useMemo(() => {
    if (masteryFilter === "strong") return patternStats.filter((p) => p.state === "strong");
    if (masteryFilter === "focus") return patternStats.filter((p) => p.state !== "strong");
    return patternStats.slice(0, 7);
  }, [patternStats, masteryFilter]);

  const weakestPatterns = useMemo(
    () => [...patternStats].sort((a, b) => a.pct - b.pct).slice(0, 2),
    [patternStats]
  );

  const nextTask = todayTasks.find((t) => !t.completed);
  const firstName = profile.name.split(" ")[0] || "Student";

  return (
    <div className="lm-page">
      {/* Header */}
      <div className="lm-page-head">
        <div>
          <h1 className="lm-page-title">Good to see you, {firstName}</h1>
          <p className="lm-page-subtitle">
            Track your progress, focus on today&apos;s priorities, and close weak DSA patterns.
          </p>
        </div>
        <div className="dash-head-actions">
          <span className="lm-sample-note">Sample analytics for preview</span>
          <Link to="/main/studyplan" className="lm-btn lm-btn--primary">
            Continue plan <FiArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <section className="dash-kpis" aria-label="Key learning metrics">
        <div className="lm-card lm-card--compact dash-kpi">
          <div className="dash-kpi__top">
            <span>Weekly study time</span>
            <FiClock size={15} className="dash-kpi__icon" aria-hidden="true" />
          </div>
          <div className="dash-kpi__value">{weeklyHours}h</div>
          <div className="dash-kpi__meta">
            Goal: {Math.round((Number(preferences.dailyGoal) * 7) / 60)}h / week
          </div>
        </div>

        <div className="lm-card lm-card--compact dash-kpi">
          <div className="dash-kpi__top">
            <span>Questions solved</span>
            <FiCode size={15} className="dash-kpi__icon" aria-hidden="true" />
          </div>
          <div className="dash-kpi__value">
            {practiceProgress.solvedIds.length}
            <span className="dash-kpi__denom"> / {totalQuestions}</span>
          </div>
          <div className="dash-kpi__meta">
            {practiceProgress.attemptedIds.length} attempted recently
          </div>
        </div>

        <div className="lm-card lm-card--compact dash-kpi">
          <div className="dash-kpi__top">
            <span>Learning streak</span>
            <FiZap size={15} className="dash-kpi__icon" aria-hidden="true" />
          </div>
          <div className="dash-kpi__value">{profile.streakDays} days</div>
          <div className="dash-kpi__meta">Consistent daily pace</div>
        </div>

        <div className="lm-card lm-card--compact dash-kpi">
          <div className="dash-kpi__top">
            <span>Today&apos;s tasks</span>
            <FiCheckSquare size={15} className="dash-kpi__icon" aria-hidden="true" />
          </div>
          <div className="dash-kpi__value">
            {completedTasks}
            <span className="dash-kpi__denom"> / {todayTasks.length}</span>
          </div>
          <div className="dash-kpi__meta">
            {completedTasks === todayTasks.length ? "All complete" : `${todayTasks.length - completedTasks} remaining`}
          </div>
        </div>
      </section>

      {/* Row 2: Weekly Activity + AI Daily Briefing */}
      <section className="dash-grid-main">
        <div className="lm-card dash-chart-card">
          <div className="lm-section-head">
            <div>
              <h2 className="lm-section-title">Weekly activity</h2>
              <span className="lm-section-meta">Study hours logged over the past 7 days</span>
            </div>
            <Badge tone="neutral">{weeklyHours}h total</Badge>
          </div>
          <div className="dash-chart-wrap">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={WEEKLY_ACTIVITY_SAMPLE} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--lm-border-subtle)" />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--lm-text-muted)", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--lm-text-muted)", fontSize: 11 }}
                  unit="h"
                />
                <Tooltip content={<ActivityTooltip />} cursor={{ fill: "var(--lm-bg-subtle)" }} />
                <Bar dataKey="hours" fill="var(--lm-accent)" radius={[5, 5, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <aside className="lm-card dash-briefing">
          <div className="dash-briefing__head">
            <Badge tone="accent">
              <FiCompass size={11} /> AI Daily Briefing
            </Badge>
            <span className="lm-section-meta">Updated today</span>
          </div>
          <p className="dash-briefing__summary">
            Your fundamentals in <strong>Arrays &amp; Prefix Sum</strong> and{" "}
            <strong>Two Pointers</strong> are solid. Based on current pattern coverage,{" "}
            <strong>{weakestPatterns[0]?.name}</strong> and{" "}
            <strong>{weakestPatterns[1]?.name}</strong> offer the highest impact next.
          </p>

          <div className="dash-briefing__rec">
            <span className="dash-briefing__label">Recommended next action</span>
            <p className="dash-briefing__action-title">
              {nextTask ? nextTask.title : "Start a medium pattern problem in Graphs or DP"}
            </p>
            <div className="dash-briefing__btns">
              <Link to="/main/questionbank" className="lm-btn lm-btn--primary lm-btn--sm">
                Start practice <FiArrowRight size={13} />
              </Link>
              <Link
                to="/main/aicoach"
                state={{ prompt: `Explain ${weakestPatterns[0]?.name || "Sliding Window"} recognition cues and walk me through one example.` }}
                className="lm-btn lm-btn--secondary lm-btn--sm"
              >
                Ask Loomis AI
              </Link>
            </div>
          </div>

          {preferences.dashboardTips && (
            <p className="dash-briefing__tip">
              <FiAlertCircle size={13} aria-hidden="true" />
              Focus on pattern recognition cues before coding — spend 5 minutes outlining invariants first.
            </p>
          )}
        </aside>
      </section>

      {/* Row 3: Today's Study Tasks + Continue Learning */}
      <section className="dash-grid-split">
        <div className="lm-card">
          <div className="lm-section-head">
            <div>
              <h2 className="lm-section-title">Today&apos;s study tasks</h2>
              <span className="lm-section-meta">
                {completedTasks} of {todayTasks.length} completed
              </span>
            </div>
            <Link to="/main/studyplan" className="lm-btn lm-btn--ghost lm-btn--sm">
              Open plan
            </Link>
          </div>
          <div className="dash-task-list">
            {todayTasks.map((task) => (
              <label
                key={task.id}
                className={`dash-task-item ${task.completed ? "is-done" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                  className="dash-task-item__input"
                />
                <span className="dash-task-item__box" aria-hidden="true">
                  {task.completed && <FiCheck size={11} />}
                </span>
                <span className="dash-task-item__body">
                  <span className="dash-task-item__title">{task.title}</span>
                  <span className="dash-task-item__meta">{task.meta}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="lm-card">
          <div className="lm-section-head">
            <div>
              <h2 className="lm-section-title">Continue learning</h2>
              <span className="lm-section-meta">Pick up where you left off</span>
            </div>
          </div>

          <div className="dash-continue-list">
            <Link to="/main/questionbank" className="dash-continue-item">
              <div className="dash-continue-item__top">
                <span className="dash-continue-item__kicker">DSA Pattern</span>
                <Badge tone="warning">In Progress</Badge>
              </div>
              <strong>Sliding Window</strong>
              <p>Dynamic contiguous windows for substring and subarray constraints.</p>
              <ProgressBar value={33} tone="warning" size="sm" label="Sliding Window progress" />
            </Link>

            <Link to="/main/resumeanalysis" className="dash-continue-item">
              <div className="dash-continue-item__top">
                <span className="dash-continue-item__kicker">Career Readiness</span>
                <Badge tone="accent">Resume Tool</Badge>
              </div>
              <strong>Compare resume against a target JD</strong>
              <p>Identify demonstrated vs. unverified skills and build a focused prep roadmap.</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Row 4: Pattern Mastery + Recent Activity */}
      <section className="dash-grid-main">
        <div className="lm-card">
          <div className="lm-section-head dash-mastery-head">
            <div>
              <h2 className="lm-section-title">Subject &amp; pattern mastery</h2>
              <span className="lm-section-meta">Derived from your current practice progress</span>
            </div>
            <div className="dash-filter-pills" role="group" aria-label="Filter patterns">
              {[
                { id: "all", label: "Overview" },
                { id: "focus", label: "Needs focus" },
                { id: "strong", label: "Strong" },
              ].map((pill) => (
                <Button
                  key={pill.id}
                  size="sm"
                  variant={masteryFilter === pill.id ? "primary" : "ghost"}
                  onClick={() => setMasteryFilter(pill.id)}
                >
                  {pill.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="dash-mastery-list">
            {filteredMastery.map((item) => (
              <div key={item.id} className="dash-mastery-row">
                <div className="dash-mastery-row__label">
                  <span>{item.name}</span>
                  <span className="dash-mastery-row__count">
                    {item.solved}/{item.total} solved
                  </span>
                </div>
                <div className="dash-mastery-row__bar">
                  <ProgressBar
                    value={item.pct}
                    tone={item.state === "strong" ? "success" : item.state === "progress" ? "accent" : "warning"}
                    size="sm"
                    label={`${item.name} mastery`}
                  />
                </div>
                <span className="dash-mastery-row__pct">{item.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lm-card">
          <div className="lm-section-head">
            <div>
              <h2 className="lm-section-title">Recent activity</h2>
              <span className="lm-section-meta">Latest practice submissions</span>
            </div>
            <FiActivity size={14} className="dash-kpi__icon" aria-hidden="true" />
          </div>
          <div className="dash-activity-list">
            {practiceProgress.submissions.slice(0, 5).map((sub) => (
              <div key={sub.id} className="dash-activity-item">
                <div className="dash-activity-item__main">
                  <span className="dash-activity-item__title">{sub.questionTitle}</span>
                  <span className="dash-activity-item__meta">
                    {sub.language} · {sub.timestamp}
                  </span>
                </div>
                <Badge tone={sub.status === "Accepted" ? "success" : "neutral"}>
                  {sub.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
