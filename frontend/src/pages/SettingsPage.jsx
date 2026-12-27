import "./SettingsPage.css";
import { useRef, useState } from "react";
import {
  FiAlertTriangle,
  FiBell,
  FiBookOpen,
  FiCamera,
  FiCheck,
  FiMonitor,
  FiMoon,
  FiShield,
  FiSun,
  FiTrash2,
  FiUser,
} from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";
import { useWorkspace } from "../context/WorkspaceContext";
import { readStorage, removeStorage, STORAGE_KEYS, writeStorage } from "../utils/storage";
import { AccessibleModal, Button } from "../components/workspace/WorkspaceUI";

const SECTIONS = [
  { id: "profile", label: "Profile", icon: FiUser },
  { id: "learning", label: "Learning Preferences", icon: FiBookOpen },
  { id: "notifications", label: "Notifications", icon: FiBell },
  { id: "appearance", label: "Appearance", icon: FiSun },
  { id: "account", label: "Account & Data", icon: FiShield },
];

const FOCUS_OPTIONS = [
  "DSA Patterns",
  "System Design",
  "Full-Stack Development",
  "SQL & Databases",
  "CS Fundamentals",
  "AI / ML",
];

const DEFAULT_NOTIFICATIONS = {
  dailyReminder: true,
  revisionAlerts: true,
  streakAlerts: true,
  weeklySummary: true,
  practiceRecs: true,
  resumeReminders: false,
};

function SettingRow({ label, description, children }) {
  return (
    <div className="st-row">
      <div className="st-row__label">
        <p className="st-row__title">{label}</p>
        {description && <p className="st-row__desc">{description}</p>}
      </div>
      <div className="st-row__control">{children}</div>
    </div>
  );
}

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <label className="st-row st-toggle-row">
      <div className="st-row__label">
        <p className="st-row__title">{label}</p>
        {description && <p className="st-row__desc">{description}</p>}
      </div>
      <span className={`st-switch ${checked ? "is-on" : ""}`}>
        <input type="checkbox" checked={checked} onChange={onChange} className="st-switch__input" />
        <span className="st-switch__track">
          <span className="st-switch__thumb" />
        </span>
      </span>
    </label>
  );
}

/* ------------------------- 1. Profile Panel ------------------------- */

