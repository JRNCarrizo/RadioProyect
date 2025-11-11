package com.radio.proyectoradio.api.admin;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.radio.proyectoradio.api.admin.dto.CreateLocutorRequest;
import com.radio.proyectoradio.api.admin.dto.CreateProgramRequest;
import com.radio.proyectoradio.api.admin.dto.CreateScheduleSlotRequest;
import com.radio.proyectoradio.api.admin.dto.ProgramSummary;
import com.radio.proyectoradio.api.admin.dto.ScheduleSlotSummary;
import com.radio.proyectoradio.api.admin.dto.UserSummary;
import com.radio.proyectoradio.domain.program.Program;
import com.radio.proyectoradio.domain.program.ScheduleSlot;
import com.radio.proyectoradio.domain.user.RoleName;
import com.radio.proyectoradio.domain.user.User;
import com.radio.proyectoradio.service.program.ProgramService;
import com.radio.proyectoradio.service.user.UserService;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

	private final UserService userService;
	private final ProgramService programService;
	private final AdminMapper mapper;

	public AdminController(
			UserService userService,
			ProgramService programService,
			AdminMapper mapper
	) {
		this.userService = userService;
		this.programService = programService;
		this.mapper = mapper;
	}

	@PostMapping("/locutors")
	public ResponseEntity<UserSummary> createLocutor(@Validated @RequestBody CreateLocutorRequest request) {
		User created = userService.createLocutor(request);
		return ResponseEntity
				.created(URI.create("/api/admin/locutors/" + created.getId()))
				.body(mapper.toUserSummary(created));
	}

	@GetMapping("/locutors")
	public List<UserSummary> listLocutors() {
		return userService.findAllByRole(RoleName.LOCUTOR).stream()
				.map(mapper::toUserSummary)
				.toList();
	}

	@PostMapping("/programs")
	public ResponseEntity<ProgramSummary> createProgram(@Validated @RequestBody CreateProgramRequest request) {
		Program program = programService.createProgram(request);
		return ResponseEntity
				.created(URI.create("/api/admin/programs/" + program.getId()))
				.body(mapper.toProgramSummary(program));
	}

	@GetMapping("/programs")
	public List<ProgramSummary> listPrograms() {
		return programService.listPrograms().stream()
				.map(mapper::toProgramSummary)
				.toList();
	}

	@PostMapping("/schedule/slots")
	public ResponseEntity<ScheduleSlotSummary> createSlot(
			@Validated @RequestBody CreateScheduleSlotRequest request
	) {
		ScheduleSlot slot = programService.createSlot(request);
		return ResponseEntity
				.created(URI.create("/api/admin/schedule/slots/" + slot.getId()))
				.body(mapper.toSlotSummary(slot));
	}

	@GetMapping("/programs/{programId}/slots")
	public List<ScheduleSlotSummary> listSlots(@PathVariable Long programId) {
		return programService.listSlotsByProgram(programId).stream()
				.map(mapper::toSlotSummary)
				.toList();
	}
}

