import React from "react";
import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || "An unexpected error occurred in the workspace.",
    };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error("Workspace ErrorBoundary caught:", error, info);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, message: "" });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="lm-app lm-error-fallback" role="alert">
          <div className="lm-empty__icon">
            <FiAlertTriangle />
          </div>
          <h2>Something went wrong</h2>
          <p>{this.state.message}</p>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="lm-btn lm-btn--primary" onClick={this.handleReset}>
              <FiRefreshCw /> Try again
            </button>
            <button
              type="button"
              className="lm-btn lm-btn--secondary"
              onClick={() => window.location.reload()}
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
