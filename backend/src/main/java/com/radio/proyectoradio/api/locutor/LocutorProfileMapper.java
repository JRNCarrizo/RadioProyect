package com.radio.proyectoradio.api.locutor;

import org.springframework.stereotype.Component;

import com.radio.proyectoradio.api.locutor.dto.LocutorProfileResponse;
import com.radio.proyectoradio.domain.user.User;

@Component
public class LocutorProfileMapper {

	public LocutorProfileResponse toResponse(User user) {
		return new LocutorProfileResponse(
				user.getId(),
				user.getEmail(),
				user.getDisplayName(),
				user.getBio(),
				user.getAvatarUrl(),
				user.getPhone(),
				user.getWebsiteUrl(),
				user.getInstagramHandle(),
				user.getTwitterHandle(),
				user.getYoutubeChannel()
		);
	}
}

