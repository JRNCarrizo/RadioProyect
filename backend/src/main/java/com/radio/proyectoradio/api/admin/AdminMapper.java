package com.radio.proyectoradio.api.admin;

import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.radio.proyectoradio.api.admin.dto.ProgramSummary;
import com.radio.proyectoradio.api.admin.dto.ScheduleSlotSummary;
import com.radio.proyectoradio.api.admin.dto.UserSummary;
import com.radio.proyectoradio.domain.program.ScheduleSlot;
import com.radio.proyectoradio.domain.user.User;

@Component
public class AdminMapper {

	public UserSummary toUserSummary(User user) {
		Set<String> roles = user.getRoles().stream()
				.map(role -> role.getName().name())
				.collect(Collectors.toSet());

		return new UserSummary(
				user.getId(),
				user.getEmail(),
				user.getDisplayName(),
				user.getPhone(),
				roles,
				user.getStatus().name(),
				user.getCreatedAt()
		);
	}

	public ProgramSummary toProgramSummary(com.radio.proyectoradio.domain.program.Program program) {
		return new ProgramSummary(
				program.getId(),
				program.getTitle(),
				program.getDescription(),
				program.getOwner().getDisplayName(),
				program.getStatus(),
				program.getDefaultStreamMode(),
				program.getCreatedAt()
		);
	}

	public ScheduleSlotSummary toSlotSummary(ScheduleSlot slot) {
		return new ScheduleSlotSummary(
				slot.getId(),
				slot.getProgram().getId(),
				slot.getProgram().getTitle(),
				slot.getStartTime(),
				slot.getEndTime(),
				slot.getStatus(),
				slot.resolveStreamMode()
		);
	}
}

