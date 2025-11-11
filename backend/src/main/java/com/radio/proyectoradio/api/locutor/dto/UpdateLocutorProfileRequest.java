package com.radio.proyectoradio.api.locutor.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateLocutorProfileRequest(
		@NotBlank @Size(max = 100) String displayName,
		@Size(max = 1500) String bio,
		@Size(max = 255) String avatarUrl,
		@Size(max = 30) String phone,
		@Size(max = 255) String websiteUrl,
		@Size(max = 120) String instagramHandle,
		@Size(max = 120) String twitterHandle,
		@Size(max = 255) String youtubeChannel
) {
}

