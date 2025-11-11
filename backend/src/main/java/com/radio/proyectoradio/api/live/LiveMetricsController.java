package com.radio.proyectoradio.api.live;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.radio.proyectoradio.api.live.dto.LiveMetricsResponse;
import com.radio.proyectoradio.service.live.LiveMetricsService;

@RestController
@RequestMapping("/api/live/metrics")
public class LiveMetricsController {

	private final LiveMetricsService metricsService;

	public LiveMetricsController(LiveMetricsService metricsService) {
		this.metricsService = metricsService;
	}

	@GetMapping
	public LiveMetricsResponse snapshot() {
		return metricsService.captureSnapshot();
	}
}

