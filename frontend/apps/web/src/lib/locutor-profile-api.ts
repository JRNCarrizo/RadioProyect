import { apiClient } from "@/lib/api-client";
import type { LocutorProfile } from "@/types/locutor";

export async function fetchLocutorProfile() {
	const response = await apiClient.get<LocutorProfile>("/api/locutor/profile");
	return response.data;
}

export async function updateLocutorProfile(payload: {
	displayName: string;
	bio?: string | null;
	avatarUrl?: string | null;
	phone?: string | null;
	websiteUrl?: string | null;
	instagramHandle?: string | null;
	twitterHandle?: string | null;
	youtubeChannel?: string | null;
}) {
	const response = await apiClient.put<LocutorProfile>("/api/locutor/profile", payload);
	return response.data;
}

