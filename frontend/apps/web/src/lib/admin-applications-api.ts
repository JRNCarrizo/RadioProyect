import { apiClient } from "@/lib/api-client";
import type { LocutorApplicationSummary, LocutorApplicationStatus } from "@/types/admin";

export async function fetchLocutorApplications(status?: LocutorApplicationStatus) {
	const response = await apiClient.get<LocutorApplicationSummary[]>("/api/admin/locutor-applications", {
		params: status ? { status } : undefined,
	});
	return response.data;
}

export async function decideLocutorApplication(
	id: number,
	payload: { status: LocutorApplicationStatus; adminNotes?: string },
) {
	const response = await apiClient.patch<LocutorApplicationSummary>(
		`/api/admin/locutor-applications/${id}/decide`,
		payload,
	);
	return response.data;
}

