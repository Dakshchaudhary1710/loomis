import "./ProfilePage.css";
import { Link } from "react-router-dom";
import { FiCalendar, FiCode, FiEdit2, FiMail, FiMapPin, FiZap, FiActivity } from "react-icons/fi";
import { useWorkspace } from "../context/WorkspaceContext";
import { Badge } from "../components/workspace/WorkspaceUI";

export default function ProfilePage() {
  const { profile, initials, preferences, practiceProgress, totalQuestions } = useWorkspace();

  return (
    <div className="lm-page">
      <div className="lm-page-head">
        <div>
          <h1 className="lm-page-title">Profile</h1>
          <p className="lm-page-subtitle">
            Unified student profile synced with your Settings and Practice progress.
          </p>
        </div>
        <Link to="/main/settings" className="lm-btn lm-btn--secondary">
          <FiEdit2 size={14} /> Edit in Settings
        </Link>
      </div>

      <section className="lm-card pf-hero">
        {profile.avatar ? (
          <img src={profile.avatar} alt={profile.name} className="pf-avatar pf-avatar--img" />
        ) : (
          <span className="pf-avatar" aria-hidden="true">{initials}</span>
        )}
        <div className="pf-hero__body">
          <h2>{profile.name}</h2>
          <p className="pf-hero__role">{profile.role}</p>
          <div className="pf-hero__meta">
            <span><FiMail size={13} aria-hidden="true" /> {profile.email}</span>
            {profile.college && (
              <span><FiMapPin size={13} aria-hidden="true" /> {profile.college} · {profile.gradYear}</span>
            )}
            <span><FiCalendar size={13} aria-hidden="true" /> Joined {profile.joined}</span>
          </div>
          {profile.bio && <p className="pf-hero__bio">{profile.bio}</p>}
        </div>
      </section>

      <section className="pf-stats">
        <div className="lm-card lm-card--compact dash-kpi">
          <div className="dash-kpi__top">
            <span>Learning streak</span>
            <FiZap size={14} className="dash-kpi__icon" aria-hidden="true" />
          </div>
          <div className="dash-kpi__value">{profile.streakDays} days</div>
        </div>
        <div className="lm-card lm-card--compact dash-kpi">
          <div className="dash-kpi__top">
            <span>Questions solved</span>
            <FiCode size={14} className="dash-kpi__icon" aria-hidden="true" />
          </div>
          <div className="dash-kpi__value">
            {practiceProgress.solvedIds.length}
            <span className="dash-kpi__denom"> / {totalQuestions}</span>
          </div>
        </div>
        <div className="lm-card lm-card--compact dash-kpi">
          <div className="dash-kpi__top">
            <span>Daily goal</span>
            <FiCalendar size={14} className="dash-kpi__icon" aria-hidden="true" />
          </div>
          <div className="dash-kpi__value">{Math.round(Number(preferences.dailyGoal) / 60)}h / day</div>
        </div>
      </section>

      <div className="pf-grid">
        <section className="lm-card">
          <h2 className="lm-section-title" style={{ marginBottom: 12 }}>Focus areas</h2>
          <div className="res-chips">
            {preferences.focusTopics.map((topic) => (
              <Badge key={topic} tone="accent">{topic}</Badge>
            ))}
          </div>
        </section>

        <section className="lm-card">
          <div className="lm-section-head">
            <h2 className="lm-section-title">Recent practice activity</h2>
            <FiActivity size={14} className="dash-kpi__icon" aria-hidden="true" />
          </div>
          <div className="dash-activity-list">
            {practiceProgress.submissions.slice(0, 5).map((sub) => (
              <div key={sub.id} className="dash-activity-item">
                <div className="dash-activity-item__main">
                  <span className="dash-activity-item__title">{sub.questionTitle}</span>
                  <span className="dash-activity-item__meta">{sub.language} · {sub.timestamp}</span>
                </div>
                <Badge tone={sub.status === "Accepted" ? "success" : "neutral"}>{sub.status}</Badge>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
