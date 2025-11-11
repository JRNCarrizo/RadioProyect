package com.radio.proyectoradio.repository.program;

import java.time.OffsetDateTime;
import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.radio.proyectoradio.domain.program.Program;
import com.radio.proyectoradio.domain.program.ScheduleSlot;
import com.radio.proyectoradio.domain.program.ScheduleSlotStatus;

public interface ScheduleSlotRepository extends JpaRepository<ScheduleSlot, Long> {

	List<ScheduleSlot> findByProgram(Program program);

	List<ScheduleSlot> findByProgramAndEndTimeAfterOrderByStartTimeAsc(Program program, OffsetDateTime endTime);

	List<ScheduleSlot> findByStartTimeBetween(OffsetDateTime start, OffsetDateTime end);

	List<ScheduleSlot> findByStatus(ScheduleSlotStatus status);

	List<ScheduleSlot> findByStatusInAndStartTimeAfterOrderByStartTimeAsc(Collection<ScheduleSlotStatus> statuses, OffsetDateTime startTime);

	List<ScheduleSlot> findByStatusInAndStartTimeBeforeAndEndTimeAfter(Collection<ScheduleSlotStatus> statuses, OffsetDateTime instant1, OffsetDateTime instant2);

	List<ScheduleSlot> findByProgramAndStatusInAndStartTimeBeforeAndEndTimeAfter(
			Program program,
			Collection<ScheduleSlotStatus> statuses,
			OffsetDateTime instant1,
			OffsetDateTime instant2
	);
}

