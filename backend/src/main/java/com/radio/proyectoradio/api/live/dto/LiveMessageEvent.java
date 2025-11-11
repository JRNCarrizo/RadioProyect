package com.radio.proyectoradio.api.live.dto;

public record LiveMessageEvent(
		LiveMessageEventType type,
		LiveMessageResponse message,
		Long messageId
) {
	public static LiveMessageEvent added(LiveMessageResponse message) {
		return new LiveMessageEvent(LiveMessageEventType.ADDED, message, message.id());
	}

	public static LiveMessageEvent removed(Long messageId) {
		return new LiveMessageEvent(LiveMessageEventType.REMOVED, null, messageId);
	}
}

