/**
 * Safe localStorage helpers with quota and parse error protection.
 */

export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function readStorageString(key, fallback = "") {
  try {
    const raw = window.localStorage.getItem(key);
    return raw !== null ? raw : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    const serialized = typeof value === "string" ? value : JSON.stringify(value);
    window.localStorage.setItem(key, serialized);
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore restricted storage environments
  }
}

export const STORAGE_KEYS = {
  theme: "loomis_theme",
  profile: "loomis_v2_profile",
  preferences: "loomis_v2_preferences",
  notifications: "loomis_notification_prefs",
  privacy: "loomis_v2_privacy",
  practiceProgress: "loomis_v2_practice_progress",
  studyRoadmap: "loomis_study_roadmap",
  studyFocus: "loomis_study_focus",
  studyMeta: "loomis_v2_study_meta",
  aiConversations: "loomis_ai_conversations",
  aiActiveId: "loomis_ai_active_id",
  resumeState: "loomis_v2_resume_state",
  sidebarCollapsed: "loomis_v2_sidebar_collapsed",
  compactSidebar: "loomis_compact_sidebar",
  reduceMotion: "loomis_reduce_motion",
  dashboardTips: "loomis_dashboard_tips",
};
