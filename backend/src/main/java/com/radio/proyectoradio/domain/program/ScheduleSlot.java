package com.radio.proyectoradio.domain.program;

import java.time.OffsetDateTime;

import com.radio.proyectoradio.domain.common.StreamMode;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "schedule_slots")
public class ScheduleSlot {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "program_id", nullable = false)
	private Program program;

	@NotNull
	@Column(name = "start_time", nullable = false)
	private OffsetDateTime startTime;

	@NotNull
	@Column(name = "end_time", nullable = false)
	private OffsetDateTime endTime;

	@Enumerated(EnumType.STRING)
	@Column(name = "status", nullable = false, length = 32)
	private ScheduleSlotStatus status = ScheduleSlotStatus.SCHEDULED;

	@Enumerated(EnumType.STRING)
	@Column(name = "stream_mode_override", length = 16)
	private StreamMode streamModeOverride;

	public StreamMode resolveStreamMode() {
		if (streamModeOverride != null) {
			return streamModeOverride;
		}
		return program.getDefaultStreamMode();
	}
}

