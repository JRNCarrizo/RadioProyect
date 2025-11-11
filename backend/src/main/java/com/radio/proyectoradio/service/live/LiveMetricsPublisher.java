package com.radio.proyectoradio.service.live;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.radio.proyectoradio.api.live.dto.LiveMetricsResponse;

@Component
public class LiveMetricsPublisher {

	private static final String TOPIC = "/topic/live-metrics";

	private final LiveMetricsService metricsService;
	private final SimpMessagingTemplate messagingTemplate;

	public LiveMetricsPublisher(LiveMetricsService metricsService, SimpMessagingTemplate messagingTemplate) {
		this.metricsService = metricsService;
		this.messagingTemplate = messagingTemplate;
	}

	@Scheduled(fixedRate = 5000)
	public void publishSnapshot() {
		LiveMetricsResponse snapshot = metricsService.captureSnapshot();
		messagingTemplate.convertAndSend(TOPIC, snapshot);
	}
}

