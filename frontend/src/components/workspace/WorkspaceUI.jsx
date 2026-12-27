import { useEffect, useId } from "react";
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from "react-icons/fi";

export function Button({
  variant = "secondary",
  size = "md",
  className = "",
  type = "button",
  children,
  ...props
}) {
  const sizeClass = size === "sm" ? "lm-btn--sm" : size === "lg" ? "lm-btn--lg" : "";
  return (
    <button
      type={type}
      className={`lm-btn lm-btn--${variant} ${sizeClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({ tone = "neutral", className = "", children }) {
  return <span className={`lm-badge lm-badge--${tone} ${className}`.trim()}>{children}</span>;
}

export function ProgressBar({ value = 0, tone = "accent", size = "md", label }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const fillTone = tone !== "accent" ? `lm-progress__fill--${tone}` : "";
  const sizeClass = size === "sm" ? "lm-progress--sm" : size === "lg" ? "lm-progress--lg" : "";
  return (
    <div
      className={`lm-progress ${sizeClass}`.trim()}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label || "Progress"}
    >
      <div className={`lm-progress__fill ${fillTone}`.trim()} style={{ width: `${clamped}%` }} />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="lm-empty">
      {Icon && (
        <div className="lm-empty__icon" aria-hidden="true">
          <Icon />
        </div>
      )}
      <h4 className="lm-empty__title">{title}</h4>
      {description && <p className="lm-empty__desc">{description}</p>}
      {action && <div style={{ marginTop: 8 }}>{action}</div>}
    </div>
  );
}

export function Skeleton({ width = "100%", height = 16, style }) {
  return <div className="lm-skeleton" style={{ width, height, ...style }} aria-hidden="true" />;
}

export function Tabs({ items, activeId, onChange, ariaLabel = "Tabs" }) {
  return (
    <div className="lm-tabs" role="tablist" aria-label={ariaLabel}>
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`lm-tab ${isActive ? "is-active" : ""}`}
            onClick={() => onChange(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.count !== undefined && <span className="lm-tab__count">{item.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function AccessibleModal({
  open,
  onClose,
  title,
  description,
  size = "md",
  footer,
  children,
}) {
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="lm-modal-overlay"
      onClick={onClose}
      role="presentation"
    >
      <div
        className={`lm-modal ${size === "lg" ? "lm-modal--lg" : ""}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="lm-modal__head">
          <div>
            <h2 id={titleId} className="lm-modal__title">
              {title}
            </h2>
            {description && (
              <p id={descId} className="lm-modal__desc">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            className="lm-icon-btn"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <FiX size={16} />
          </button>
        </div>
        <div className="lm-modal__body">{children}</div>
        {footer && <div className="lm-modal__foot">{footer}</div>}
      </div>
    </div>
  );
}

export function ToastStack({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="lm-toast-stack" aria-live="polite" role="status">
      {toasts.map((toast) => (
        <div key={toast.id} className={`lm-toast lm-toast--${toast.tone || "info"}`}>
          {toast.tone === "success" && <FiCheckCircle size={15} style={{ color: "var(--lm-success)", flexShrink: 0 }} />}
          {toast.tone === "error" && <FiAlertCircle size={15} style={{ color: "var(--lm-danger)", flexShrink: 0 }} />}
          {(!toast.tone || toast.tone === "info") && <FiInfo size={15} style={{ color: "var(--lm-accent)", flexShrink: 0 }} />}
          <span style={{ flex: 1 }}>{toast.message}</span>
          <button
            type="button"
            className="lm-icon-btn"
            style={{ width: 22, height: 22 }}
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
          >
            <FiX size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}
