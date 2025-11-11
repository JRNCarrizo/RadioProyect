package com.radio.proyectoradio.domain.live;

import java.time.OffsetDateTime;

import com.radio.proyectoradio.domain.common.StreamMode;
import com.radio.proyectoradio.domain.program.ScheduleSlot;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "live_sessions")
public class LiveSession {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@OneToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "slot_id", nullable = false, unique = true)
	private ScheduleSlot slot;

	@Enumerated(EnumType.STRING)
	@Column(name = "status", nullable = false, length = 32)
	private LiveSessionStatus status = LiveSessionStatus.SCHEDULED;

	@Enumerated(EnumType.STRING)
	@Column(name = "stream_mode", nullable = false, length = 16)
	private StreamMode streamMode;

	@Column(name = "stream_key", length = 120)
	private String streamKey;

	@Column(name = "ingest_url")
	private String ingestUrl;

	@Column(name = "playback_url")
	private String playbackUrl;

	@Column(name = "started_at")
	private OffsetDateTime startedAt;

	@Column(name = "ended_at")
	private OffsetDateTime endedAt;

	@Column(name = "peak_listeners")
	private Integer peakListeners;

	@Column(name = "peak_viewers")
	private Integer peakViewers;
}

