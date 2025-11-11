package com.radio.proyectoradio.api.auth;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Set;

import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.radio.proyectoradio.api.auth.dto.AuthRequest;
import com.radio.proyectoradio.api.auth.dto.AuthResponse;
import com.radio.proyectoradio.api.auth.dto.AuthenticatedUser;
import com.radio.proyectoradio.config.security.JwtService;
import com.radio.proyectoradio.config.security.UserPrincipal;
import com.radio.proyectoradio.domain.user.User;
import com.radio.proyectoradio.service.user.UserService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

	private final AuthenticationManager authenticationManager;
	private final JwtService jwtService;
	private final UserService userService;

	public AuthController(AuthenticationManager authenticationManager, JwtService jwtService, UserService userService) {
		this.authenticationManager = authenticationManager;
		this.jwtService = jwtService;
		this.userService = userService;
	}

	@PostMapping("/login")
	public ResponseEntity<AuthResponse> login(@Validated @RequestBody AuthRequest request) {
		Authentication authentication = authenticationManager.authenticate(
				new UsernamePasswordAuthenticationToken(request.email(), request.password())
		);

		UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
		User user = principal.getUser();

		String token = jwtService.generateToken(user);
		OffsetDateTime expiresAt = OffsetDateTime.ofInstant(jwtService.calculateExpirationInstant(), ZoneOffset.UTC);

		return ResponseEntity.ok(
				AuthResponse.bearer(token, expiresAt, toAuthenticatedUser(user))
		);
	}

	@GetMapping("/me")
	public AuthenticatedUser me(@AuthenticationPrincipal UserDetails principal) {
		if (principal instanceof UserPrincipal userPrincipal) {
			return toAuthenticatedUser(userPrincipal.getUser());
		}

		User user = userService.getByEmail(principal.getUsername());
		return toAuthenticatedUser(user);
	}

	private AuthenticatedUser toAuthenticatedUser(User user) {
		Set<String> roles = user.getRoles().stream()
				.map(role -> role.getName().name())
				.collect(java.util.stream.Collectors.toSet());

		return new AuthenticatedUser(
				user.getId(),
				user.getEmail(),
				user.getDisplayName(),
				roles
		);
	}
}

