package com.radio.proyectoradio.api.admin.dto;

import java.time.OffsetDateTime;
import java.util.Set;

public record UserSummary(
		long id,
		String email,
		String displayName,
		String phone,
		Set<String> roles,
		String status,
		OffsetDateTime createdAt
) {
}

