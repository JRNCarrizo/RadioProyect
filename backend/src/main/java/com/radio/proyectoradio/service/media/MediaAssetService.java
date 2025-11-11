package com.radio.proyectoradio.service.media;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.radio.proyectoradio.common.exception.BusinessException;
import com.radio.proyectoradio.common.exception.NotFoundException;
import com.radio.proyectoradio.domain.media.MediaAsset;
import com.radio.proyectoradio.domain.media.MediaType;
import com.radio.proyectoradio.domain.program.Program;
import com.radio.proyectoradio.domain.user.User;
import com.radio.proyectoradio.repository.media.MediaAssetRepository;
import com.radio.proyectoradio.repository.program.ProgramRepository;

@Service
public class MediaAssetService {

	private final MediaAssetRepository mediaAssetRepository;
	private final ProgramRepository programRepository;
	private final MediaStorageService storageService;

	public MediaAssetService(
			MediaAssetRepository mediaAssetRepository,
			ProgramRepository programRepository,
			MediaStorageService storageService
	) {
		this.mediaAssetRepository = mediaAssetRepository;
		this.programRepository = programRepository;
		this.storageService = storageService;
	}

	@Transactional
	public MediaAsset upload(User owner, MultipartFile file, Long programId) {
		Program program = null;
		if (programId != null) {
			program = programRepository.findById(programId)
					.orElseThrow(() -> new NotFoundException("Programa no encontrado"));

			if (!program.getOwner().getId().equals(owner.getId())) {
				throw new BusinessException("No tenés permisos para asociar media a ese programa");
			}
		}

		String storedFilename = storageService.store(file);

		MediaAsset asset = new MediaAsset();
		asset.setOwner(owner);
		asset.setProgram(program);
		asset.setFileName(file.getOriginalFilename());
		asset.setStoragePath(storedFilename);
		asset.setType(resolveMediaType(file.getContentType(), storedFilename));
		asset.setFormat(resolveFormat(file.getOriginalFilename()));

		return mediaAssetRepository.save(asset);
	}

	@Transactional(readOnly = true)
	public List<MediaAsset> listByOwner(User owner) {
		return mediaAssetRepository.findByOwner(owner);
	}

	@Transactional
	public void delete(User owner, Long mediaId) {
		MediaAsset asset = mediaAssetRepository.findById(mediaId)
				.orElseThrow(() -> new NotFoundException("Media no encontrada"));

		if (!asset.getOwner().getId().equals(owner.getId())) {
			throw new BusinessException("No tenés permisos para eliminar ese archivo");
		}

		mediaAssetRepository.delete(asset);
		storageService.delete(asset.getStoragePath());
	}

	private MediaType resolveMediaType(String contentType, String filename) {
		if (contentType != null) {
			if (contentType.startsWith("audio")) {
				return MediaType.AUDIO;
			}
			if (contentType.startsWith("video")) {
				return MediaType.VIDEO;
			}
		}

		String lower = filename.toLowerCase();
		if (lower.endsWith(".mp3") || lower.endsWith(".wav") || lower.endsWith(".ogg")) {
			return MediaType.AUDIO;
		}
		if (lower.endsWith(".mp4") || lower.endsWith(".mov") || lower.endsWith(".mkv") || lower.endsWith(".webm")) {
			return MediaType.VIDEO;
		}

		return MediaType.AUDIO;
	}

	private String resolveFormat(String originalFilename) {
		if (originalFilename == null || !originalFilename.contains(".")) {
			return null;
		}
		return originalFilename.substring(originalFilename.lastIndexOf('.') + 1).toLowerCase();
	}
}

