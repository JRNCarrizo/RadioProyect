package com.radio.proyectoradio.service.media;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.radio.proyectoradio.common.exception.BusinessException;
import com.radio.proyectoradio.config.storage.MediaStorageProperties;

@Service
public class MediaStorageService {

	private final Path storageLocation;

	public MediaStorageService(MediaStorageProperties properties) {
		this.storageLocation = Paths.get(properties.getStoragePath())
				.toAbsolutePath()
				.normalize();

		try {
			Files.createDirectories(this.storageLocation);
		}
		catch (IOException ex) {
			throw new BusinessException("No se pudo inicializar el directorio de almacenamiento de media");
		}
	}

	public String store(MultipartFile file) {
		if (file.isEmpty()) {
			throw new BusinessException("El archivo no puede estar vacío");
		}

		String originalFilename = file.getOriginalFilename();
		String cleanFilename = originalFilename != null ? originalFilename.replaceAll("[^a-zA-Z0-9\\.\\-]", "_") : "media";
		String storedFilename = UUID.randomUUID() + "_" + cleanFilename;

		Path targetLocation = storageLocation.resolve(storedFilename);

		try {
			Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);
			return storedFilename;
		}
		catch (IOException ex) {
			throw new BusinessException("No se pudo almacenar el archivo. Intente nuevamente");
		}
	}

	public void delete(String storedFilename) {
		if (storedFilename == null) {
			return;
		}

		Path filePath = storageLocation.resolve(storedFilename).normalize();
		try {
			Files.deleteIfExists(filePath);
		}
		catch (IOException ex) {
			throw new BusinessException("No se pudo eliminar el archivo de media");
		}
	}

	public String getPublicUrl(String storedFilename) {
		if (storedFilename == null) {
			return null;
		}
		return "/media/" + storedFilename;
	}

	public Path getStorageLocation() {
		return storageLocation;
	}
}

