package com.radio.proyectoradio.service.live;

import java.time.OffsetDateTime;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.radio.proyectoradio.api.locutor.dto.FinishLiveSessionRequest;
import com.radio.proyectoradio.api.locutor.dto.StartLiveSessionRequest;
import com.radio.proyectoradio.common.exception.BusinessException;
import com.radio.proyectoradio.common.exception.NotFoundException;
import com.radio.proyectoradio.domain.live.LiveSession;
import com.radio.proyectoradio.domain.live.LiveSessionStatus;
import com.radio.proyectoradio.domain.program.ScheduleSlot;
import com.radio.proyectoradio.repository.live.LiveSessionRepository;
import com.radio.proyectoradio.repository.program.ScheduleSlotRepository;

@Service
public class LiveSessionService {

	private final LiveSessionRepository liveSessionRepository;
	private final ScheduleSlotRepository slotRepository;

	public LiveSessionService(
			LiveSessionRepository liveSessionRepository,
			ScheduleSlotRepository slotRepository
	) {
		this.liveSessionRepository = liveSessionRepository;
		this.slotRepository = slotRepository;
	}

	@Transactional
	public LiveSession startSession(StartLiveSessionRequest request) {
		ScheduleSlot slot = slotRepository.findById(request.slotId())
				.orElseThrow(() -> new NotFoundException("Slot no encontrado"));

		LiveSession session = liveSessionRepository.findBySlot(slot)
				.orElseGet(() -> createNewSession(slot));

		if (session.getStatus() == LiveSessionStatus.LIVE) {
			throw new BusinessException("Ya hay una sesión en vivo para este slot");
		}

		session.setStatus(LiveSessionStatus.LIVE);
		session.setStreamMode(request.streamMode());
		session.setStartedAt(OffsetDateTime.now());
		session.setEndedAt(null);
		session.setPeakListeners(null);
		session.setPeakViewers(null);

		if (session.getStreamKey() == null) {
			session.setStreamKey(UUID.randomUUID().toString());
		}

		if (session.getIngestUrl() == null) {
			session.setIngestUrl("rtmp://demo.ingest/radio/" + session.getStreamKey());
		}

		if (session.getPlaybackUrl() == null) {
			session.setPlaybackUrl("https://demo.cdn/radio/" + session.getStreamKey());
		}

		return liveSessionRepository.save(session);
	}

	@Transactional
	public LiveSession finishSession(FinishLiveSessionRequest request) {
		LiveSession session = liveSessionRepository.findById(request.sessionId())
				.orElseThrow(() -> new NotFoundException("Sesión no encontrada"));

		if (session.getStatus() != LiveSessionStatus.LIVE) {
			throw new BusinessException("La sesión no está en vivo");
		}

		session.setStatus(LiveSessionStatus.ENDED);
		session.setEndedAt(OffsetDateTime.now());
		session.setPeakListeners(request.peakListeners());
		session.setPeakViewers(request.peakViewers());

		return liveSessionRepository.save(session);
	}

	@Transactional(readOnly = true)
	public LiveSession getById(Long sessionId) {
		return liveSessionRepository.findById(sessionId)
				.orElseThrow(() -> new NotFoundException("Sesión no encontrada"));
	}

	private LiveSession createNewSession(ScheduleSlot slot) {
		LiveSession session = new LiveSession();
		session.setSlot(slot);
		session.setStatus(LiveSessionStatus.SCHEDULED);
		session.setStreamMode(slot.resolveStreamMode());
		return session;
	}
}

