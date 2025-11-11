package com.radio.proyectoradio.api.admin.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateLocutorRequest(
		@Email
		@NotBlank
		String email,

		@NotBlank
		@Size(min = 6, max = 100)
		String password,

		@NotBlank
		@Size(max = 100)
		String displayName,

		@Size(max = 30)
		String phone
) {
}

