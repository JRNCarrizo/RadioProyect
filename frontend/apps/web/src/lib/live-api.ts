import { apiClient } from "@/lib/api-client";
import type { LiveMessage } from "@/types/public";

export async function fetchLiveMessages(params?: { since?: string }) {
	const response = await apiClient.get<LiveMessage[]>("/api/public/live/messages", {
		params,
	});
	return response.data;
}

export async function postLiveMessage(input: { nickname?: string; message: string; sessionId?: number }) {
	const response = await apiClient.post<LiveMessage>("/api/public/live/messages", input);
	return response.data;
}

