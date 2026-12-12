package com.desideveloper.entity;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Bill {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @NotBlank(message = "Bill name is required")
  @Column(nullable = false)
  private String name;

  @NotNull(message = "Amount is required")
  @Positive(message = "Amount must be greater than zero")
  @Column(nullable = false)
  private BigDecimal amount;

  @Column(name = "due_date")
  private LocalDate dueDate;

  @Builder.Default
  private Boolean paid = false;
}
