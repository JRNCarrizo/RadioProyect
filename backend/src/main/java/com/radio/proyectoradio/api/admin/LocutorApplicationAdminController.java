package com.radio.proyectoradio.api.admin;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.radio.proyectoradio.api.apply.LocutorApplicationMapper;
import com.radio.proyectoradio.api.apply.dto.DecideLocutorApplicationRequest;
import com.radio.proyectoradio.api.apply.dto.LocutorApplicationResponse;
import com.radio.proyectoradio.domain.apply.LocutorApplicationStatus;
import com.radio.proyectoradio.domain.user.User;
import com.radio.proyectoradio.service.apply.LocutorApplicationService;
import com.radio.proyectoradio.service.user.UserService;

@RestController
@RequestMapping("/api/admin/locutor-applications")
public class LocutorApplicationAdminController {

	private final LocutorApplicationService service;
	private final LocutorApplicationMapper mapper;
	private final UserService userService;

	public LocutorApplicationAdminController(
			LocutorApplicationService service,
			LocutorApplicationMapper mapper,
			UserService userService
	) {
		this.service = service;
		this.mapper = mapper;
		this.userService = userService;
	}

	@GetMapping
	public List<LocutorApplicationResponse> list(@RequestParam(value = "status", required = false) LocutorApplicationStatus status) {
		return (status != null ? service.listByStatus(status) : service.listAll()).stream()
				.map(mapper::toResponse)
				.toList();
	}

	@PatchMapping("/{id}/decide")
	public ResponseEntity<LocutorApplicationResponse> decide(
			@PathVariable Long id,
			@Validated @RequestBody DecideLocutorApplicationRequest request,
			Authentication authentication
	) {
		Long processedById = null;
		if (authentication != null && authentication.getName() != null) {
			User user = userService.getByEmail(authentication.getName());
			processedById = user.getId();
		}
		return ResponseEntity.ok(mapper.toResponse(service.decide(id, request, processedById)));
	}
}

