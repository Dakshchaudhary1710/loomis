import { apiClient } from "../../../services/api";

export const questionBankApi = {
  isConfigured: apiClient.isConfigured,
  listPatterns: () => apiClient.get("/practice/patterns"),
  listQuestions: (params = "") => apiClient.get(`/practice/questions${params}`),
  submitSolution: (questionId, payload) =>
    apiClient.post(`/practice/questions/${questionId}/submissions`, payload),
};
