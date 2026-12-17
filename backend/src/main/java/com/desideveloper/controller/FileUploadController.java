package com.desideveloper.controller;

import lombok.extern.slf4j.Slf4j;

import java.io.IOException;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@Slf4j
@CrossOrigin(origins = "*")
public class FileUploadController {

  @PostMapping("/upload")
  public ResponseEntity<String> uploadFile(@RequestParam("file") MultipartFile file) {
    if (file.isEmpty()) {
      log.warn("Upload failed: received an empty file");
      return ResponseEntity.badRequest().body("Please select a file to upload.");
    }

    String fileName = file.getOriginalFilename();

    log.info("Successfully received file: {} ({} bytes)", fileName, file.getSize());

    // Return just the filename (or your message) as a String
    return ResponseEntity.ok(fileName);
  }
}
