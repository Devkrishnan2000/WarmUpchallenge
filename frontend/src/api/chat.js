import apiClient from "./client";

export async function sendChatMessage(message) {
  const response = await apiClient.post("/api/chat", { message });
  return response.data;
}
