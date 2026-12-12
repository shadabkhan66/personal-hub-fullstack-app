package com.desideveloper.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "star_bazaar")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StarBazaar {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(columnDefinition = "text")
  private String description;

  private Float gst;
  private Float mrp;
  private Float discount;
  private Float quantity;

  @Column(name = "net_amount")
  private Float netAmount;

  @Column(name = "order_date")
  private OffsetDateTime orderDate;

}
