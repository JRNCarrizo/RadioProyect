package com.radio.proyectoradio.api.publicview.dto;

import java.time.OffsetDateTime;

import com.radio.proyectoradio.domain.common.StreamMode;

public record PublicScheduleItem(
		long slotId,
		String programTitle,
		String locutor,
		OffsetDateTime startTime,
		OffsetDateTime endTime,
		StreamMode streamMode
) {
}

