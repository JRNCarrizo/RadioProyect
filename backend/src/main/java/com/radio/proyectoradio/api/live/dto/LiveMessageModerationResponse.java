package com.radio.proyectoradio.api.live.dto;

import java.time.OffsetDateTime;

public record LiveMessageModerationResponse(
		long id,
		String nickname,
		String message,
		boolean visible,
		Long sessionId,
		String userEmail,
		OffsetDateTime createdAt
) {
}

