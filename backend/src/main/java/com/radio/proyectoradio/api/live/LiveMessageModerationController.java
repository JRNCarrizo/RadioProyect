package com.radio.proyectoradio.api.live;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.radio.proyectoradio.api.live.dto.LiveMessageModerationResponse;
import com.radio.proyectoradio.service.live.LiveMessageService;

@RestController
@RequestMapping("/api/live/moderation/messages")
public class LiveMessageModerationController {

	private final LiveMessageService liveMessageService;
	private final LiveMessageMapper mapper;

	public LiveMessageModerationController(LiveMessageService liveMessageService, LiveMessageMapper mapper) {
		this.liveMessageService = liveMessageService;
		this.mapper = mapper;
	}

	@GetMapping
	public List<LiveMessageModerationResponse> list() {
		return liveMessageService.listAll(150).stream()
				.map(mapper::toModerationResponse)
				.toList();
	}

	@PatchMapping("/{messageId}/hide")
	public ResponseEntity<Void> hide(@PathVariable Long messageId) {
		liveMessageService.hideMessage(messageId);
		return ResponseEntity.noContent().build();
	}
}

