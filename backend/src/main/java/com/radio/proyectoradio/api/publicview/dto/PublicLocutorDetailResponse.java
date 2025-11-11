package com.radio.proyectoradio.api.publicview.dto;

import java.util.List;

import com.radio.proyectoradio.api.admin.dto.ProgramSummary;

public record PublicLocutorDetailResponse(
		PublicLocutorProfile profile,
		List<ProgramSummary> programs,
		List<PublicScheduleItem> upcomingSlots
) {
}

