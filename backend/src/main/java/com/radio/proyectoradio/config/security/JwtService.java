package com.radio.proyectoradio.config.security;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.Map;

import org.springframework.stereotype.Component;

import com.radio.proyectoradio.domain.user.User;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jws;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Component
public class JwtService {

	private final JwtProperties properties;

	public JwtService(JwtProperties properties) {
		this.properties = properties;
	}

	public String generateToken(User user) {
		Instant now = Instant.now();
		Instant expiresAt = calculateExpirationInstant(now);

		return Jwts.builder()
				.subject(user.getId().toString())
				.issuedAt(Date.from(now))
				.expiration(Date.from(expiresAt))
				.claim("email", user.getEmail())
				.claim("displayName", user.getDisplayName())
				.claim("roles", user.getRoles().stream().map(role -> role.getName().name()).toList())
				.signWith(Keys.hmacShaKeyFor(properties.getSecret().getBytes(StandardCharsets.UTF_8)))
				.compact();
	}

	public Jws<Claims> parse(String token) {
		return Jwts.parser()
				.verifyWith(Keys.hmacShaKeyFor(properties.getSecret().getBytes(StandardCharsets.UTF_8)))
				.build()
				.parseSignedClaims(token);
	}

	public boolean isValid(String token) {
		try {
			Jws<Claims> claims = parse(token);
			return claims.getPayload().getExpiration().after(Date.from(Instant.now()));
		}
		catch (Exception ex) {
			return false;
		}
	}

	public Map<String, Object> extractClaims(String token) {
		return parse(token).getPayload();
	}

	public Instant calculateExpirationInstant() {
		return calculateExpirationInstant(Instant.now());
	}

	private Instant calculateExpirationInstant(Instant fromInstant) {
		return fromInstant.plus(properties.getExpirationMinutes(), ChronoUnit.MINUTES);
	}
}

