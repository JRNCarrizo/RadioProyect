package com.radio.proyectoradio.api.publicview;

import java.time.OffsetDateTime;
import java.util.Comparator;
import java.util.List;

import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.radio.proyectoradio.api.admin.dto.ProgramSummary;
import com.radio.proyectoradio.api.live.LiveMessageMapper;
import com.radio.proyectoradio.api.live.dto.LiveMessageResponse;
import com.radio.proyectoradio.api.publicview.dto.CreateLiveMessageRequest;
import com.radio.proyectoradio.api.publicview.dto.PublicLocutorDetailResponse;
import com.radio.proyectoradio.api.publicview.dto.PublicOverviewResponse;
import com.radio.proyectoradio.api.publicview.dto.PublicProgramDetailResponse;
import com.radio.proyectoradio.api.publicview.dto.PublicScheduleItem;
import com.radio.proyectoradio.domain.live.LiveMessage;
import com.radio.proyectoradio.domain.program.Program;
import com.radio.proyectoradio.domain.program.ScheduleSlot;
import com.radio.proyectoradio.domain.user.User;
import com.radio.proyectoradio.service.live.LiveMessageService;
import com.radio.proyectoradio.service.program.ProgramService;
import com.radio.proyectoradio.service.user.UserService;

@RestController
@RequestMapping("/api/public")
public class PublicController {

	private final ProgramService programService;
	private final PublicMapper mapper;
	private final LiveMessageService liveMessageService;
	private final LiveMessageMapper messageMapper;
	private final UserService userService;

	public PublicController(
			ProgramService programService,
			PublicMapper mapper,
			LiveMessageService liveMessageService,
			LiveMessageMapper messageMapper,
			UserService userService
	) {
		this.programService = programService;
		this.mapper = mapper;
		this.liveMessageService = liveMessageService;
		this.messageMapper = messageMapper;
		this.userService = userService;
	}

	@GetMapping("/programs")
	public List<ProgramSummary> listPrograms() {
		List<Program> programs = programService.listPrograms();
		return mapper.toProgramSummaries(programs);
	}

	@GetMapping("/programs/{programId}")
	public PublicProgramDetailResponse getProgramDetail(@PathVariable Long programId) {
		Program program = programService.getProgram(programId);
		ScheduleSlot currentSlot = programService.findCurrentSlotForProgram(programId);
		List<ScheduleSlot> upcoming = programService.listUpcomingSlotsByProgram(programId, 10);
		List<LiveMessageResponse> recentMessages = liveMessageService.listLatest(20).stream()
				.map(messageMapper::toResponse)
				.toList();
		return mapper.toProgramDetail(program, currentSlot, upcoming, recentMessages);
	}

	@GetMapping("/locutors/{locutorId}")
	public PublicLocutorDetailResponse getLocutorDetail(@PathVariable Long locutorId) {
		User locutor = userService.getById(locutorId);
		List<Program> programs = programService.listProgramsByOwner(locutorId);
		List<ScheduleSlot> upcoming = programService.listSlotsByOwner(locutorId).stream()
				.filter(slot -> slot.getEndTime().isAfter(OffsetDateTime.now()))
				.sorted(Comparator.comparing(ScheduleSlot::getStartTime))
				.limit(12)
				.toList();
		return mapper.toLocutorDetail(locutor, programs, upcoming);
	}

	@GetMapping("/overview")
	public PublicOverviewResponse overview() {
		List<Program> programs = programService.listPrograms();
		List<ProgramSummary> programSummaries = mapper.toProgramSummaries(programs);

		ScheduleSlot currentSlot = programService.findCurrentSlot();
		PublicScheduleItem currentScheduleItem = currentSlot != null ? mapper.toScheduleItem(currentSlot) : null;
		ProgramSummary currentProgram = currentSlot != null ? mapper.toProgramSummary(currentSlot.getProgram()) : null;

		List<ScheduleSlot> upcomingSlots = programService.listUpcomingSlots(12);
		if (currentSlot != null) {
			upcomingSlots = upcomingSlots.stream()
					.filter(slot -> !slot.getId().equals(currentSlot.getId()))
					.toList();
		}

		List<PublicScheduleItem> upcoming = upcomingSlots.stream()
				.map(mapper::toScheduleItem)
				.toList();

		List<LiveMessageResponse> messages = liveMessageService == null ? List.of()
				: liveMessageService.listLatest(30).stream()
						.map(messageMapper::toResponse)
						.toList();

		return new PublicOverviewResponse(currentProgram, currentScheduleItem, programSummaries, upcoming, messages);
	}

	@GetMapping("/live/messages")
	public List<LiveMessageResponse> listMessages(@RequestParam(value = "since", required = false) OffsetDateTime since) {
		List<LiveMessage> messages = since != null
				? liveMessageService.listSince(since)
				: liveMessageService.listLatest(50);
		return messages.stream()
				.map(messageMapper::toResponse)
				.toList();
	}

	@PostMapping("/live/messages")
	public LiveMessageResponse postMessage(@Validated @RequestBody CreateLiveMessageRequest request) {
		LiveMessage message = liveMessageService.postMessage(null, request.nickname(), request.message(), request.sessionId());
		return messageMapper.toResponse(message);
	}
}

