package com.radio.proyectoradio.repository.user;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.radio.proyectoradio.domain.user.Role;
import com.radio.proyectoradio.domain.user.RoleName;

public interface RoleRepository extends JpaRepository<Role, Long> {
	Optional<Role> findByName(RoleName name);

	boolean existsByName(RoleName name);
}

