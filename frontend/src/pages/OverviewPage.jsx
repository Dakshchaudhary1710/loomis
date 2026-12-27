import "./OverviewPage.css";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiCalendar,
  FiCheck,
  FiClock,
  FiCode,
  FiCompass,
  FiZap,
  FiCheckSquare,
  FiActivity,
  FiAlertCircle,
  FiTarget,
} from "react-icons/fi";
import { useWorkspace } from "../context/WorkspaceContext";
import { WEEKLY_ACTIVITY_SAMPLE } from "../data/practiceData";
import { readStorage, STORAGE_KEYS, writeStorage } from "../utils/storage";
import { Badge, Button, ProgressBar } from "../components/workspace/WorkspaceUI";

const DEFAULT_TODAY_TASKS = [
  { id: "t1", title: "Solve 2 Sliding Window medium problems", meta: "Practice · ~35 min", due: "Due today", completed: true },
  { id: "t2", title: "Revise Lowest Common Ancestor recursion flow", meta: "Trees · ~20 min", due: "Due today", completed: false },
  { id: "t3", title: "Review DBMS indexing & normalization notes", meta: "DBMS · ~25 min", due: "Due today", completed: false },
  { id: "t4", title: "Update resume project bullets with metrics", meta: "Resume · ~15 min", due: "Due tomorrow", completed: false },
];

const CORE_CS_SUBJECTS = [
  { id: "programming", name: "Programming", pct: 78, evidence: "Assessed via JS/Python exercises" },
  { id: "oop", name: "OOP", pct: 64, evidence: "Design & class modeling checks" },
  { id: "dbms", name: "DBMS", pct: 48, evidence: "SQL queries & indexing recall" },
  { id: "os", name: "Operating Systems", pct: 42, evidence: "Processes, threads & memory" },
  { id: "cn", name: "Computer Networks", pct: 35, evidence: "HTTP, TCP/IP & DNS basics" },
];

