package com.radio.proyectoradio.service.program;

import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.radio.proyectoradio.api.admin.dto.CreateProgramRequest;
import com.radio.proyectoradio.api.admin.dto.CreateScheduleSlotRequest;
import com.radio.proyectoradio.common.exception.BusinessException;
import com.radio.proyectoradio.common.exception.NotFoundException;
import com.radio.proyectoradio.domain.apply.LocutorApplication;
import com.radio.proyectoradio.domain.common.StreamMode;
import com.radio.proyectoradio.domain.program.Program;
import com.radio.proyectoradio.domain.program.ProgramStatus;
import com.radio.proyectoradio.domain.program.ScheduleSlot;
import com.radio.proyectoradio.domain.program.ScheduleSlotStatus;
import com.radio.proyectoradio.domain.user.User;
import com.radio.proyectoradio.repository.program.ProgramRepository;
import com.radio.proyectoradio.repository.program.ScheduleSlotRepository;
import com.radio.proyectoradio.repository.user.UserRepository;

@Service
public class ProgramService {

	private final ProgramRepository programRepository;
	private final ScheduleSlotRepository slotRepository;
	private final UserRepository userRepository;

	public ProgramService(
			ProgramRepository programRepository,
			ScheduleSlotRepository slotRepository,
			UserRepository userRepository
	) {
		this.programRepository = programRepository;
		this.slotRepository = slotRepository;
		this.userRepository = userRepository;
	}

	@Transactional
	public Program createProgram(CreateProgramRequest request) {
		User owner = userRepository.findById(request.ownerId())
				.orElseThrow(() -> new NotFoundException("Locutor no encontrado"));

		Program program = new Program();
		program.setTitle(request.title());
		program.setDescription(request.description());
		program.setDefaultStreamMode(request.defaultStreamMode());
		program.setOwner(owner);
		program.setStatus(ProgramStatus.ACTIVE);

		return programRepository.save(program);
	}

	@Transactional(readOnly = true)
	public List<Program> listPrograms() {
		return programRepository.findAll();
	}

	@Transactional(readOnly = true)
	public List<Program> listProgramsByOwner(Long ownerId) {
		User owner = userRepository.findById(ownerId)
				.orElseThrow(() -> new NotFoundException("Locutor no encontrado"));

		return programRepository.findByOwner(owner);
	}

	@Transactional(readOnly = true)
	public Program getProgram(Long id) {
		return programRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("Programa no encontrado"));
	}

	@Transactional
	public ScheduleSlot createSlot(CreateScheduleSlotRequest request) {
		if (!request.startTime().isBefore(request.endTime())) {
			throw new BusinessException("La hora de inicio debe ser anterior a la hora de fin");
		}

		Program program = getProgram(request.programId());

		validateSlotOverlap(program, request.startTime(), request.endTime());

		ScheduleSlot slot = new ScheduleSlot();
		slot.setProgram(program);
		slot.setStartTime(request.startTime());
		slot.setEndTime(request.endTime());
		slot.setStatus(ScheduleSlotStatus.SCHEDULED);
		slot.setStreamModeOverride(request.streamModeOverride());

		return slotRepository.save(slot);
	}

	@Transactional(readOnly = true)
	public List<ScheduleSlot> listSlotsByProgram(Long programId) {
		Program program = getProgram(programId);
		return slotRepository.findByProgram(program);
	}

	@Transactional(readOnly = true)
	public List<ScheduleSlot> listUpcomingSlotsByProgram(Long programId, int limit) {
		Program program = getProgram(programId);
		List<ScheduleSlot> slots = slotRepository.findByProgramAndEndTimeAfterOrderByStartTimeAsc(
				program,
				OffsetDateTime.now()
		);
		if (slots.size() <= limit) {
			return slots;
		}
		return slots.subList(0, limit);
	}

	@Transactional(readOnly = true)
	public List<ScheduleSlot> listSlotsByOwner(Long ownerId) {
		List<Program> programs = listProgramsByOwner(ownerId);
		return programs.stream()
				.flatMap(program -> slotRepository.findByProgram(program).stream())
				.toList();
	}

	@Transactional(readOnly = true)
	public List<ScheduleSlot> listUpcomingSlots(int limit) {
		List<ScheduleSlot> slots = slotRepository.findByStatusInAndStartTimeAfterOrderByStartTimeAsc(
				List.of(ScheduleSlotStatus.SCHEDULED, ScheduleSlotStatus.LIVE),
				OffsetDateTime.now()
		);

		if (slots.size() <= limit) {
			return slots;
		}

		return slots.subList(0, limit);
	}

	@Transactional(readOnly = true)
	public ScheduleSlot findCurrentSlot() {
		return slotRepository.findByStatusInAndStartTimeBeforeAndEndTimeAfter(
						List.of(ScheduleSlotStatus.SCHEDULED, ScheduleSlotStatus.LIVE),
						OffsetDateTime.now(),
						OffsetDateTime.now()
				).stream()
				.findFirst()
				.orElse(null);
	}

	@Transactional(readOnly = true)
	public ScheduleSlot findCurrentSlotForProgram(Long programId) {
		Program program = getProgram(programId);
		return slotRepository.findByProgramAndStatusInAndStartTimeBeforeAndEndTimeAfter(
						program,
						List.of(ScheduleSlotStatus.SCHEDULED, ScheduleSlotStatus.LIVE),
						OffsetDateTime.now(),
						OffsetDateTime.now()
				).stream()
				.findFirst()
				.orElse(null);
	}

	private void validateSlotOverlap(Program program, OffsetDateTime start, OffsetDateTime end) {
		List<ScheduleSlot> existing = slotRepository.findByProgram(program);

		boolean overlaps = existing.stream().anyMatch(slot ->
				slot.getEndTime().isAfter(start) && slot.getStartTime().isBefore(end)
		);

		if (overlaps) {
			throw new BusinessException("El nuevo horario se superpone con otro slot existente");
		}
	}

	@Transactional
	public Program createProgramFromApplication(LocutorApplication application, User owner) {
		Program program = new Program();
		program.setOwner(owner);
		program.setTitle(application.getProjectName());
		program.setDescription(application.getDescription());
		program.setStatus(ProgramStatus.DRAFT);
		program.setDefaultStreamMode(StreamMode.AUDIO);
		return programRepository.save(program);
	}
}

