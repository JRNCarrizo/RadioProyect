import { createContext, useContext, useMemo, useState } from "react";

import { authStorage } from "@/lib/auth-storage";
import type { AuthenticatedUser, AuthResponse } from "@/types/auth";

type AuthState = {
	user: AuthenticatedUser | null;
	token: string | null;
};

type AuthContextValue = AuthState & {
	login: (response: AuthResponse) => void;
	logout: () => void;
	isAuthenticated: boolean;
	hasRole: (role: AuthenticatedUser["roles"][number]) => boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const [user, setUser] = useState<AuthenticatedUser | null>(null);
	const [token, setToken] = useState<string | null>(authStorage.getToken());

	const value = useMemo<AuthContextValue>(() => {
		const isAuthenticated = Boolean(token && user);

		return {
			user,
			token,
			isAuthenticated,
			hasRole(role) {
				return Boolean(user?.roles.includes(role));
			},
			login(response) {
				authStorage.setToken(response.token);
				setToken(response.token);
				setUser(response.user);
			},
			logout() {
				authStorage.clearToken();
				setToken(null);
				setUser(null);
			},
		};
	}, [token, user]);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
}

