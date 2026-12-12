package com.desideveloper.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/home")
public class HomeController {

  private static Logger log = LoggerFactory.getLogger(HomeController.class);

  @GetMapping
  public ResponseEntity<String> homePage() {
    log.info("Running home page.");
    return ResponseEntity.ok("I am king, who loves to play");
  }
}
