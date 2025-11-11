package com.radio.proyectoradio.api.locutor.dto;

public record LocutorProfileResponse(
		long id,
		String email,
		String displayName,
		String bio,
		String avatarUrl,
		String phone,
		String websiteUrl,
		String instagramHandle,
		String twitterHandle,
		String youtubeChannel
) {
}

