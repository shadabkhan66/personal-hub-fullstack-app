package com.desideveloper.controller;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.desideveloper.service.TranscriptionService;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/audio")
@CrossOrigin(origins = "*")
@Slf4j
public class AudioController {

  private static final String UPLOAD_DIR = "./audio";

  @Autowired
  private TranscriptionService transcriptionService;

  @PostMapping("/upload")
  public ResponseEntity<Map<String, String>> handleAudioUpload(@RequestParam("file") MultipartFile file) {
    if (file.isEmpty()) {
      return ResponseEntity.badRequest().body(Map.of("error", "Empty audio file"));
    }

    // Optional: Validate that the uploaded file is actually an audio file
    String contentType = file.getContentType();
    if (contentType == null || !contentType.startsWith("audio/")) {
      return ResponseEntity.badRequest().body(Map.of("error", "Invalid file type. Only audio files are allowed."));
    }

    Path targetPath = null;
    try {
      // 1. Ensure the upload directory exists
      Path uploadPath = Paths.get(UPLOAD_DIR);
      if (!Files.exists(uploadPath)) {
        Files.createDirectories(uploadPath);
      }

      // 2. Sanitize filename and add a UUID to prevent overwrites & path traversal
      String originalFilename = StringUtils.cleanPath(
          file.getOriginalFilename() != null ? file.getOriginalFilename() : "recording.webm");

      String safeFilename = UUID.randomUUID() + "_" + Paths.get(originalFilename).getFileName().toString();
      targetPath = uploadPath.resolve(safeFilename);

      // 3. Stream the file to disk instead of loading all bytes into memory
      try (InputStream inputStream = file.getInputStream()) {
        Files.copy(inputStream, targetPath, StandardCopyOption.REPLACE_EXISTING);
      }

      String text = null;
      try {
        text = transcriptionService.transcribe(targetPath);
      } catch (Exception e) {
        log.error("Audio processing failed", e);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
            Map.of("error", "Failed to process audio: " + e.getMessage()));
      }

      // Optional: Delete raw audio after transcribing if you don't need to keep
      // recordings
      // Files.deleteIfExists(targetPath);

      log.info("Received audio: {} ({} bytes) saved to {}", safeFilename, file.getSize(), targetPath);
      log.info("Transcripted audio: {} ", text);
      return ResponseEntity.ok(Map.of(
          "Meassage01", "Audio received successfully: " + safeFilename,
          "Meassage02", "Transcripted successfully: " + text

      ));

    } catch (IOException e) {
      log.error("Failed to store audio file: {}", file.getOriginalFilename(), e);
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
          .body(Map.of("error", "Failed to save audio file on the server."));
    }

  }
}
