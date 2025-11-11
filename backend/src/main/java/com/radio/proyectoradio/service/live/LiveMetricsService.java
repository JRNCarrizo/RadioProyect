package com.radio.proyectoradio.service.live;

import java.time.OffsetDateTime;

import org.springframework.stereotype.Service;

import com.radio.proyectoradio.api.live.dto.LiveMetricsResponse;
import com.radio.proyectoradio.repository.live.LiveMessageRepository;

@Service
public class LiveMetricsService {

	private static final int RECENT_WINDOW_MINUTES = 5;

	private final LiveConnectionTracker connectionTracker;
	private final LiveMessageRepository messageRepository;

	public LiveMetricsService(LiveConnectionTracker connectionTracker, LiveMessageRepository messageRepository) {
		this.connectionTracker = connectionTracker;
		this.messageRepository = messageRepository;
	}

	public LiveMetricsResponse captureSnapshot() {
		int activeListeners = connectionTracker.getActiveConnections();
		OffsetDateTime since = OffsetDateTime.now().minusMinutes(RECENT_WINDOW_MINUTES);
		long recentMessages = messageRepository.countByCreatedAtAfter(since);

		return new LiveMetricsResponse(
				activeListeners,
				recentMessages,
				OffsetDateTime.now()
		);
	}
}

