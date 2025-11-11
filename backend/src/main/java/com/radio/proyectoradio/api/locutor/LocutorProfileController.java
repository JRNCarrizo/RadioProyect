package com.radio.proyectoradio.api.locutor;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.radio.proyectoradio.api.locutor.dto.LocutorProfileResponse;
import com.radio.proyectoradio.api.locutor.dto.UpdateLocutorProfileRequest;
import com.radio.proyectoradio.config.security.UserPrincipal;
import com.radio.proyectoradio.service.user.UserService;

@RestController
@RequestMapping("/api/locutor/profile")
public class LocutorProfileController {

	private final UserService userService;
	private final LocutorProfileMapper mapper;

	public LocutorProfileController(UserService userService, LocutorProfileMapper mapper) {
		this.userService = userService;
		this.mapper = mapper;
	}

	@GetMapping
	public LocutorProfileResponse getProfile() {
		UserPrincipal principal = currentPrincipal();
		return mapper.toResponse(userService.getById(principal.getUser().getId()));
	}

	@PutMapping
	public LocutorProfileResponse updateProfile(@Validated @RequestBody UpdateLocutorProfileRequest request) {
		UserPrincipal principal = currentPrincipal();
		return mapper.toResponse(userService.updateProfile(principal.getUser().getId(), request));
	}

	private UserPrincipal currentPrincipal() {
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
		return (UserPrincipal) authentication.getPrincipal();
	}
}

