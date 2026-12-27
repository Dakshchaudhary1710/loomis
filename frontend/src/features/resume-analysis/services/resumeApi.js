import { apiClient } from "../../../services/api";

export const resumeApi = {
  isConfigured: apiClient.isConfigured,
  analyze: (payload) => apiClient.post("/resume/analyze", payload),
};
