import Home from "./pages/Home";
import MainLayout from "./pages/MainLayout";
import OverviewPage from "./pages/OverviewPage";
import AICoachPage from "./pages/AICoachPage";
import StudyPlanPage from "./pages/StudyPlanPage";
import ResumeAnalysisPage from "./pages/ResumeAnalysisPage";
import QuestionBankPage from "./pages/QuestionBankPage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/main/*" element={<MainLayout />}>
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<OverviewPage />} />
          <Route path="aicoach" element={<AICoachPage />} />
          <Route path="studyplan" element={<StudyPlanPage />} />
          <Route path="resumeanalysis" element={<ResumeAnalysisPage />} />
          <Route path="questionbank" element={<QuestionBankPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}