const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";
const STREAM_URL = import.meta.env.VITE_STREAM_URL ?? "https://samplelib.com/lib/preview/mp3/sample-3s.mp3";
const WS_URL = import.meta.env.VITE_WS_URL ?? "http://localhost:8080/ws";

export const config = {
	apiBaseUrl: API_BASE_URL,
	streamUrl: STREAM_URL,
	wsUrl: WS_URL,
};

