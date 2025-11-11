package com.radio.proyectoradio.domain.user;

import java.time.OffsetDateTime;
import java.util.HashSet;
import java.util.Set;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "users")
public class User {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Email
	@NotBlank
	@Size(max = 150)
	@Column(name = "email", nullable = false, unique = true, length = 150)
	private String email;

	@NotBlank
	@Size(max = 120)
	@Column(name = "password_hash", nullable = false, length = 120)
	private String passwordHash;

	@NotBlank
	@Size(max = 100)
	@Column(name = "display_name", nullable = false, length = 100)
	private String displayName;

	@Enumerated(EnumType.STRING)
	@Column(name = "status", nullable = false, length = 32)
	private UserStatus status = UserStatus.PENDING;

	@Column(name = "phone", length = 30)
	private String phone;

	@Column(name = "avatar_url")
	private String avatarUrl;

	@Column(name = "bio", length = 1500)
	private String bio;

	@Column(name = "website_url", length = 255)
	private String websiteUrl;

	@Column(name = "instagram_handle", length = 120)
	private String instagramHandle;

	@Column(name = "twitter_handle", length = 120)
	private String twitterHandle;

	@Column(name = "youtube_channel", length = 255)
	private String youtubeChannel;

	@ManyToMany(fetch = FetchType.LAZY)
	@JoinTable(
			name = "user_roles",
			joinColumns = @JoinColumn(name = "user_id"),
			inverseJoinColumns = @JoinColumn(name = "role_id")
	)
	private Set<Role> roles = new HashSet<>();

	@CreationTimestamp
	@Column(name = "created_at", nullable = false, updatable = false)
	private OffsetDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private OffsetDateTime updatedAt;

	@Version
	private long version;

	public void addRole(Role role) {
		roles.add(role);
	}

	public void removeRole(Role role) {
		roles.remove(role);
	}

	public boolean isActive() {
		return this.status == UserStatus.ACTIVE;
	}

	@Override
	public String toString() {
		return "User{id=%d,email=%s}".formatted(id, email);
	}
}

