package com.radio.proyectoradio.config;

import java.util.Arrays;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import com.radio.proyectoradio.domain.user.Role;
import com.radio.proyectoradio.domain.user.RoleName;
import com.radio.proyectoradio.domain.user.User;
import com.radio.proyectoradio.domain.user.UserStatus;
import com.radio.proyectoradio.repository.user.RoleRepository;
import com.radio.proyectoradio.repository.user.UserRepository;

@Configuration
public class DataInitializer {

	@Bean
	ApplicationRunner seedData(RoleRepository roleRepository, UserRepository userRepository, PasswordEncoder passwordEncoder) {
		return args -> {
			ensureRoles(roleRepository);
			ensureAdminUser(userRepository, roleRepository, passwordEncoder);
		};
	}

	@Transactional
	void ensureRoles(RoleRepository roleRepository) {
		Arrays.stream(RoleName.values()).forEach(roleName -> {
			roleRepository.findByName(roleName)
					.orElseGet(() -> roleRepository.save(new Role(roleName, roleName.name() + " role")));
		});
	}

	@Transactional
	void ensureAdminUser(
			UserRepository userRepository,
			RoleRepository roleRepository,
			PasswordEncoder passwordEncoder
	) {
		String adminEmail = "admin@radio.local";
		if (userRepository.existsByEmail(adminEmail)) {
			return;
		}

		Role adminRole = roleRepository.findByName(RoleName.ADMIN)
				.orElseThrow(() -> new IllegalStateException("Rol ADMIN no se encuentra inicializado"));

		User admin = new User();
		admin.setEmail(adminEmail);
		admin.setDisplayName("Administrador");
		admin.setPasswordHash(passwordEncoder.encode("admin123"));
		admin.setStatus(UserStatus.ACTIVE);
		admin.addRole(adminRole);

		userRepository.save(admin);
	}
}

