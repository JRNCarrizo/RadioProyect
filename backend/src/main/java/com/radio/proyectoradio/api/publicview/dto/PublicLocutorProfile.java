package com.radio.proyectoradio.api.publicview.dto;

public record PublicLocutorProfile(
		long id,
		String displayName,
		String bio,
		String avatarUrl,
		String websiteUrl,
		String instagramHandle,
		String twitterHandle,
		String youtubeChannel
) {
}

