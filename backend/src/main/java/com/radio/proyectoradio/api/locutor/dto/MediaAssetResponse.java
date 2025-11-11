package com.radio.proyectoradio.api.locutor.dto;

import java.time.OffsetDateTime;

import com.radio.proyectoradio.domain.media.MediaType;

public record MediaAssetResponse(
		long id,
		String fileName,
		MediaType type,
		String format,
		String url,
		String programTitle,
		OffsetDateTime uploadedAt
) {
}

