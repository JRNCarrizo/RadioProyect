package com.radio.proyectoradio.api.publicview.dto;

import java.util.List;

import com.radio.proyectoradio.api.admin.dto.ProgramSummary;
import com.radio.proyectoradio.api.live.dto.LiveMessageResponse;

public record PublicOverviewResponse(
		ProgramSummary currentProgram,
		PublicScheduleItem currentSlot,
		List<ProgramSummary> programs,
		List<PublicScheduleItem> upcomingSlots,
		List<LiveMessageResponse> messages
) {
}

