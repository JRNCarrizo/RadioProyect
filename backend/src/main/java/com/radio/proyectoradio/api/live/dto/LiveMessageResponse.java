package com.radio.proyectoradio.api.live.dto;

import java.time.OffsetDateTime;

public record LiveMessageResponse(
		long id,
		String nickname,
		String message,
		Long sessionId,
		String userEmail,
		OffsetDateTime createdAt
) {
}

