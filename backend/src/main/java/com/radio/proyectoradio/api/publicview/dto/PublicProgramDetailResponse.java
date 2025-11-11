package com.radio.proyectoradio.api.publicview.dto;

import java.util.List;

import com.radio.proyectoradio.api.live.dto.LiveMessageResponse;
import com.radio.proyectoradio.domain.common.StreamMode;
import com.radio.proyectoradio.domain.program.ProgramStatus;

public record PublicProgramDetailResponse(
		long id,
		String title,
		String description,
		String coverImageUrl,
		ProgramStatus status,
		StreamMode defaultStreamMode,
		PublicLocutorProfile locutor,
		PublicScheduleItem currentSlot,
		List<PublicScheduleItem> upcomingSlots,
		List<LiveMessageResponse> recentMessages
) {
}

