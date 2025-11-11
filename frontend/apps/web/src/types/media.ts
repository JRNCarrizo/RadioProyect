export type MediaType = "AUDIO" | "VIDEO";

export interface MediaAsset {
	id: number;
	fileName: string;
	type: MediaType;
	format: string | null;
	url: string | null;
	programTitle: string | null;
	uploadedAt: string;
}

