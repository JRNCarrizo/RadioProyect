package com.radio.proyectoradio.domain.apply;

import java.time.OffsetDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "locutor_applications")
public class LocutorApplication {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "applicant_name", nullable = false, length = 120)
	private String applicantName;

	@Column(name = "email", nullable = false, length = 150)
	private String email;

	@Column(name = "phone", length = 40)
	private String phone;

	@Column(name = "project_name", nullable = false, length = 160)
	private String projectName;

	@Column(name = "description", length = 2000)
	private String description;

	@Column(name = "audience", length = 1000)
	private String audience;

	@Column(name = "demo_url", length = 255)
	private String demoUrl;

	@Column(name = "social_links", length = 1000)
	private String socialLinks;

	@Column(name = "experience", length = 1500)
	private String experience;

	@Enumerated(EnumType.STRING)
	@Column(name = "status", nullable = false, length = 32)
	private LocutorApplicationStatus status = LocutorApplicationStatus.PENDING;

	@Column(name = "admin_notes", length = 1500)
	private String adminNotes;

	@Column(name = "processed_by_user_id")
	private Long processedByUserId;

	@Column(name = "processed_at")
	private OffsetDateTime processedAt;

	@Column(name = "created_user_id")
	private Long createdUserId;

	@Column(name = "created_program_id")
	private Long createdProgramId;

	@CreationTimestamp
	@Column(name = "created_at", nullable = false, updatable = false)
	private OffsetDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private OffsetDateTime updatedAt;
}

