import { apiClient } from "../../../services/api";

export const aiCoachApi = {
  isConfigured: apiClient.isConfigured,
  listConversations: () => apiClient.get("/ai-coach/conversations"),
  sendMessage: (conversationId, payload) =>
    apiClient.post(`/ai-coach/conversations/${conversationId}/messages`, payload),
};
