package com.radio.proyectoradio.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.radio.proyectoradio.service.media.MediaStorageService;

@Configuration
public class WebConfig implements WebMvcConfigurer {

	private final MediaStorageService mediaStorageService;

	public WebConfig(MediaStorageService mediaStorageService) {
		this.mediaStorageService = mediaStorageService;
	}

	@Override
	public void addCorsMappings(CorsRegistry registry) {
		registry.addMapping("/**")
				.allowedOrigins("http://localhost:5173")
				.allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
				.allowedHeaders("*")
				.allowCredentials(true);
	}

	@Override
	public void addResourceHandlers(ResourceHandlerRegistry registry) {
		String mediaLocation = "file:" + mediaStorageService.getStorageLocation().toAbsolutePath().toString() + "/";
		registry.addResourceHandler("/media/**")
				.addResourceLocations(mediaLocation);
	}
}

