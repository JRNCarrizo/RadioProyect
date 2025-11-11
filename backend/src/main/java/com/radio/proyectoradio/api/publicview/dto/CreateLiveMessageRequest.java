package com.radio.proyectoradio.api.publicview.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateLiveMessageRequest(
		@Size(max = 40)
		String nickname,

		@NotBlank
		@Size(max = 500)
		String message,

		Long sessionId
) {
}

