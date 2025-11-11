package com.radio.proyectoradio.service.user;

import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.radio.proyectoradio.api.admin.dto.CreateLocutorRequest;
import com.radio.proyectoradio.api.locutor.dto.UpdateLocutorProfileRequest;
import com.radio.proyectoradio.common.exception.BusinessException;
import com.radio.proyectoradio.common.exception.NotFoundException;
import com.radio.proyectoradio.domain.apply.LocutorApplication;
import com.radio.proyectoradio.domain.user.Role;
import com.radio.proyectoradio.domain.user.RoleName;
import com.radio.proyectoradio.domain.user.User;
import com.radio.proyectoradio.domain.user.UserStatus;
import com.radio.proyectoradio.repository.user.RoleRepository;
import com.radio.proyectoradio.repository.user.UserRepository;

@Service
public class UserService {

	private final UserRepository userRepository;
	private final RoleRepository roleRepository;
	private final PasswordEncoder passwordEncoder;

	public UserService(
			UserRepository userRepository,
			RoleRepository roleRepository,
			PasswordEncoder passwordEncoder
	) {
		this.userRepository = userRepository;
		this.roleRepository = roleRepository;
		this.passwordEncoder = passwordEncoder;
	}

	@Transactional
	public User createLocutor(CreateLocutorRequest request) {
		if (userRepository.existsByEmail(request.email())) {
			throw new BusinessException("Ya existe un usuario con ese email");
		}

		Role locutorRole = roleRepository.findByName(RoleName.LOCUTOR)
				.orElseThrow(() -> new NotFoundException("Rol LOCUTOR no configurado"));

		User user = new User();
		user.setEmail(request.email());
		user.setDisplayName(request.displayName());
		user.setPasswordHash(passwordEncoder.encode(request.password()));
		user.setPhone(request.phone());
		user.setStatus(UserStatus.ACTIVE);
		user.addRole(locutorRole);

		return userRepository.save(user);
	}

	@Transactional(readOnly = true)
	public Set<User> findAllByRole(RoleName roleName) {
		return userRepository.findAllByRoles_Name(roleName).stream()
				.collect(Collectors.toSet());
	}

	@Transactional(readOnly = true)
	public User getById(Long id) {
		return userRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("Usuario no encontrado"));
	}

	@Transactional(readOnly = true)
	public User getByEmail(String email) {
		return userRepository.findByEmail(email)
				.orElseThrow(() -> new NotFoundException("Usuario no encontrado"));
	}

	@Transactional
	public User updateProfile(Long userId, UpdateLocutorProfileRequest request) {
		User user = getById(userId);
		user.setDisplayName(request.displayName());
		user.setBio(request.bio());
		user.setPhone(request.phone());
		user.setWebsiteUrl(request.websiteUrl());
		user.setInstagramHandle(request.instagramHandle());
		user.setTwitterHandle(request.twitterHandle());
		user.setYoutubeChannel(request.youtubeChannel());
		user.setAvatarUrl(request.avatarUrl());
		return userRepository.save(user);
	}

	@Transactional
	public User createLocutorFromApplication(LocutorApplication application) {
		Role locutorRole = roleRepository.findByName(RoleName.LOCUTOR)
				.orElseThrow(() -> new NotFoundException("Rol LOCUTOR no configurado"));

		Optional<User> existing = userRepository.findByEmail(application.getEmail());
		if (existing.isPresent()) {
			User user = existing.get();
			if (user.getRoles().stream().noneMatch(role -> role.getName() == RoleName.LOCUTOR)) {
				user.addRole(locutorRole);
			}
			if (user.getDisplayName() == null || user.getDisplayName().isBlank()) {
				user.setDisplayName(application.getApplicantName());
			}
			if (user.getPhone() == null || user.getPhone().isBlank()) {
				user.setPhone(application.getPhone());
			}
			return userRepository.save(user);
		}

		User user = new User();
		user.setEmail(application.getEmail());
		user.setDisplayName(application.getApplicantName());
		user.setPhone(application.getPhone());
		user.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));
		user.setStatus(UserStatus.ACTIVE);
		user.addRole(locutorRole);
		return userRepository.save(user);
	}
}

