export type RoleName = "ADMIN" | "LOCUTOR" | "OYENTE";

export interface AuthenticatedUser {
	id: number;
	email: string;
	displayName: string;
	roles: RoleName[];
}

export interface AuthResponse {
	token: string;
	tokenType: string;
	expiresAt: string;
	user: AuthenticatedUser;
}

