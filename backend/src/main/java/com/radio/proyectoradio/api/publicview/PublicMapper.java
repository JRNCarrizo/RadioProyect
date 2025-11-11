package com.radio.proyectoradio.api.publicview;

import java.util.List;

import org.springframework.stereotype.Component;

import com.radio.proyectoradio.api.admin.AdminMapper;
import com.radio.proyectoradio.api.admin.dto.ProgramSummary;
import com.radio.proyectoradio.api.live.dto.LiveMessageResponse;
import com.radio.proyectoradio.api.publicview.dto.PublicLocutorProfile;
import com.radio.proyectoradio.api.publicview.dto.PublicLocutorDetailResponse;
import com.radio.proyectoradio.api.publicview.dto.PublicProgramDetailResponse;
import com.radio.proyectoradio.api.publicview.dto.PublicScheduleItem;
import com.radio.proyectoradio.domain.program.Program;
import com.radio.proyectoradio.domain.program.ScheduleSlot;
import com.radio.proyectoradio.domain.user.User;

@Component
public class PublicMapper {

	private final AdminMapper adminMapper;

	public PublicMapper(AdminMapper adminMapper) {
		this.adminMapper = adminMapper;
	}

	public PublicScheduleItem toScheduleItem(ScheduleSlot slot) {
		Program program = slot.getProgram();
		return new PublicScheduleItem(
				slot.getId(),
				program.getTitle(),
				program.getOwner().getDisplayName(),
				slot.getStartTime(),
				slot.getEndTime(),
				slot.resolveStreamMode()
		);
	}

	public ProgramSummary toProgramSummary(Program program) {
		return adminMapper.toProgramSummary(program);
	}

	public List<ProgramSummary> toProgramSummaries(List<Program> programs) {
		return programs.stream().map(this::toProgramSummary).toList();
	}

	public PublicLocutorProfile toLocutorProfile(User user) {
		if (user == null) {
			return null;
		}
		return new PublicLocutorProfile(
				user.getId(),
				user.getDisplayName(),
				user.getBio(),
				user.getAvatarUrl(),
				user.getWebsiteUrl(),
				user.getInstagramHandle(),
				user.getTwitterHandle(),
				user.getYoutubeChannel()
		);
	}

	public PublicProgramDetailResponse toProgramDetail(
			Program program,
			ScheduleSlot currentSlot,
			List<ScheduleSlot> upcomingSlots,
			List<LiveMessageResponse> recentMessages
	) {
		PublicScheduleItem current = currentSlot != null ? toScheduleItem(currentSlot) : null;
		List<PublicScheduleItem> upcoming = upcomingSlots.stream()
				.filter(slot -> currentSlot == null || !slot.getId().equals(currentSlot.getId()))
				.map(this::toScheduleItem)
				.toList();

		return new PublicProgramDetailResponse(
				program.getId(),
				program.getTitle(),
				program.getDescription(),
				program.getCoverImageUrl(),
				program.getStatus(),
				program.getDefaultStreamMode(),
				toLocutorProfile(program.getOwner()),
				current,
				upcoming,
				recentMessages
		);
	}

	public PublicLocutorDetailResponse toLocutorDetail(
			User user,
			List<Program> programs,
			List<ScheduleSlot> upcomingSlots
	) {
		List<ProgramSummary> programSummaries = toProgramSummaries(programs);
		List<PublicScheduleItem> scheduleItems = upcomingSlots.stream()
				.map(this::toScheduleItem)
				.toList();
		return new PublicLocutorDetailResponse(
				toLocutorProfile(user),
				programSummaries,
				scheduleItems
		);
	}
}