function ProfilePanel() {
  const { profile, initials, updateProfile, pushToast } = useWorkspace();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);
  const [avatarError, setAvatarError] = useState("");
  const fileRef = useRef(null);

  const startEdit = () => {
    setDraft(profile);
    setAvatarError("");
    setEditing(true);
  };

  // True Cancel: discards unsaved draft without touching localStorage/context
  const cancelEdit = () => {
    setDraft(profile);
    setAvatarError("");
    setEditing(false);
  };

  const saveEdit = (e) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      pushToast("Full name cannot be empty", "error");
      return;
    }
    updateProfile({ ...draft, name: draft.name.trim() });
    setEditing(false);
    pushToast("Profile updated", "success");
  };

  const handleAvatar = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setAvatarError("Use PNG, JPG, or WebP format.");
      return;
    }
    if (file.size > 512 * 1024) {
      setAvatarError("Please keep avatars under 512 KB for local browser storage.");
      return;
    }
    setAvatarError("");
    const reader = new FileReader();
    reader.onload = () => setDraft((prev) => ({ ...prev, avatar: String(reader.result || "") }));
    reader.readAsDataURL(file);
  };

  const current = editing ? draft : profile;

  return (
    <form className="st-panel" onSubmit={saveEdit}>
      <div className="st-panel__head">
        <div>
          <h2>Profile</h2>
          <p>Shown across your workspace header, sidebar, and profile page.</p>
        </div>
        {!editing && (
          <Button variant="secondary" size="sm" onClick={startEdit}>
            Edit profile
          </Button>
        )}
      </div>

      <div className="st-avatar-row">
        {current.avatar ? (
          <img src={current.avatar} alt={current.name} className="st-avatar st-avatar--img" />
        ) : (
          <span className="st-avatar" aria-hidden="true">{initials}</span>
        )}
        <div>
          {editing ? (
            <>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleAvatar}
                style={{ display: "none" }}
              />
              <Button size="sm" variant="secondary" onClick={() => fileRef.current?.click()}>
                <FiCamera size={13} /> Change photo
              </Button>
              {avatarError ? (
                <p className="st-error" role="alert">{avatarError}</p>
              ) : (
                <p className="st-row__desc">PNG, JPG, or WebP · max 512 KB</p>
              )}
            </>
          ) : (
            <>
              <p className="st-row__title">{profile.name}</p>
              <p className="st-row__desc">{profile.email}</p>
            </>
          )}
        </div>
      </div>

      <SettingRow label="Full name">
        <input
          type="text"
          className="lm-input"
          value={current.name}
          disabled={!editing}
          onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
        />
      </SettingRow>

      <SettingRow label="Email" description="Used for account identification.">
        <input
          type="email"
          className="lm-input"
          value={current.email}
          disabled={!editing}
          onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
        />
      </SettingRow>

      <SettingRow label="Role">
        <input
          type="text"
          className="lm-input"
          value={current.role}
          disabled={!editing}
          onChange={(e) => setDraft((p) => ({ ...p, role: e.target.value }))}
        />
      </SettingRow>

      <SettingRow label="College / University">
        <input
          type="text"
          className="lm-input"
          value={current.college}
          disabled={!editing}
          onChange={(e) => setDraft((p) => ({ ...p, college: e.target.value }))}
        />
      </SettingRow>

      <SettingRow label="Graduation year">
        <select
          className="lm-select"
          value={current.gradYear}
          disabled={!editing}
          onChange={(e) => setDraft((p) => ({ ...p, gradYear: e.target.value }))}
        >
          {["2025", "2026", "2027", "2028", "2029"].map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </SettingRow>

      <SettingRow label="Bio" description="Short summary visible on your profile page.">
        <textarea
          className="lm-textarea"
          rows={3}
          maxLength={180}
          value={current.bio}
          disabled={!editing}
          onChange={(e) => setDraft((p) => ({ ...p, bio: e.target.value }))}
        />
      </SettingRow>

      {editing && (
        <div className="st-panel__foot">
          <Button variant="secondary" onClick={cancelEdit}>Cancel</Button>
          <Button variant="primary" type="submit">
            <FiCheck size={14} /> Save changes
          </Button>
        </div>
      )}
    </form>
  );
}

/* ------------------------- 2. Learning Preferences ------------------------- */

