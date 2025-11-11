package com.radio.proyectoradio.api.publicview;

import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.radio.proyectoradio.api.apply.dto.CreateLocutorApplicationRequest;
import com.radio.proyectoradio.api.apply.dto.LocutorApplicationResponse;
import com.radio.proyectoradio.api.apply.LocutorApplicationMapper;
import com.radio.proyectoradio.service.apply.LocutorApplicationService;

@RestController
@RequestMapping("/api/public/locutor-applications")
public class LocutorApplicationPublicController {

	private final LocutorApplicationService service;
	private final LocutorApplicationMapper mapper;

	public LocutorApplicationPublicController(LocutorApplicationService service, LocutorApplicationMapper mapper) {
		this.service = service;
		this.mapper = mapper;
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public LocutorApplicationResponse submit(@Validated @RequestBody CreateLocutorApplicationRequest request) {
		return mapper.toResponse(service.submit(request));
	}
}

