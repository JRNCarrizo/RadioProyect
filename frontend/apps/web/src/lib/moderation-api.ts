import { apiClient } from "@/lib/api-client";
import type { ModerationMessage } from "@/types/live";

export async function fetchModerationMessages() {
	const response = await apiClient.get<ModerationMessage[]>("/api/live/moderation/messages");
	return response.data;
}

export async function hideModerationMessage(id: number) {
	await apiClient.patch(`/api/live/moderation/messages/${id}/hide`);
}

