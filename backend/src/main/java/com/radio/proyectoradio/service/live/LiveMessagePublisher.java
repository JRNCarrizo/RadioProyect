package com.radio.proyectoradio.service.live;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

import com.radio.proyectoradio.api.live.LiveMessageMapper;
import com.radio.proyectoradio.api.live.dto.LiveMessageEvent;
import com.radio.proyectoradio.api.live.dto.LiveMessageResponse;
import com.radio.proyectoradio.domain.live.LiveMessage;

@Component
public class LiveMessagePublisher {

	private static final String TOPIC = "/topic/live-messages";

	private final SimpMessagingTemplate messagingTemplate;
	private final LiveMessageMapper mapper;

	public LiveMessagePublisher(SimpMessagingTemplate messagingTemplate, LiveMessageMapper mapper) {
		this.messagingTemplate = messagingTemplate;
		this.mapper = mapper;
	}

	public void publishAdded(LiveMessage message) {
		LiveMessageResponse response = mapper.toResponse(message);
		messagingTemplate.convertAndSend(TOPIC, LiveMessageEvent.added(response));
	}

	public void publishRemoved(Long messageId) {
		messagingTemplate.convertAndSend(TOPIC, LiveMessageEvent.removed(messageId));
	}
}

