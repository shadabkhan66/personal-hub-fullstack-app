package com.desideveloper.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.desideveloper.entity.StarBazaar;
import com.desideveloper.repo.BillRepository;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/bills")
@CrossOrigin(origins = "*") // Allows Vite dev server to call this API
@RequiredArgsConstructor
@Slf4j
public class BillsController {

  private final BillRepository billRepository;

  @GetMapping
  public ResponseEntity<List<StarBazaar>> fetchAllBills() {
    log.info("Fetching all StarBazaar bill records");
    return ResponseEntity.ok(billRepository.findAll());
  }

  @GetMapping("/{id}")
  public ResponseEntity<StarBazaar> fetchBillById(@PathVariable Long id) {
    log.info("Fetching bill with id: {}", id);
    return billRepository.findById(id)
        .map(ResponseEntity::ok)
        .orElseGet(() -> {
          log.warn("Bill not found for id: {}", id);
          return ResponseEntity.notFound().build();
        });
  }

  @PostMapping
  public ResponseEntity<StarBazaar> createBill(@Valid @RequestBody StarBazaar bill) {
    log.info("Creating new bill record: {}", bill.getDescription());
    StarBazaar savedBill = billRepository.save(bill);

    URI location = ServletUriComponentsBuilder
        .fromCurrentRequest()
        .path("/{id}")
        .buildAndExpand(savedBill.getId())
        .toUri();

    return ResponseEntity.created(location).body(savedBill);
  }

  @PutMapping("/{id}")
  public ResponseEntity<StarBazaar> updateBill(@PathVariable Long id, @Valid @RequestBody StarBazaar updatedBill) {
    log.info("Updating bill with id: {}", id);
    return billRepository.findById(id)
        .map(existing -> {
          existing.setOrderDate(updatedBill.getOrderDate());
          existing.setDescription(updatedBill.getDescription());
          existing.setGst(updatedBill.getGst());
          existing.setMrp(updatedBill.getMrp());
          existing.setDiscount(updatedBill.getDiscount());
          existing.setQuantity(updatedBill.getQuantity());
          existing.setNetAmount(updatedBill.getNetAmount());
          return ResponseEntity.ok(billRepository.save(existing));
        })
        .orElseGet(() -> {
          log.warn("Cannot update; bill not found for id: {}", id);
          return ResponseEntity.notFound().build();
        });
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<Void> deleteBill(@PathVariable Long id) {
    log.info("Deleting bill with id: {}", id);
    if (!billRepository.existsById(id)) {
      log.warn("Cannot delete; bill not found for id: {}", id);
      return ResponseEntity.notFound().build();
    }
    billRepository.deleteById(id);
    return ResponseEntity.noContent().build();
  }
}
