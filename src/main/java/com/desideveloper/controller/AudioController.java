
package com.desideveloper.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/audio")
@CrossOrigin(origins = "*") // Allow your React dev server
@Slf4j
public class AudioController {

  @PostMapping("/upload")
  public ResponseEntity<String> handleAudioUpload(@RequestParam("file") MultipartFile file) {
    if (file.isEmpty()) {
      return ResponseEntity.badRequest().body("Empty audio file");
    }

    // You can now read file.getBytes(), save it to disk, or send it to Whisper/STT
    log.info("Received audio: {} ( {}) bytes)", file.getOriginalFilename(), file.getSize());

    return ResponseEntity.ok("Audio received successfully");
  }
}