function WeeklyActivityChart({ data }) {
  const [activeIndex, setActiveIndex] = useState(null);

  const maxHours = useMemo(() => {
    const peak = data.reduce((m, d) => Math.max(m, d.hours), 0);
    return Math.max(1, Math.ceil(peak));
  }, [data]);

  const ticks = useMemo(() => {
    const step = maxHours <= 4 ? 1 : Math.ceil(maxHours / 4);
    const out = [];
    for (let v = 0; v <= maxHours; v += step) out.push(v);
    if (out[out.length - 1] < maxHours) out.push(maxHours);
    return out;
  }, [maxHours]);

  const activeDay = activeIndex !== null ? data[activeIndex] : null;
  const totalHours = useMemo(() => data.reduce((s, d) => s + d.hours, 0), [data]);
  const totalProblems = useMemo(() => data.reduce((s, d) => s + d.problems, 0), [data]);

  const chartTop = 10;
  const chartBottom = 186;
  const chartHeight = chartBottom - chartTop;
  const chartLeft = 34;
  const chartRight = 548;
  const plotWidth = chartRight - chartLeft;
  const slotWidth = plotWidth / Math.max(1, data.length);
  const barWidth = Math.min(36, slotWidth * 0.56);

  return (
    <figure className="dash-activity-chart" aria-label="Weekly study activity bar chart">
      <figcaption className="dash-sr-only">
        Weekly study activity: {totalHours.toFixed(1)} hours studied and {totalProblems} problems attempted across {data.length} days.
      </figcaption>

      <div className="dash-chart-stage">
        <svg
          className="dash-chart-svg"
          viewBox="0 0 560 220"
          role="group"
          aria-label="Daily study hours bar chart"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Horizontal gridlines & Y-axis labels */}
          {ticks.map((tick) => {
            const y = chartBottom - (tick / maxHours) * chartHeight;
            return (
              <g key={tick} aria-hidden="true">
                {tick > 0 && (
                  <line
                    x1={chartLeft}
                    x2={chartRight}
                    y1={y}
                    y2={y}
                    stroke="var(--lm-border-subtle)"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                )}
                <text
                  x={chartLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="var(--lm-text-muted)"
                  fontSize="11"
                >
                  {tick}h
                </text>
              </g>
            );
          })}

          {/* Bars + day labels */}
          {data.map((row, idx) => {
            const slotX = chartLeft + idx * slotWidth;
            const barX = slotX + (slotWidth - barWidth) / 2;
            const rawH = (row.hours / maxHours) * chartHeight;
            const barH = Math.max(row.hours > 0 ? 4 : 0, rawH);
            const barY = chartBottom - barH;
            const r = Math.min(5, barH / 2, barWidth / 2);
            const isActive = activeIndex === idx;

            // Rounded top-only SVG path matching Recharts radius={[5, 5, 0, 0]}
            const barPath =
              barH > 0
                ? `M ${barX},${chartBottom} L ${barX},${barY + r} Q ${barX},${barY} ${barX + r},${barY} L ${barX + barWidth - r},${barY} Q ${barX + barWidth},${barY} ${barX + barWidth},${barY + r} L ${barX + barWidth},${chartBottom} Z`
                : "";

            return (
              <g
                key={row.day}
                className={`dash-bar-group ${isActive ? "is-active" : ""}`}
                tabIndex={0}
                role="button"
                aria-label={`${row.day}: ${row.hours} hours studied, ${row.problems} problems attempted`}
                aria-pressed={isActive}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)}
                onFocus={() => setActiveIndex(idx)}
                onBlur={() => setActiveIndex(null)}
                onClick={() => setActiveIndex((prev) => (prev === idx ? null : idx))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveIndex((prev) => (prev === idx ? null : idx));
                  } else if (e.key === "Escape") {
                    setActiveIndex(null);
                  }
                }}
              >
                <rect
                  className="dash-bar-cursor"
                  x={slotX + 2}
                  y={chartTop}
                  width={slotWidth - 4}
                  height={chartHeight}
                  rx="4"
                  fill={isActive ? "var(--lm-bg-subtle)" : "transparent"}
                />
                {barPath && (
                  <path
                    d={barPath}
                    fill={isActive ? "var(--lm-accent-hover)" : "var(--lm-accent)"}
                    className="dash-bar-fill"
                  />
                )}
                <text
                  x={slotX + slotWidth / 2}
                  y={chartBottom + 20}
                  textAnchor="middle"
                  fill={isActive ? "var(--lm-text)" : "var(--lm-text-muted)"}
                  fontSize="12"
                  fontWeight={isActive ? "500" : "400"}
                >
                  {row.day}
                </text>
              </g>
            );
          })}
        </svg>

        {activeDay && (
          <div
            className="dash-chart-tooltip dash-chart-tooltip--floating"
            role="status"
            aria-live="polite"
            style={{
              left: `${((chartLeft + (activeIndex + 0.5) * slotWidth) / 560) * 100}%`,
            }}
          >
            <strong>{activeDay.day}</strong>
            <span>{activeDay.hours} hrs studied</span>
            <span>{activeDay.problems} problems attempted</span>
          </div>
        )}
      </div>

      {/* Non-hover accessible summary row */}
      <div className="dash-chart-readout" aria-live="polite">
        {activeDay ? (
          <span>
            <strong>{activeDay.day}:</strong> {activeDay.hours} hrs studied · {activeDay.problems} problems attempted
          </span>
        ) : (
          <span>
            Total: <strong>{totalHours.toFixed(1)} hrs</strong> · <strong>{totalProblems} problems</strong> (hover, tap, or tab bars for daily details)
          </span>
        )}
      </div>

      {/* Complete data list for screen readers */}
      <ul className="dash-sr-only">
        {data.map((row) => (
          <li key={row.day}>
            {row.day}: {row.hours} hours studied, {row.problems} problems attempted
          </li>
        ))}
      </ul>
    </figure>
  );
}

