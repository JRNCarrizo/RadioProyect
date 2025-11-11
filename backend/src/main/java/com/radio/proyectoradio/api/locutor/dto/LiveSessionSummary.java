package com.radio.proyectoradio.api.locutor.dto;

import java.time.OffsetDateTime;

import com.radio.proyectoradio.domain.common.StreamMode;
import com.radio.proyectoradio.domain.live.LiveSessionStatus;

public record LiveSessionSummary(
		long id,
		long slotId,
		LiveSessionStatus status,
		StreamMode streamMode,
		String ingestUrl,
		String playbackUrl,
		OffsetDateTime startedAt,
		OffsetDateTime endedAt,
		Integer peakListeners,
		Integer peakViewers
) {
}

