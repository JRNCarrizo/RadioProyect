package com.radio.proyectoradio.api.auth.dto;

import java.util.Set;

public record AuthenticatedUser(
		long id,
		String email,
		String displayName,
		Set<String> roles
) {
}

