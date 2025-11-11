package com.radio.proyectoradio.repository.media;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.radio.proyectoradio.domain.media.MediaAsset;
import com.radio.proyectoradio.domain.program.Program;
import com.radio.proyectoradio.domain.user.User;

public interface MediaAssetRepository extends JpaRepository<MediaAsset, Long> {

	List<MediaAsset> findByOwner(User owner);

	List<MediaAsset> findByProgram(Program program);
}

