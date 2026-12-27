import "./SidebarMain.css";
import { NavLink, Link } from "react-router-dom";
import {
  FiHome,
  FiCalendar,
  FiCode,
  FiCpu,
  FiFileText,
  FiSettings,
  FiSidebar,
  FiX,
} from "react-icons/fi";
import LoomisLogo from "../common/LoomisLogo";
import { useWorkspace } from "../../context/WorkspaceContext";

const NAV_ITEMS = [
  { to: "/main/overview", label: "Dashboard", icon: FiHome },
  { to: "/main/studyplan", label: "Study Plan", icon: FiCalendar },
  { to: "/main/questionbank", label: "Practice", icon: FiCode },
  { to: "/main/aicoach", label: "Loomis AI", icon: FiCpu },
  { to: "/main/resumeanalysis", label: "Resume", icon: FiFileText },
  { to: "/main/settings", label: "Settings", icon: FiSettings },
];

export default function SidebarMain({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const { profile, initials } = useWorkspace();

  return (
    <>
      {mobileOpen && (
        <div
          className="lm-sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`lm-sidebar ${collapsed ? "is-collapsed" : ""} ${
          mobileOpen ? "is-mobile-open" : ""
        }`.trim()}
        aria-label="Workspace navigation"
      >
        <div className="lm-sidebar__top">
          <Link to="/" className="lm-sidebar__brand" title="Back to Loomis Home">
            <LoomisLogo size={28} />
            {!collapsed && (
              <div className="lm-sidebar__brand-text">
                <span className="lm-sidebar__wordmark">Loomis</span>
                <span className="lm-sidebar__env">Workspace</span>
              </div>
            )}
          </Link>

          <button
            type="button"
            className="lm-icon-btn lm-sidebar__collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <FiSidebar size={15} />
          </button>

          <button
            type="button"
            className="lm-icon-btn lm-sidebar__mobile-close"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <FiX size={16} />
          </button>
        </div>

        <nav className="lm-sidebar__nav">
          {!collapsed && <div className="lm-sidebar__group-label">Learning</div>}
          {NAV_ITEMS.slice(0, 5).map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onCloseMobile}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `lm-nav-item ${isActive ? "is-active" : ""}`
              }
            >
              <Icon className="lm-nav-item__icon" aria-hidden="true" />
              {!collapsed && <span className="lm-nav-item__label">{label}</span>}
            </NavLink>
          ))}

          {!collapsed && <div className="lm-sidebar__group-label lm-sidebar__group-label--spaced">Account</div>}
          {NAV_ITEMS.slice(5).map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onCloseMobile}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `lm-nav-item ${isActive ? "is-active" : ""}`
              }
            >
              <Icon className="lm-nav-item__icon" aria-hidden="true" />
              {!collapsed && <span className="lm-nav-item__label">{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="lm-sidebar__footer">
          <Link
            to="/main/profile"
            onClick={onCloseMobile}
            className="lm-sidebar__account"
            title={collapsed ? profile.name : "View profile"}
          >
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={profile.name}
                className="lm-sidebar__avatar lm-sidebar__avatar--img"
              />
            ) : (
              <span className="lm-sidebar__avatar" aria-hidden="true">
                {initials}
              </span>
            )}
            {!collapsed && (
              <span className="lm-sidebar__account-info">
                <span className="lm-sidebar__account-name">{profile.name}</span>
                <span className="lm-sidebar__account-role">{profile.role}</span>
              </span>
            )}
          </Link>
        </div>
      </aside>
    </>
  );
}
