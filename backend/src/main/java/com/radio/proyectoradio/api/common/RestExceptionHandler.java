package com.radio.proyectoradio.api.common;

import java.time.OffsetDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.radio.proyectoradio.common.exception.BusinessException;
import com.radio.proyectoradio.common.exception.NotFoundException;

@RestControllerAdvice
public class RestExceptionHandler {

	@ExceptionHandler(NotFoundException.class)
	public ResponseEntity<SimpleErrorResponse> handleNotFound(NotFoundException exception) {
		return ResponseEntity.status(HttpStatus.NOT_FOUND)
				.body(SimpleErrorResponse.of(HttpStatus.NOT_FOUND, exception.getMessage()));
	}

	@ExceptionHandler(BusinessException.class)
	public ResponseEntity<SimpleErrorResponse> handleBusiness(BusinessException exception) {
		return ResponseEntity.badRequest()
				.body(SimpleErrorResponse.of(HttpStatus.BAD_REQUEST, exception.getMessage()));
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<SimpleErrorResponse> handleValidation(MethodArgumentNotValidException exception) {
		String message = exception.getBindingResult().getFieldErrors().stream()
				.map(this::formatFieldError)
				.findFirst()
				.orElse("Solicitud inválida");

		return ResponseEntity.badRequest()
				.body(SimpleErrorResponse.of(HttpStatus.BAD_REQUEST, message));
	}

	private String formatFieldError(FieldError error) {
		return error.getField() + ": " + error.getDefaultMessage();
	}

	public record SimpleErrorResponse(
			int status,
			String error,
			String message,
			OffsetDateTime timestamp
	) {
		public static SimpleErrorResponse of(HttpStatus status, String message) {
			return new SimpleErrorResponse(status.value(), status.getReasonPhrase(), message, OffsetDateTime.now());
		}
	}
}

