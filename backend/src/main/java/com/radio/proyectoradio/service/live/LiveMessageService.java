package com.radio.proyectoradio.service.live;

import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.radio.proyectoradio.common.exception.NotFoundException;
import com.radio.proyectoradio.domain.live.LiveMessage;
import com.radio.proyectoradio.domain.user.User;
import com.radio.proyectoradio.repository.live.LiveMessageRepository;
import com.radio.proyectoradio.repository.live.LiveSessionRepository;

@Service
public class LiveMessageService {

	private final LiveMessageRepository messageRepository;

	private final LiveMessagePublisher publisher;

	public LiveMessageService(LiveMessageRepository messageRepository, LiveMessagePublisher publisher) {
		this.messageRepository = messageRepository;
		this.publisher = publisher;
	}

	@Transactional
	public LiveMessage postMessage(User user, String nickname, String message, Long sessionId) {
		LiveMessage liveMessage = new LiveMessage();
		liveMessage.setUser(user);
		liveMessage.setNickname(nickname);
		liveMessage.setMessage(message);
		liveMessage.setSessionId(sessionId);
		liveMessage.setVisible(true);
		LiveMessage saved = messageRepository.save(liveMessage);
		publisher.publishAdded(saved);
		return saved;
	}

	@Transactional(readOnly = true)
	public List<LiveMessage> listLatest(int limit) {
		List<LiveMessage> messages = messageRepository.findTop50ByVisibleTrueOrderByCreatedAtDesc();
		if (messages.size() > limit) {
			messages = messages.subList(0, limit);
		}
		messages = messages.stream()
				.sorted((a, b) -> a.getCreatedAt().compareTo(b.getCreatedAt()))
				.toList();
		return messages;
	}

	@Transactional(readOnly = true)
	public List<LiveMessage> listBySession(Long sessionId) {
		return messageRepository.findBySessionIdAndVisibleTrueOrderByCreatedAtAsc(sessionId);
	}

	@Transactional(readOnly = true)
	public List<LiveMessage> listSince(OffsetDateTime since) {
		return messageRepository.findRecentVisibleMessages(since);
	}

	@Transactional
	public void hideMessage(Long messageId) {
		LiveMessage message = messageRepository.findById(messageId)
				.orElseThrow(() -> new NotFoundException("Mensaje no encontrado"));
		message.setVisible(false);
		messageRepository.save(message);
		publisher.publishRemoved(messageId);
	}

	@Transactional(readOnly = true)
	public List<LiveMessage> listAll(int limit) {
		List<LiveMessage> messages = messageRepository.findTop200ByOrderByCreatedAtDesc();
		if (messages.size() > limit) {
			messages = messages.subList(0, limit);
		}
		return messages.stream()
				.sorted((a, b) -> a.getCreatedAt().compareTo(b.getCreatedAt()))
				.toList();
	}
}

