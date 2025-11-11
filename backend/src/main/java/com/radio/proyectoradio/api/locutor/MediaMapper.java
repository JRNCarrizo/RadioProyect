package com.radio.proyectoradio.api.locutor;

import org.springframework.stereotype.Component;

import com.radio.proyectoradio.api.locutor.dto.MediaAssetResponse;
import com.radio.proyectoradio.domain.media.MediaAsset;
import com.radio.proyectoradio.service.media.MediaStorageService;

@Component
public class MediaMapper {

	private final MediaStorageService storageService;

	public MediaMapper(MediaStorageService storageService) {
		this.storageService = storageService;
	}

	public MediaAssetResponse toResponse(MediaAsset asset) {
		return new MediaAssetResponse(
				asset.getId(),
				asset.getFileName(),
				asset.getType(),
				asset.getFormat(),
				storageService.getPublicUrl(asset.getStoragePath()),
				asset.getProgram() != null ? asset.getProgram().getTitle() : null,
				asset.getUploadedAt()
		);
	}
}

