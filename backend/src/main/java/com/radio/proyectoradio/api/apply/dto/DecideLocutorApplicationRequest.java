package com.radio.proyectoradio.api.apply.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.radio.proyectoradio.domain.apply.LocutorApplicationStatus;

public record DecideLocutorApplicationRequest(
		@NotNull LocutorApplicationStatus status,
		@Size(max = 1500) String adminNotes
) {
}

