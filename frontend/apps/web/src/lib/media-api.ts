import { apiClient } from "@/lib/api-client";
import type { MediaAsset } from "@/types/media";

export async function listMediaAssets() {
	const response = await apiClient.get<MediaAsset[]>("/api/locutor/media");
	return response.data;
}

export async function uploadMediaAsset(formData: FormData) {
	const response = await apiClient.post<MediaAsset>("/api/locutor/media", formData, {
		headers: {
			"Content-Type": "multipart/form-data",
		},
	});
	return response.data;
}

export async function deleteMediaAsset(id: number) {
	await apiClient.delete(`/api/locutor/media/${id}`);
}

