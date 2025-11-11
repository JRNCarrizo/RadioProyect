package com.radio.proyectoradio.repository.live;

import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.radio.proyectoradio.domain.live.LiveMessage;

public interface LiveMessageRepository extends JpaRepository<LiveMessage, Long> {

	List<LiveMessage> findTop50ByVisibleTrueOrderByCreatedAtDesc();

	List<LiveMessage> findBySessionIdAndVisibleTrueOrderByCreatedAtAsc(Long sessionId);

	@Query("select m from LiveMessage m where m.visible = true and m.createdAt > :since order by m.createdAt asc")
	List<LiveMessage> findRecentVisibleMessages(OffsetDateTime since);

	List<LiveMessage> findTop200ByOrderByCreatedAtDesc();

	long countByCreatedAtAfter(OffsetDateTime since);
}

