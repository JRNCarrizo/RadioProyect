import { apiClient } from "@/lib/api-client";
import type { PublicProgramDetail, PublicLocutorDetail, LocutorApplicationPayload } from "@/types/public";

export async function fetchPublicProgram(programId: number | string) {
	const response = await apiClient.get<PublicProgramDetail>(`/api/public/programs/${programId}`);
	return response.data;
}

export async function fetchPublicLocutor(locutorId: number | string) {
	const response = await apiClient.get<PublicLocutorDetail>(`/api/public/locutors/${locutorId}`);
	return response.data;
}

export async function submitLocutorApplication(payload: LocutorApplicationPayload) {
	const response = await apiClient.post("/api/public/locutor-applications", payload);
	return response.data;
}

