import axios from "axios";

import { config } from "./config";
import { authStorage } from "./auth-storage";

export const apiClient = axios.create({
	baseURL: config.apiBaseUrl,
});

apiClient.interceptors.request.use((request) => {
	const token = authStorage.getToken();
	if (token) {
		request.headers.Authorization = `Bearer ${token}`;
	}
	return request;
});

