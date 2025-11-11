package com.radio.proyectoradio.api.admin.dto;

import java.time.OffsetDateTime;

import com.radio.proyectoradio.domain.common.StreamMode;
import com.radio.proyectoradio.domain.program.ProgramStatus;

public record ProgramSummary(
		long id,
		String title,
		String description,
		String ownerName,
		ProgramStatus status,
		StreamMode defaultStreamMode,
		OffsetDateTime createdAt
) {
}