export default function OverviewPage() {
  const { profile, preferences, practiceProgress, totalQuestions } = useWorkspace();

  const [todayTasks, setTodayTasks] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.studyFocus, null);
    if (Array.isArray(saved) && saved.length > 0 && saved[0].id) {
      return saved.map((item) => ({
        ...item,
        due: item.due || "Due today",
      }));
    }
    if (Array.isArray(saved) && saved.length > 0 && saved[0].text) {
      return saved.map((item, idx) => ({
        id: `migrated_${idx}`,
        title: item.text,
        meta: "Study Plan task",
        due: "Due today",
        completed: Boolean(item.completed),
      }));
    }
    return DEFAULT_TODAY_TASKS;
  });

  const [masteryFilter, setMasteryFilter] = useState("all");

  const studyMeta = useMemo(
    () =>
      readStorage(STORAGE_KEYS.studyMeta, {
        goalTitle: "SDE Internship Readiness",
        targetRole: "Full-Stack Engineer",
        deadline: "Apr 30, 2027",
      }),
    []
  );

  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      }),
    []
  );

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
    () => WEEKLY_ACTIVITY_SAMPLE.reduce((sum, d) => sum + d.hours, 0),
    []
  );
  const weeklyGoalHours = Math.round((Number(preferences.dailyGoal) * 7) / 60);
  const isOnTrack = weeklyHours >= weeklyGoalHours * 0.85;

  // Core CS + live DSA Patterns mastery
  const dsaPct = totalQuestions
    ? Math.round((practiceProgress.solvedIds.length / totalQuestions) * 100)
    : 0;

  const skillMastery = useMemo(() => {
    const all = [
      {
        id: "dsa-patterns",
        name: "DSA Patterns",
        pct: dsaPct,
        evidence: `${practiceProgress.solvedIds.length}/${totalQuestions} assessed problems solved`,
      },
      ...CORE_CS_SUBJECTS,
    ];
    return all.map((item) => ({
      ...item,
      state: item.pct >= 65 ? "strong" : item.pct >= 45 ? "progress" : "focus",
    }));
  }, [dsaPct, practiceProgress.solvedIds.length, totalQuestions]);

  const filteredMastery = useMemo(() => {
    if (masteryFilter === "strong") return skillMastery.filter((s) => s.state === "strong");
    if (masteryFilter === "focus") return skillMastery.filter((s) => s.state !== "strong");
    return skillMastery;
  }, [skillMastery, masteryFilter]);

  const weakestSubjects = useMemo(
    () => [...skillMastery].sort((a, b) => a.pct - b.pct).slice(0, 2),
    [skillMastery]
  );

  const nextTask = todayTasks.find((t) => !t.completed);
  const firstName = profile.name.split(" ")[0] || "Student";

  return (
    <div className="lm-page">
      {/* A. Welcome Section */}
      <div className="lm-page-head">
        <div>
          <h1 className="lm-page-title">Welcome back, {firstName}</h1>
          <p className="lm-page-subtitle">
            Your learning progress, performance and next steps.
          </p>
          <div className="dash-welcome-meta">
            <Badge tone="accent">
              <FiTarget size={11} aria-hidden="true" /> Goal: {studyMeta.goalTitle}
            </Badge>
            <span className="dash-welcome-date">
              <FiCalendar size={12} aria-hidden="true" /> {todayLabel}
            </span>
          </div>
        </div>
        <div className="dash-head-actions">
          <span className="lm-sample-note">Sample data for preview</span>
          <Link to="/main/studyplan" className="lm-btn lm-btn--primary">
            Open study plan <FiArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* B. Learning Overview KPI Strip */}
      <section className="dash-kpis" aria-label="Learning overview metrics">
        <div className="lm-card lm-card--compact dash-kpi">
          <div className="dash-kpi__top">
            <span>Study time this week</span>
            <FiClock size={15} className="dash-kpi__icon" aria-hidden="true" />
          </div>
          <div className="dash-kpi__value">{weeklyHours.toFixed(1)}h</div>
          <div className="dash-kpi__meta">Weekly target: {weeklyGoalHours}h</div>
        </div>

        <div className="lm-card lm-card--compact dash-kpi">
          <div className="dash-kpi__top">
            <span>DSA questions solved</span>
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
          <div className="dash-kpi__meta">Current active streak</div>
        </div>

        <div className="lm-card lm-card--compact dash-kpi">
          <div className="dash-kpi__top">
            <span>Completed tasks</span>
            <FiCheckSquare size={15} className="dash-kpi__icon" aria-hidden="true" />
          </div>
          <div className="dash-kpi__value">
            {completedTasks}
            <span className="dash-kpi__denom"> / {todayTasks.length}</span>
          </div>
          <div className="dash-kpi__meta">
            {completedTasks === todayTasks.length
              ? "Today's plan complete"
              : `${todayTasks.length - completedTasks} remaining today`}
          </div>
        </div>
      </section>

      {/* D. Weekly Activity + G. AI Daily Briefing */}
      <section className="dash-grid-main">
        <div className="lm-card dash-chart-card">
          <div className="lm-section-head">
            <div>
              <h2 className="lm-section-title">Weekly activity</h2>
              <span className="lm-section-meta">Study hours and practice history (past 7 days)</span>
            </div>
            <Badge tone="neutral">{weeklyHours.toFixed(1)}h logged</Badge>
          </div>
          <div className="dash-chart-wrap">
            <WeeklyActivityChart data={WEEKLY_ACTIVITY_SAMPLE} />
          </div>
        </div>

        <aside className="lm-card dash-briefing" aria-label="AI Daily Briefing">
          <div className="dash-briefing__head">
            <Badge tone="accent">
              <FiCompass size={11} aria-hidden="true" /> AI Daily Briefing
            </Badge>
            <Badge tone={isOnTrack ? "success" : "warning"}>
              {isOnTrack ? "On track" : "Slightly behind"}
            </Badge>
          </div>

          <p className="dash-briefing__summary">
            You have logged <strong>{weeklyHours.toFixed(1)}h</strong> this week toward your{" "}
            <strong>{weeklyGoalHours}h</strong> target. Recent progress is strongest in{" "}
            <strong>Programming</strong>, while <strong>{weakestSubjects[0]?.name}</strong> and{" "}
            <strong>{weakestSubjects[1]?.name}</strong> need focused review.
          </p>

          <div className="dash-briefing__rec">
            <span className="dash-briefing__label">Recommended next action</span>
            <p className="dash-briefing__action-title">
              {nextTask ? nextTask.title : "Start a timed practice session in your weakest pattern"}
            </p>
            <div className="dash-briefing__btns">
              <Link to="/main/questionbank" className="lm-btn lm-btn--primary lm-btn--sm">
                Start practice <FiArrowRight size={13} />
              </Link>
              <Link
                to="/main/aicoach"
                state={{
                  prompt: `Create a short study summary for ${weakestSubjects[0]?.name || "Operating Systems"} and suggest 3 practice questions.`,
                }}
                className="lm-btn lm-btn--secondary lm-btn--sm"
              >
                Ask Loomis AI
              </Link>
            </div>
          </div>

          {preferences.dashboardTips && (
            <p className="dash-briefing__tip">
              <FiAlertCircle size={13} aria-hidden="true" />
              Mastery scores reflect assessed problem-solving and recall evidence — not passive video or course completion.
            </p>
          )}
        </aside>
      </section>

      {/* F. Today's Focus + E. Continue Learning */}
      <section className="dash-grid-split">
        <div className="lm-card">
          <div className="lm-section-head">
            <div>
              <h2 className="lm-section-title">Today&apos;s focus</h2>
              <span className="lm-section-meta">
                {completedTasks} of {todayTasks.length} completed
              </span>
            </div>
            <Link to="/main/studyplan" className="lm-btn lm-btn--ghost lm-btn--sm">
              Manage tasks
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
                <span className="dash-task-item__due">{task.due}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="lm-card">
          <div className="lm-section-head">
            <div>
              <h2 className="lm-section-title">Continue learning</h2>
              <span className="lm-section-meta">Active roadmap and recent unfinished work</span>
            </div>
          </div>

          <div className="dash-continue-list">
            <Link to="/main/studyplan" className="dash-continue-item">
              <div className="dash-continue-item__top">
                <span className="dash-continue-item__kicker">Active Roadmap</span>
                <Badge tone="accent">{studyMeta.targetRole}</Badge>
              </div>
              <strong>{studyMeta.goalTitle}</strong>
              <p>Target date: {studyMeta.deadline}. Resume Week 2: Window, Search &amp; Linear Structures.</p>
              <ProgressBar value={50} size="sm" label="Active roadmap progress" />
            </Link>

            <Link to="/main/questionbank" className="dash-continue-item">
              <div className="dash-continue-item__top">
                <span className="dash-continue-item__kicker">DSA Pattern</span>
                <Badge tone="warning">In Progress</Badge>
              </div>
              <strong>Sliding Window</strong>
              <p>Continue dynamic contiguous window problems to strengthen pattern intuition.</p>
              <ProgressBar value={33} tone="warning" size="sm" label="Sliding Window progress" />
            </Link>
          </div>
        </div>
      </section>

      {/* C. Skill Mastery (6 Core CS & DSA Domains) + Recent Activity */}
      <section className="dash-grid-main">
        <div className="lm-card">
          <div className="lm-section-head dash-mastery-head">
            <div>
              <h2 className="lm-section-title">Skill mastery</h2>
              <span className="lm-section-meta">
                Based on assessed learning evidence — not course completion
              </span>
            </div>
            <div className="dash-filter-pills" role="group" aria-label="Filter skill mastery">
              {[
                { id: "all", label: "All (6)" },
                { id: "focus", label: "Needs work" },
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
                  <span className="dash-mastery-row__count">{item.evidence}</span>
                </div>
                <div className="dash-mastery-row__bar">
                  <ProgressBar
                    value={item.pct}
                    tone={
                      item.state === "strong"
                        ? "success"
                        : item.state === "progress"
                        ? "accent"
                        : "warning"
                    }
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
