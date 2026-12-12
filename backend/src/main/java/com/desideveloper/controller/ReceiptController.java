package com.desideveloper.controller;

import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/receipts")
@Slf4j
@CrossOrigin(origins = "*")
public class ReceiptController {

  /**
   * 1. UPLOAD (Create): Accepts multipart/form-data and returns the file name
   */
  @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public ResponseEntity<String> createReceipt(@RequestParam("file") MultipartFile file) {
    if (file.isEmpty()) {
      log.warn("Upload failed: received an empty file");
      return ResponseEntity.badRequest().body("Please select a file to upload.");
    }

    String fileName = file.getOriginalFilename();
    log.info("Successfully received file: {} ({} bytes)", fileName, file.getSize());

    // TODO: Save file via ReceiptService (e.g., receiptService.store(file))
    return ResponseEntity.status(HttpStatus.CREATED).body(fileName);
  }

  /**
   * 2. LIST ALL (Read): Returns a list of all uploaded receipt file names
   */
  @GetMapping
  public ResponseEntity<List<String>> getAllReceipts() {
    log.info("Fetching all uploaded receipts");
    // TODO: Replace with receiptService.listAllFileNames()
    return ResponseEntity.ok(List.of("receipt-1.pdf", "receipt-2.jpg"));
  }

  /**
   * 3. DOWNLOAD / PREVIEW (Read One): Streams the actual file back to the browser
   */
  @GetMapping("/{fileName}")
  public ResponseEntity<Resource> getReceiptFile(@PathVariable String fileName) {
    log.info("Fetching receipt file: {}", fileName);
    // TODO: Load file as Resource from ReceiptService
    Resource fileResource = null;

    return ResponseEntity.ok()
        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + fileName + "\"")
        .body(fileResource);
  }

  /**
   * 4. UPDATE (Rename): Accepts a JSON body (@RequestBody) to rename a receipt
   */
  @PutMapping("/{fileName}")
  public ResponseEntity<String> updateReceiptName(
      @PathVariable String fileName,
      @RequestBody Map<String, String> requestBody) {
    String newFileName = requestBody.get("newFileName");
    log.info("Renaming receipt '{}' to '{}'", fileName, newFileName);

    // TODO: Call receiptService.rename(fileName, newFileName)
    return ResponseEntity.ok(newFileName);
  }

  /**
   * 5. DELETE: Removes the stored receipt file
   */
  @DeleteMapping("/{fileName}")
  public ResponseEntity<String> deleteReceipt(@PathVariable String fileName) {
    log.info("Deleting receipt file: {}", fileName);
    // TODO: Call receiptService.delete(fileName)
    return ResponseEntity.ok("Deleted receipt: " + fileName);
  }
}
