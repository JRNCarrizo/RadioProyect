package com.radio.proyectoradio.api.live;

import org.springframework.stereotype.Component;

import com.radio.proyectoradio.api.live.dto.LiveMessageResponse;
import com.radio.proyectoradio.api.live.dto.LiveMessageModerationResponse;
import com.radio.proyectoradio.domain.live.LiveMessage;

@Component
public class LiveMessageMapper {

	public LiveMessageResponse toResponse(LiveMessage message) {
		String nickname = message.getNickname();
		if (nickname == null && message.getUser() != null) {
			nickname = message.getUser().getDisplayName();
		}
		if (nickname == null || nickname.isBlank()) {
			nickname = "Oyente";
		}

		return new LiveMessageResponse(
				message.getId(),
				nickname,
				message.getMessage(),
				message.getSessionId(),
				message.getUser() != null ? message.getUser().getEmail() : null,
				message.getCreatedAt()
		);
	}

	public LiveMessageModerationResponse toModerationResponse(LiveMessage message) {
		String nickname = message.getNickname();
		if (nickname == null && message.getUser() != null) {
			nickname = message.getUser().getDisplayName();
		}
		if (nickname == null || nickname.isBlank()) {
			nickname = "Oyente";
		}

		return new LiveMessageModerationResponse(
				message.getId(),
				nickname,
				message.getMessage(),
				message.isVisible(),
				message.getSessionId(),
				message.getUser() != null ? message.getUser().getEmail() : null,
				message.getCreatedAt()
		);
	}
}

