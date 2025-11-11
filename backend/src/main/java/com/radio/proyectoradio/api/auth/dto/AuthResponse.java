package com.radio.proyectoradio.api.auth.dto;

import java.time.OffsetDateTime;

public record AuthResponse(
		String token,
		String tokenType,
		OffsetDateTime expiresAt,
		AuthenticatedUser user
) {
	public static AuthResponse bearer(String token, OffsetDateTime expiresAt, AuthenticatedUser user) {
		return new AuthResponse(token, "Bearer", expiresAt, user);
	}
}

