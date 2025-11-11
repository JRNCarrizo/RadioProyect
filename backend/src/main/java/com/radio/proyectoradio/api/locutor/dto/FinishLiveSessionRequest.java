package com.radio.proyectoradio.api.locutor.dto;

import jakarta.validation.constraints.NotNull;

public record FinishLiveSessionRequest(
		@NotNull
		Long sessionId,
		Integer peakListeners,
		Integer peakViewers
) {
}

