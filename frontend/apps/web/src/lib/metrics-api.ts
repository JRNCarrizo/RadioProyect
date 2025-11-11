import { apiClient } from "@/lib/api-client";
import type { LiveMetrics } from "@/types/live";

export async function fetchLiveMetrics() {
	const response = await apiClient.get<LiveMetrics>("/api/live/metrics");
	return response.data;
}

