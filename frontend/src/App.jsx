
import Home from "./pages/Home";
import MainLayout from "./pages/MainLayout";
import ErrorBoundary from "./components/workspace/ErrorBoundary";
import { WorkspaceProvider } from "./context/WorkspaceContext";

import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";

// Lazy-loaded workspace pages
const OverviewPage = lazy(() => import("./pages/OverviewPage"));
const AICoachPage = lazy(() => import("./pages/AICoachPage"));
const StudyPlanPage = lazy(() => import("./pages/StudyPlanPage"));
const ResumeAnalysisPage = lazy(() => import("./pages/ResumeAnalysisPage"));
const QuestionBankPage = lazy(() => import("./pages/QuestionBankPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));

// 404 Page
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
        {/* Public Landing Page */}
        <Route path="/" element={<Home />} />

        {/* Authenticated Workspace */}
        <Route
          path="/main/*"
          element={
            <ErrorBoundary>
              <WorkspaceProvider>
                <Suspense
                  fallback={
                    <div className="lm-app lm-error-fallback">
                      <p>Loading Loomis...</p>
                    </div>
                  }
                >
                  <MainLayout />
                </Suspense>
              </WorkspaceProvider>
            </ErrorBoundary>
          }
        >
          <Route
            index
            element={<Navigate to="overview" replace />}
          />

          <Route path="overview" element={<OverviewPage />} />
          <Route path="aicoach" element={<AICoachPage />} />
          <Route path="studyplan" element={<StudyPlanPage />} />
          <Route path="resumeanalysis" element={<ResumeAnalysisPage />} />
          <Route path="questionbank" element={<QuestionBankPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
