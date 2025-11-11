import type { ProgramSummary } from "./admin";
import type { StreamMode } from "./common";

export interface PublicScheduleItem {
	slotId: number;
	programTitle: string;
	locutor: string;
	startTime: string;
	endTime: string;
	streamMode: StreamMode;
}

export interface LiveMessage {
	id: number;
	nickname: string;
	message: string;
	sessionId: number | null;
	userEmail?: string | null;
	createdAt: string;
}

export interface PublicOverview {
	currentProgram: ProgramSummary | null;
	currentSlot: PublicScheduleItem | null;
	programs: ProgramSummary[];
	upcomingSlots: PublicScheduleItem[];
	messages: LiveMessage[];
}

export type LiveMessageEventType = "ADDED" | "REMOVED";

export interface LiveMessageEvent {
	type: LiveMessageEventType;
	message?: LiveMessage | null;
	messageId: number;
}

export interface PublicLocutorProfile {
	id: number;
	displayName: string;
	bio: string | null;
	avatarUrl: string | null;
	websiteUrl: string | null;
	instagramHandle: string | null;
	twitterHandle: string | null;
	youtubeChannel: string | null;
}

export interface PublicProgramDetail {
	id: number;
	title: string;
	description: string | null;
	coverImageUrl: string | null;
	status: string;
	defaultStreamMode: StreamMode;
	locutor: PublicLocutorProfile | null;
	currentSlot: PublicScheduleItem | null;
	upcomingSlots: PublicScheduleItem[];
	recentMessages: LiveMessage[];
}

export interface PublicLocutorDetail {
	profile: PublicLocutorProfile | null;
	programs: ProgramSummary[];
	upcomingSlots: PublicScheduleItem[];
}

export interface LocutorApplicationPayload {
	applicantName: string;
	email: string;
	phone?: string;
	projectName: string;
	description?: string;
	audience?: string;
	demoUrl?: string;
	socialLinks?: string;
	experience?: string;
}

