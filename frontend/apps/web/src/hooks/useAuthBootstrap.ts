import { useEffect } from "react";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";
import { authStorage } from "@/lib/auth-storage";
import type { AuthenticatedUser } from "@/types/auth";
import { useAuth } from "@/context/AuthContext";

async function fetchCurrentUser() {
	const response = await apiClient.get<AuthenticatedUser>("/api/auth/me");
	return response.data;
}

export function useAuthBootstrap() {
	const { login, logout, token, user } = useAuth();

	const shouldFetch = Boolean(authStorage.getToken()) && !user;

	const query = useQuery({
		queryKey: ["auth", "me"],
		queryFn: fetchCurrentUser,
		enabled: shouldFetch,
		retry: false,
		refetchOnWindowFocus: false,
	});

	useEffect(() => {
		if (query.data) {
			login({
				token: authStorage.getToken()!,
				tokenType: "Bearer",
				expiresAt: "",
				user: query.data,
			});
		}
	}, [query.data, login]);

	useEffect(() => {
		if (query.isError) {
			logout();
		}
	}, [query.isError, logout]);

	const isLoading = query.isLoading && shouldFetch;

	return {
		isLoading,
		token,
		user,
	};
}

