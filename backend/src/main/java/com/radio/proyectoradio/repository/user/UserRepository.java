package com.radio.proyectoradio.repository.user;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.radio.proyectoradio.domain.user.RoleName;
import com.radio.proyectoradio.domain.user.User;

public interface UserRepository extends JpaRepository<User, Long> {

	Optional<User> findByEmail(String email);

	boolean existsByEmail(String email);

	List<User> findAllByRoles_Name(RoleName roleName);
}

