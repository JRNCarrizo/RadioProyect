package com.radio.proyectoradio.api.apply.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateLocutorApplicationRequest(
		@NotBlank @Size(max = 120) String applicantName,
		@NotBlank @Email @Size(max = 150) String email,
		@Size(max = 40) String phone,
		@NotBlank @Size(max = 160) String projectName,
		@Size(max = 2000) String description,
		@Size(max = 1000) String audience,
		@Size(max = 255) String demoUrl,
		@Size(max = 1000) String socialLinks,
		@Size(max = 1500) String experience
) {
}

