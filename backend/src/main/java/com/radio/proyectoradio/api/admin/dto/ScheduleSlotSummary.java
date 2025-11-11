package com.radio.proyectoradio.api.admin.dto;

import java.time.OffsetDateTime;

import com.radio.proyectoradio.domain.common.StreamMode;
import com.radio.proyectoradio.domain.program.ScheduleSlotStatus;

public record ScheduleSlotSummary(
		long id,
		long programId,
		String programTitle,
		OffsetDateTime startTime,
		OffsetDateTime endTime,
		ScheduleSlotStatus status,
		StreamMode streamMode
) {
}

