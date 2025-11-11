package com.radio.proyectoradio.api.admin.dto;

import com.radio.proyectoradio.domain.common.StreamMode;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateProgramRequest(
		@NotBlank
		@Size(max = 120)
		String title,

		@Size(max = 1000)
		String description,

		@NotNull
		Long ownerId,

		@NotNull
		StreamMode defaultStreamMode
) {
}

