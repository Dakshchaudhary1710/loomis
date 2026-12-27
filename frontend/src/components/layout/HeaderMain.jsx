import "./HeaderMain.css";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiBell,
  FiChevronDown,
  FiLogOut,
  FiMenu,
  FiMoon,
  FiSettings,
  FiSun,
  FiUser,
} from "react-icons/fi";
import { useTheme } from "../../context/ThemeContext";
import { useWorkspace } from "../../context/WorkspaceContext";

const ROUTE_META = {
  "/main/overview": { title: "Dashboard", section: "Workspace" },
  "/main/studyplan": { title: "Study Plan", section: "Learning" },
  "/main/questionbank": { title: "Practice", section: "DSA Patterns" },
  "/main/aicoach": { title: "Loomis AI", section: "Assistant" },
  "/main/resumeanalysis": { title: "Resume", section: "Career" },
  "/main/settings": { title: "Settings", section: "Account" },
  "/main/profile": { title: "Profile", section: "Account" },
};

const SAMPLE_NOTIFICATIONS = [
  {
    id: "n1",
    title: "Daily study task ready",
    desc: "Sliding Window practice (2 problems) is scheduled for today.",
    time: "15m ago",
    unread: true,
  },
  {
    id: "n2",
    title: "Revision reminder",
    desc: "Trees: Lowest Common Ancestor is due for spaced revision.",
    time: "2h ago",
    unread: true,
  },
  {
    id: "n3",
    title: "Weekly summary available",
    desc: "You maintained a consistent pace this week (sample activity).",
    time: "1d ago",
    unread: false,
  },
];

export default function HeaderMain({ onOpenMobileNav }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { profile, initials, pushToast } = useWorkspace();

  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(SAMPLE_NOTIFICATIONS);

  const menuRef = useRef(null);
  const notifRef = useRef(null);

  const meta = ROUTE_META[pathname] || { title: "Workspace", section: "Loomis" };
  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  const handleToggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleLogout = () => {
    setMenuOpen(false);
    pushToast("Returned to Loomis home (auth not connected yet).", "info");
    navigate("/");
  };

  return (
    <header className="lm-header">
      <div className="lm-header__left">
        <button
          type="button"
          className="lm-icon-btn lm-header__menu-btn"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
        >
          <FiMenu size={18} />
        </button>

        <nav className="lm-breadcrumb" aria-label="Breadcrumb">
          <span className="lm-breadcrumb__section">{meta.section}</span>
          <span className="lm-breadcrumb__sep" aria-hidden="true">/</span>
          <span className="lm-breadcrumb__current">{meta.title}</span>
        </nav>
      </div>

      <div className="lm-header__right">
        <button
          type="button"
          className="lm-icon-btn"
          onClick={handleToggleTheme}
          aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
          title={isDark ? "Light mode" : "Dark mode"}
        >
          {isDark ? <FiSun size={16} /> : <FiMoon size={16} />}
        </button>

        <div className="lm-header__popover-wrap" ref={notifRef}>
          <button
            type="button"
            className="lm-icon-btn lm-header__notif-btn"
            onClick={() => {
              setNotifOpen((v) => !v);
              setMenuOpen(false);
            }}
            aria-label={`Notifications${unreadCount ? ` (${unreadCount} unread)` : ""}`}
            aria-haspopup="true"
            aria-expanded={notifOpen}
          >
            <FiBell size={16} />
            {unreadCount > 0 && <span className="lm-notif-dot" aria-hidden="true" />}
          </button>

          {notifOpen && (
            <div className="lm-popover lm-notif-popover" role="region" aria-label="Notifications">
              <div className="lm-popover__head">
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="lm-btn lm-btn--ghost lm-btn--sm"
                    onClick={handleMarkAllRead}
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="lm-notif-list">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`lm-notif-item ${n.unread ? "is-unread" : ""}`}
                  >
                    <span className="lm-notif-item__dot" aria-hidden="true" />
                    <div>
                      <p className="lm-notif-item__title">{n.title}</p>
                      <p className="lm-notif-item__desc">{n.desc}</p>
                      <span className="lm-notif-item__time">{n.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lm-header__popover-wrap" ref={menuRef}>
          <button
            type="button"
            className="lm-account-btn"
            onClick={() => {
              setMenuOpen((v) => !v);
              setNotifOpen(false);
            }}
            aria-haspopup="true"
            aria-expanded={menuOpen}
            aria-label="Account menu"
          >
            {profile.avatar ? (
              <img src={profile.avatar} alt="" className="lm-account-btn__avatar lm-account-btn__avatar--img" />
            ) : (
              <span className="lm-account-btn__avatar" aria-hidden="true">
                {initials}
              </span>
            )}
            <span className="lm-account-btn__name">
              {profile.name.split(" ")[0]}
            </span>
            <FiChevronDown
              size={14}
              className={`lm-account-btn__chevron ${menuOpen ? "is-open" : ""}`}
              aria-hidden="true"
            />
          </button>

          {menuOpen && (
            <div className="lm-popover lm-account-menu" role="menu">
              <div className="lm-account-menu__meta">
                <strong>{profile.name}</strong>
                <span>{profile.email}</span>
              </div>
              <div className="lm-popover__divider" />
              <Link
                to="/main/profile"
                className="lm-menu-item"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
              >
                <FiUser size={14} aria-hidden="true" />
                View profile
              </Link>
              <Link
                to="/main/settings"
                className="lm-menu-item"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
              >
                <FiSettings size={14} aria-hidden="true" />
                Settings
              </Link>
              <div className="lm-popover__divider" />
              <button
                type="button"
                className="lm-menu-item lm-menu-item--danger"
                role="menuitem"
                onClick={handleLogout}
              >
                <FiLogOut size={14} aria-hidden="true" />
                Exit workspace
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
