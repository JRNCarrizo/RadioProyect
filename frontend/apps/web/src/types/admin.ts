import type { StreamMode } from "./common";

export interface UserSummary {
	id: number;
	email: string;
	displayName: string;
	phone: string | null;
	roles: string[];
	status: string;
	createdAt: string;
}

export interface ProgramSummary {
	id: number;
	title: string;
	description: string | null;
	ownerName: string;
	status: string;
	defaultStreamMode: StreamMode;
	createdAt: string;
}

export interface ScheduleSlotSummary {
	id: number;
	programId: number;
	programTitle: string;
	startTime: string;
	endTime: string;
	status: string;
	streamMode: StreamMode;
}

export type LocutorApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface LocutorApplicationSummary {
	id: number;
	applicantName: string;
	email: string;
	phone?: string | null;
	projectName: string;
	description?: string | null;
	audience?: string | null;
	demoUrl?: string | null;
	socialLinks?: string | null;
	experience?: string | null;
	status: LocutorApplicationStatus;
	adminNotes?: string | null;
	processedByUserId?: number | null;
	processedAt?: string | null;
	createdUserId?: number | null;
	createdProgramId?: number | null;
	createdAt: string;
}

