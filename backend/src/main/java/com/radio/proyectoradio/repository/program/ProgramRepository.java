package com.radio.proyectoradio.repository.program;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.radio.proyectoradio.domain.program.Program;
import com.radio.proyectoradio.domain.user.User;

public interface ProgramRepository extends JpaRepository<Program, Long> {

	List<Program> findByOwner(User owner);
}

