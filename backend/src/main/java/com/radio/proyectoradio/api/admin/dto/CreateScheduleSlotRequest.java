package com.radio.proyectoradio.api.admin.dto;

import java.time.OffsetDateTime;

import com.radio.proyectoradio.domain.common.StreamMode;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;

public record CreateScheduleSlotRequest(
		@NotNull
		Long programId,

		@NotNull
		@Future
		OffsetDateTime startTime,

		@NotNull
		@Future
		OffsetDateTime endTime,

		StreamMode streamModeOverride
) {
}

