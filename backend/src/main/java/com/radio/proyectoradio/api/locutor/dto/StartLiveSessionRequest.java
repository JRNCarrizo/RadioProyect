package com.radio.proyectoradio.api.locutor.dto;

import com.radio.proyectoradio.domain.common.StreamMode;

import jakarta.validation.constraints.NotNull;

public record StartLiveSessionRequest(
		@NotNull
		Long slotId,

		@NotNull
		StreamMode streamMode
) {
}

