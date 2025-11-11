package com.radio.proyectoradio.domain.media;

import java.time.OffsetDateTime;

import com.radio.proyectoradio.domain.program.Program;
import com.radio.proyectoradio.domain.user.User;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import org.hibernate.annotations.CreationTimestamp;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "media_assets")
public class MediaAsset {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "owner_id", nullable = false)
	private User owner;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "program_id")
	private Program program;

	@Enumerated(EnumType.STRING)
	@Column(name = "type", nullable = false, length = 16)
	private MediaType type = MediaType.AUDIO;

	@Column(name = "file_name", nullable = false)
	private String fileName;

	@Column(name = "storage_path", nullable = false)
	private String storagePath;

	@Column(name = "duration_seconds")
	private Integer durationSeconds;

	@Column(name = "bitrate")
	private Integer bitrate;

	@Column(name = "format", length = 32)
	private String format;

	@Column(name = "thumbnail_url")
	private String thumbnailUrl;

	@CreationTimestamp
	@Column(name = "uploaded_at", nullable = false, updatable = false)
	private OffsetDateTime uploadedAt;
}

