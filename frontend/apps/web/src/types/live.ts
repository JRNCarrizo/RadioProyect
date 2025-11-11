export interface ModerationMessage {
	id: number;
	nickname: string;
	message: string;
	visible: boolean;
	sessionId: number | null;
	userEmail: string | null;
	createdAt: string;
}

export interface LiveMetrics {
	activeListeners: number;
	messagesLastFiveMinutes: number;
	generatedAt: string;
}

