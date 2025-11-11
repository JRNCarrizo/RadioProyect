package com.radio.proyectoradio.api.locutor;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.radio.proyectoradio.api.admin.AdminMapper;
import com.radio.proyectoradio.api.admin.dto.ProgramSummary;
import com.radio.proyectoradio.api.admin.dto.ScheduleSlotSummary;
import com.radio.proyectoradio.api.locutor.dto.FinishLiveSessionRequest;
import com.radio.proyectoradio.api.locutor.dto.LiveSessionSummary;
import com.radio.proyectoradio.api.locutor.dto.StartLiveSessionRequest;
import com.radio.proyectoradio.service.live.LiveSessionService;
import com.radio.proyectoradio.service.program.ProgramService;

@RestController
@RequestMapping("/api/locutor")
public class LocutorController {

	private final ProgramService programService;
	private final LiveSessionService liveSessionService;
	private final AdminMapper adminMapper;
	private final LocutorMapper locutorMapper;

	public LocutorController(
			ProgramService programService,
			LiveSessionService liveSessionService,
			AdminMapper adminMapper,
			LocutorMapper locutorMapper
	) {
		this.programService = programService;
		this.liveSessionService = liveSessionService;
		this.adminMapper = adminMapper;
		this.locutorMapper = locutorMapper;
	}

	@GetMapping("/{locutorId}/programs")
	public List<ProgramSummary> listPrograms(@PathVariable Long locutorId) {
		return programService.listProgramsByOwner(locutorId).stream()
				.map(adminMapper::toProgramSummary)
				.toList();
	}

	@GetMapping("/{locutorId}/schedule")
	public List<ScheduleSlotSummary> listSchedule(@PathVariable Long locutorId) {
		return programService.listSlotsByOwner(locutorId).stream()
				.map(adminMapper::toSlotSummary)
				.toList();
	}

	@PostMapping("/live/start")
	public ResponseEntity<LiveSessionSummary> startSession(
			@Validated @RequestBody StartLiveSessionRequest request
	) {
		return ResponseEntity.ok(
				locutorMapper.toSummary(liveSessionService.startSession(request))
		);
	}

	@PostMapping("/live/finish")
	public ResponseEntity<LiveSessionSummary> finishSession(
			@Validated @RequestBody FinishLiveSessionRequest request
	) {
		return ResponseEntity.ok(
				locutorMapper.toSummary(liveSessionService.finishSession(request))
		);
	}
}

