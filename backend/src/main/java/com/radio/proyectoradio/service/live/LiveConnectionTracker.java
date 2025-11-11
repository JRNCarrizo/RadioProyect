package com.radio.proyectoradio.service.live;

import java.util.Collections;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

@Component
public class LiveConnectionTracker {

	private final Set<String> activeSessions = Collections.newSetFromMap(new ConcurrentHashMap<>());

	@EventListener
	public void handleConnect(SessionConnectEvent event) {
		String sessionId = StompHeaderAccessor.wrap(event.getMessage()).getSessionId();
		if (sessionId != null) {
			activeSessions.add(sessionId);
		}
	}

	@EventListener
	public void handleDisconnect(SessionDisconnectEvent event) {
		String sessionId = StompHeaderAccessor.wrap(event.getMessage()).getSessionId();
		if (sessionId != null) {
			activeSessions.remove(sessionId);
		}
	}

	public int getActiveConnections() {
		return activeSessions.size();
	}
}

