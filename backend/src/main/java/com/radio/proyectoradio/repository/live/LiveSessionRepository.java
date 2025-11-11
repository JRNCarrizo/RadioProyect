package com.radio.proyectoradio.repository.live;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.radio.proyectoradio.domain.live.LiveSession;
import com.radio.proyectoradio.domain.program.ScheduleSlot;

public interface LiveSessionRepository extends JpaRepository<LiveSession, Long> {

	Optional<LiveSession> findBySlot(ScheduleSlot slot);
}

