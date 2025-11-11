package com.radio.proyectoradio.config.storage;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
@ConfigurationProperties(prefix = "app.media")
public class MediaStorageProperties {

	/**
	 * Base path where media files will be stored.
	 */
	private String storagePath = "uploads";

	public String getStoragePath() {
		return storagePath;
	}

	public void setStoragePath(String storagePath) {
		if (StringUtils.hasText(storagePath)) {
			this.storagePath = storagePath;
		}
	}
}

