package com.radio.proyectoradio.repository.apply;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.radio.proyectoradio.domain.apply.LocutorApplication;
import com.radio.proyectoradio.domain.apply.LocutorApplicationStatus;

public interface LocutorApplicationRepository extends JpaRepository<LocutorApplication, Long> {

	List<LocutorApplication> findByStatusOrderByCreatedAtAsc(LocutorApplicationStatus status);
}