function LearningPanel() {
  const { preferences, updatePreferences, pushToast } = useWorkspace();

  const toggleFocus = (topic) => {
    const exists = preferences.focusTopics.includes(topic);
    const next = exists
      ? preferences.focusTopics.filter((t) => t !== topic)
      : [...preferences.focusTopics, topic];
    updatePreferences({ focusTopics: next });
  };

  return (
    <div className="st-panel">
      <div className="st-panel__head">
        <div>
          <h2>Learning Preferences</h2>
          <p>Defaults used for your weekly goals, daily target, and practice recommendations.</p>
        </div>
      </div>

      <SettingRow label="Daily study hours" description="Used to compute your weekly study target on Dashboard.">
        <select
          className="lm-select"
          aria-label="Daily study hours"
          value={preferences.dailyGoal}
          onChange={(e) => updatePreferences({ dailyGoal: e.target.value })}
        >
          <option value="60">1 hour / day</option>
          <option value="120">2 hours / day</option>
          <option value="180">3 hours / day</option>
          <option value="240">4+ hours / day</option>
        </select>
      </SettingRow>

      <SettingRow label="Weekly learning goal" description="Target problems completed each week.">
        <select
          className="lm-select"
          aria-label="Weekly learning goal"
          value={preferences.weeklyGoal}
          onChange={(e) => updatePreferences({ weeklyGoal: e.target.value })}
        >
          {["5", "10", "15", "20", "25"].map((n) => (
            <option key={n} value={n}>{n} problems / week</option>
          ))}
        </select>
      </SettingRow>

      <SettingRow label="Preferred programming language">
        <select
          className="lm-select"
          aria-label="Preferred programming language"
          value={preferences.language}
          onChange={(e) => updatePreferences({ language: e.target.value })}
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="cpp">C++</option>
        </select>
      </SettingRow>

      <SettingRow label="Default difficulty">
        <select
          className="lm-select"
          aria-label="Default difficulty"
          value={preferences.difficulty}
          onChange={(e) => updatePreferences({ difficulty: e.target.value })}
        >
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </SettingRow>

      <SettingRow label="Focus areas" description="Select topics to prioritize in your workspace.">
        <div className="st-chips">
          {FOCUS_OPTIONS.map((topic) => {
            const active = preferences.focusTopics.includes(topic);
            return (
              <button
                key={topic}
                type="button"
                aria-pressed={active}
                className={`sp-focus-chip ${active ? "is-selected" : ""}`}
                onClick={() => toggleFocus(topic)}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </SettingRow>

      <div className="st-panel__foot">
        <Button
          variant="primary"
          onClick={() => pushToast("Learning preferences saved", "success")}
        >
          Save preferences
        </Button>
      </div>
    </div>
  );
}

/* ------------------------- 3. Notifications ------------------------- */

function NotificationsPanel() {
  const { pushToast } = useWorkspace();
  const [prefs, setPrefs] = useState(() => ({
    ...DEFAULT_NOTIFICATIONS,
    ...readStorage(STORAGE_KEYS.notifications, {}),
  }));

  const update = (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    writeStorage(STORAGE_KEYS.notifications, next);
  };

  return (
    <div className="st-panel">
      <div className="st-panel__head">
        <div>
          <h2>Notifications</h2>
          <p>Control reminders for study tasks, revision schedules, and weekly summaries.</p>
        </div>
      </div>

      <ToggleRow
        label="Daily study reminders"
        description="Get a reminder if you haven't completed today's tasks."
        checked={prefs.dailyReminder}
        onChange={() => update("dailyReminder")}
      />
      <ToggleRow
        label="Spaced revision alerts"
        description="Notify when previously solved patterns are due for review."
        checked={prefs.revisionAlerts}
        onChange={() => update("revisionAlerts")}
      />
      <ToggleRow
        label="Streak alerts"
        description="Warn before a multi-day learning streak resets."
        checked={prefs.streakAlerts}
        onChange={() => update("streakAlerts")}
      />
      <ToggleRow
        label="Weekly progress summary"
        description="Receive a digest of hours logged and patterns improved."
        checked={prefs.weeklySummary}
        onChange={() => update("weeklySummary")}
      />
      <ToggleRow
        label="Practice recommendations"
        description="Suggest targeted DSA problems based on weak patterns."
        checked={prefs.practiceRecs}
        onChange={() => update("practiceRecs")}
      />
      <ToggleRow
        label="Resume review reminders"
        description="Gentle prompt to keep project bullets and skills up to date."
        checked={prefs.resumeReminders}
        onChange={() => update("resumeReminders")}
      />

      <div className="st-panel__foot">
        <Button
          variant="primary"
          onClick={() => pushToast("Notification settings saved", "success")}
        >
          Save notifications
        </Button>
      </div>
    </div>
  );
}

/* ------------------------- 4. Appearance ------------------------- */

function AppearancePanel() {
  const { theme, setTheme } = useTheme();
  const { preferences, updatePreferences, pushToast } = useWorkspace();

  const options = [
    { id: "light", label: "Light", icon: FiSun },
    { id: "dark", label: "Dark", icon: FiMoon },
    { id: "system", label: "System", icon: FiMonitor },
  ];

  return (
    <div className="st-panel">
      <div className="st-panel__head">
        <div>
          <h2>Appearance</h2>
          <p>Customize theme, layout density, and motion preferences.</p>
        </div>
      </div>

      <div className="st-theme-grid" role="radiogroup" aria-label="Color theme">
        {options.map(({ id, label, icon: Icon }) => {
          const selected = theme === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`st-theme-card ${selected ? "is-selected" : ""}`}
              onClick={() => setTheme(id)}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <ToggleRow
        label="Compact sidebar"
        description="Collapse workspace navigation to icons by default."
        checked={Boolean(preferences.compactSidebar)}
        onChange={() => updatePreferences({ compactSidebar: !preferences.compactSidebar })}
      />
      <ToggleRow
        label="Reduce animations"
        description="Minimize transitions across the workspace interface."
        checked={Boolean(preferences.reduceMotion)}
        onChange={() => updatePreferences({ reduceMotion: !preferences.reduceMotion })}
      />
      <ToggleRow
        label="Show dashboard tips"
        description="Display brief learning tips inside the AI Daily Briefing."
        checked={Boolean(preferences.dashboardTips)}
        onChange={() => updatePreferences({ dashboardTips: !preferences.dashboardTips })}
      />

      <div className="st-panel__foot">
        <Button
          variant="primary"
          onClick={() => pushToast("Appearance updated", "success")}
        >
          Done
        </Button>
      </div>
    </div>
  );
}

/* ------------------------- 5. Account & Data ------------------------- */

function AccountPanel() {
  const { pushToast } = useWorkspace();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  const handleResetLocalData = () => {
    Object.values(STORAGE_KEYS).forEach((key) => {
      if (key !== STORAGE_KEYS.theme) removeStorage(key);
    });
    setConfirmOpen(false);
    setConfirmText("");
    pushToast("Local workspace data cleared. Reloading…", "info");
    setTimeout(() => window.location.reload(), 600);
  };

  return (
    <div className="st-panel">
      <div className="st-panel__head">
        <div>
          <h2>Account &amp; Data</h2>
          <p>Manage local browser storage and future account security options.</p>
        </div>
      </div>

      <div className="st-info-box">
        <strong>Backend authentication pending</strong>
        <p>
          Profile details, study plans, chat sessions, and practice progress are currently stored
          locally in your browser. Account password and active-session controls will become active
          once backend authentication is connected.
        </p>
      </div>

      <SettingRow
        label="Clear local workspace data"
        description="Resets saved study plans, AI chat sessions, profile edits, and practice submissions."
      >
        <Button variant="danger" size="sm" onClick={() => setConfirmOpen(true)}>
          <FiTrash2 size={13} /> Reset data
        </Button>
      </SettingRow>

      <AccessibleModal
        open={confirmOpen}
        onClose={() => {
          setConfirmOpen(false);
          setConfirmText("");
        }}
        title="Reset local workspace data?"
        description="This clears locally stored progress, chat history, and custom study plans."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setConfirmOpen(false);
                setConfirmText("");
              }}
            >
              Cancel
            </Button>
            <Button
              variant="danger-solid"
              disabled={confirmText.trim() !== "RESET"}
              onClick={handleResetLocalData}
            >
              Confirm reset
            </Button>
          </>
        }
      >
        <div className="sp-field">
          <div className="st-danger-note">
            <FiAlertTriangle size={14} aria-hidden="true" />
            <span>This cannot be undone in this browser.</span>
          </div>
          <label htmlFor="st-reset-confirm">
            Type <strong>RESET</strong> to confirm
          </label>
          <input
            id="st-reset-confirm"
            type="text"
            className="lm-input"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="RESET"
            autoComplete="off"
          />
        </div>
      </AccessibleModal>
    </div>
  );
}

/* ------------------------- Main Settings Page ------------------------- */

export default function SettingsPage() {
  const [active, setActive] = useState("profile");

  return (
    <div className="lm-page">
      <div className="lm-page-head">
        <div>
          <h1 className="lm-page-title">Settings</h1>
          <p className="lm-page-subtitle">
            Manage your profile, learning preferences, notifications, and workspace appearance.
          </p>
        </div>
      </div>

      <div className="st-layout">
        <nav className="st-nav" aria-label="Settings sections">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`st-nav__item ${active === id ? "is-active" : ""}`}
              aria-current={active === id ? "page" : undefined}
              onClick={() => setActive(id)}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="lm-card st-content">
          {active === "profile" && <ProfilePanel />}
          {active === "learning" && <LearningPanel />}
          {active === "notifications" && <NotificationsPanel />}
          {active === "appearance" && <AppearancePanel />}
          {active === "account" && <AccountPanel />}
        </div>
      </div>
    </div>
  );
}
