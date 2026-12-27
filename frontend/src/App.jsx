import Home from "./pages/Home";
import MainLayout from "./pages/MainLayout";
import OverviewPage from "./pages/OverviewPage";
import AICoachPage from "./pages/AICoachPage";
import StudyPlanPage from "./pages/StudyPlanPage";
import ResumeAnalysisPage from "./pages/ResumeAnalysisPage";
import QuestionBankPage from "./pages/QuestionBankPage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";
import ErrorBoundary from "./components/workspace/ErrorBoundary";
import { WorkspaceProvider } from "./context/WorkspaceContext";

import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="lm-app lm-error-fallback">
      <h2>Page not found</h2>
      <p>The page you requested does not exist in Loomis.</p>
      <div style={{ display: "flex", gap: 8 }}>
        <Link to="/main/overview" className="lm-btn lm-btn--primary">
          Open Workspace
        </Link>
        <Link to="/" className="lm-btn lm-btn--secondary">
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/main/*"
          element={
            <ErrorBoundary>
              <WorkspaceProvider>
                <MainLayout />
              </WorkspaceProvider>
            </ErrorBoundary>
          }
        >
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<OverviewPage />} />
          <Route path="aicoach" element={<AICoachPage />} />
          <Route path="studyplan" element={<StudyPlanPage />} />
          <Route path="resumeanalysis" element={<ResumeAnalysisPage />} />
          <Route path="questionbank" element={<QuestionBankPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
