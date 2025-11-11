import type { StreamMode } from "./common";

export interface LiveSessionSummary {
	id: number;
	slotId: number;
	status: "SCHEDULED" | "LIVE" | "ENDED" | "CANCELLED";
	streamMode: StreamMode;
	ingestUrl?: string | null;
	playbackUrl?: string | null;
	startedAt?: string | null;
	endedAt?: string | null;
	peakListeners?: number | null;
	peakViewers?: number | null;
}

export interface LocutorProfile {
	id: number;
	email: string;
	displayName: string;
	bio: string | null;
	avatarUrl: string | null;
	phone: string | null;
	websiteUrl: string | null;
	instagramHandle: string | null;
	twitterHandle: string | null;
	youtubeChannel: string | null;
}

