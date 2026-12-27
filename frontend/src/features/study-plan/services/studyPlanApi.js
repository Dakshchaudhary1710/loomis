import { apiClient } from "../../../services/api";

export const studyPlanApi = {
  isConfigured: apiClient.isConfigured,
  getRoadmap: () => apiClient.get("/study-plan/roadmap"),
  generatePlan: (payload) => apiClient.post("/study-plan/generate", payload),
};
