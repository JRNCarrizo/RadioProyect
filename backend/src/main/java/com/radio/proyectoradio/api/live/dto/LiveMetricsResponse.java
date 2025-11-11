package com.radio.proyectoradio.api.live.dto;

import java.time.OffsetDateTime;

public record LiveMetricsResponse(
		int activeListeners,
		long messagesLastFiveMinutes,
		OffsetDateTime generatedAt
) {
}

