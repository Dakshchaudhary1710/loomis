import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { readStorage, STORAGE_KEYS, writeStorage } from "../utils/storage";
import { DEFAULT_PRACTICE_PROGRESS, DSA_PATTERNS } from "../data/practiceData";

const DEFAULT_PROFILE = {
  name: "Daksh Chaudhary",
  role: "B.Tech CSE Student",
  email: "daksh@example.com",
  username: "daksh_codes",
  college: "Manipal University Jaipur",
  gradYear: "2026",
  bio: "Building full-stack products and preparing for SDE internships.",
  avatar: "",
  joined: "Jan 2025",
  streakDays: 14,
};

const DEFAULT_PREFERENCES = {
  dailyGoal: "120",
  weeklyGoal: "15",
  difficulty: "intermediate",
  language: "javascript",
  focusTopics: ["DSA Patterns", "System Design", "Full-Stack Development"],
  compactSidebar: false,
  reduceMotion: false,
  dashboardTips: true,
};

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const [profile, setProfile] = useState(() => ({
    ...DEFAULT_PROFILE,
    ...readStorage(STORAGE_KEYS.profile, {}),
  }));

  const [preferences, setPreferences] = useState(() => ({
    ...DEFAULT_PREFERENCES,
    ...readStorage(STORAGE_KEYS.preferences, {}),
  }));

  const [practiceProgress, setPracticeProgress] = useState(() => ({
    ...DEFAULT_PRACTICE_PROGRESS,
    ...readStorage(STORAGE_KEYS.practiceProgress, {}),
  }));

  const [toasts, setToasts] = useState([]);
  const toastTimers = useRef(new Map());

  useEffect(() => {
    writeStorage(STORAGE_KEYS.profile, profile);
  }, [profile]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.preferences, preferences);
    document.documentElement.classList.toggle("reduce-motion", Boolean(preferences.reduceMotion));
    document.documentElement.classList.toggle("compact-sidebar", Boolean(preferences.compactSidebar));
  }, [preferences]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.practiceProgress, practiceProgress);
  }, [practiceProgress]);

  useEffect(() => {
    const timers = toastTimers.current;
    return () => {
      timers.forEach((id) => clearTimeout(id));
      timers.clear();
    };
  }, []);

  const dismissToast = useCallback((id) => {
    const timer = toastTimers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimers.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (message, tone = "success", duration = 2600) => {
      const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      const timer = setTimeout(() => {
        dismissToast(id);
      }, duration);
      toastTimers.current.set(id, timer);
    },
    [dismissToast]
  );

  const updateProfile = useCallback((patch) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const updatePreferences = useCallback((patch) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleBookmark = useCallback((questionId) => {
    setPracticeProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(questionId);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((id) => id !== questionId)
          : [...prev.bookmarkedIds, questionId],
      };
    });
  }, []);

  const recordSubmission = useCallback((question, language, status, runtime = "—") => {
    const entry = {
      id: `sub_${Date.now()}`,
      questionId: question.id,
      questionTitle: question.title,
      language,
      status,
      runtime,
      timestamp: "Just now",
    };

    setPracticeProgress((prev) => {
      const isAccepted = status === "Accepted";
      const solvedIds =
        isAccepted && !prev.solvedIds.includes(question.id)
          ? [...prev.solvedIds, question.id]
          : prev.solvedIds;
      const attemptedIds = prev.attemptedIds.includes(question.id)
        ? prev.attemptedIds
        : [...prev.attemptedIds, question.id];

      return {
        ...prev,
        solvedIds,
        attemptedIds,
        submissions: [entry, ...prev.submissions].slice(0, 30),
      };
    });
  }, []);

  const totalQuestions = useMemo(
    () => DSA_PATTERNS.reduce((sum, p) => sum + p.questions.length, 0),
    []
  );

  const initials = useMemo(() => {
    const parts = (profile.name || "Loomis User").trim().split(/\s+/).slice(0, 2);
    return parts.map((p) => p[0]?.toUpperCase() || "").join("") || "LU";
  }, [profile.name]);

  const value = useMemo(
    () => ({
      profile,
      initials,
      preferences,
      practiceProgress,
      totalQuestions,
      toasts,
      updateProfile,
      updatePreferences,
      toggleBookmark,
      recordSubmission,
      pushToast,
      dismissToast,
    }),
    [
      profile,
      initials,
      preferences,
      practiceProgress,
      totalQuestions,
      toasts,
      updateProfile,
      updatePreferences,
      toggleBookmark,
      recordSubmission,
      pushToast,
      dismissToast,
    ]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return ctx;
}
