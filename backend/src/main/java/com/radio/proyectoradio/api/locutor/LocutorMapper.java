package com.radio.proyectoradio.api.locutor;

import org.springframework.stereotype.Component;

import com.radio.proyectoradio.api.locutor.dto.LiveSessionSummary;
import com.radio.proyectoradio.domain.live.LiveSession;

@Component
public class LocutorMapper {

	public LiveSessionSummary toSummary(LiveSession session) {
		return new LiveSessionSummary(
				session.getId(),
				session.getSlot().getId(),
				session.getStatus(),
				session.getStreamMode(),
				session.getIngestUrl(),
				session.getPlaybackUrl(),
				session.getStartedAt(),
				session.getEndedAt(),
				session.getPeakListeners(),
				session.getPeakViewers()
		);
	}
}

