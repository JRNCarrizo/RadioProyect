package com.radio.proyectoradio.api.apply.dto;

import java.time.OffsetDateTime;

import com.radio.proyectoradio.domain.apply.LocutorApplicationStatus;

public record LocutorApplicationResponse(
		long id,
		String applicantName,
		String email,
		String phone,
		String projectName,
		String description,
		String audience,
		String demoUrl,
		String socialLinks,
		String experience,
		LocutorApplicationStatus status,
		String adminNotes,
		Long processedByUserId,
		OffsetDateTime processedAt,
		Long createdUserId,
		Long createdProgramId,
		OffsetDateTime createdAt
) {
}

