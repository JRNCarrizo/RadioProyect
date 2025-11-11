package com.radio.proyectoradio.api.locutor;

import java.util.List;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.radio.proyectoradio.api.locutor.dto.MediaAssetResponse;
import com.radio.proyectoradio.config.security.UserPrincipal;
import com.radio.proyectoradio.domain.media.MediaAsset;
import com.radio.proyectoradio.service.media.MediaAssetService;

@RestController
@RequestMapping("/api/locutor/media")
public class LocutorMediaController {

	private final MediaAssetService mediaAssetService;
	private final MediaMapper mediaMapper;

	public LocutorMediaController(MediaAssetService mediaAssetService, MediaMapper mediaMapper) {
		this.mediaAssetService = mediaAssetService;
		this.mediaMapper = mediaMapper;
	}

	@GetMapping
	public List<MediaAssetResponse> listMedia(@AuthenticationPrincipal UserPrincipal principal) {
		List<MediaAsset> assets = mediaAssetService.listByOwner(principal.getUser());
		return assets.stream()
				.map(mediaMapper::toResponse)
				.toList();
	}

	@PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<MediaAssetResponse> uploadMedia(
			@AuthenticationPrincipal UserPrincipal principal,
			@RequestParam("file") MultipartFile file,
			@RequestParam(value = "programId", required = false) Long programId
	) {
		MediaAsset asset = mediaAssetService.upload(principal.getUser(), file, programId);
		return ResponseEntity.ok(mediaMapper.toResponse(asset));
	}

	@DeleteMapping("/{mediaId}")
	public ResponseEntity<Void> deleteMedia(
			@AuthenticationPrincipal UserPrincipal principal,
			@PathVariable Long mediaId
	) {
		mediaAssetService.delete(principal.getUser(), mediaId);
		return ResponseEntity.noContent().build();
	}
}

