package com.radio.proyectoradio.api.apply;

import org.springframework.stereotype.Component;

import com.radio.proyectoradio.api.apply.dto.LocutorApplicationResponse;
import com.radio.proyectoradio.domain.apply.LocutorApplication;

@Component
public class LocutorApplicationMapper {

	public LocutorApplicationResponse toResponse(LocutorApplication application) {
		return new LocutorApplicationResponse(
				application.getId(),
				application.getApplicantName(),
				application.getEmail(),
				application.getPhone(),
				application.getProjectName(),
				application.getDescription(),
				application.getAudience(),
				application.getDemoUrl(),
				application.getSocialLinks(),
				application.getExperience(),
				application.getStatus(),
				application.getAdminNotes(),
				application.getProcessedByUserId(),
				application.getProcessedAt(),
				application.getCreatedUserId(),
				application.getCreatedProgramId(),
				application.getCreatedAt()
		);
	}
}

