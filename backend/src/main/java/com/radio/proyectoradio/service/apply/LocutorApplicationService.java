package com.radio.proyectoradio.service.apply;

import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.radio.proyectoradio.api.apply.dto.CreateLocutorApplicationRequest;
import com.radio.proyectoradio.api.apply.dto.DecideLocutorApplicationRequest;
import com.radio.proyectoradio.common.exception.NotFoundException;
import com.radio.proyectoradio.domain.apply.LocutorApplication;
import com.radio.proyectoradio.domain.apply.LocutorApplicationStatus;
import com.radio.proyectoradio.domain.program.Program;
import com.radio.proyectoradio.domain.user.User;
import com.radio.proyectoradio.repository.apply.LocutorApplicationRepository;
import com.radio.proyectoradio.service.program.ProgramService;
import com.radio.proyectoradio.service.user.UserService;

@Service
public class LocutorApplicationService {

	private final LocutorApplicationRepository repository;
	private final UserService userService;
	private final ProgramService programService;

	public LocutorApplicationService(
			LocutorApplicationRepository repository,
			UserService userService,
			ProgramService programService
	) {
		this.repository = repository;
		this.userService = userService;
		this.programService = programService;
	}

	@Transactional
	public LocutorApplication submit(CreateLocutorApplicationRequest request) {
		LocutorApplication application = new LocutorApplication();
		application.setApplicantName(request.applicantName());
		application.setEmail(request.email());
		application.setPhone(request.phone());
		application.setProjectName(request.projectName());
		application.setDescription(request.description());
		application.setAudience(request.audience());
		application.setDemoUrl(request.demoUrl());
		application.setSocialLinks(request.socialLinks());
		application.setExperience(request.experience());
		return repository.save(application);
	}

	@Transactional(readOnly = true)
	public List<LocutorApplication> listAll() {
		return repository.findAll();
	}

	@Transactional(readOnly = true)
	public List<LocutorApplication> listByStatus(LocutorApplicationStatus status) {
		return repository.findByStatusOrderByCreatedAtAsc(status);
	}

	@Transactional
	public LocutorApplication decide(Long id, DecideLocutorApplicationRequest request, Long processedByUserId) {
		LocutorApplication application = repository.findById(id)
				.orElseThrow(() -> new NotFoundException("Solicitud no encontrada"));

		application.setStatus(request.status());
		application.setAdminNotes(request.adminNotes());
		application.setProcessedAt(OffsetDateTime.now());
		application.setProcessedByUserId(processedByUserId);

		if (request.status() == LocutorApplicationStatus.APPROVED && application.getCreatedUserId() == null) {
			User locutor = userService.createLocutorFromApplication(application);
			Program program = programService.createProgramFromApplication(application, locutor);
			application.setCreatedUserId(locutor.getId());
			application.setCreatedProgramId(program.getId());
		}

		return repository.save(application);
	}
}

