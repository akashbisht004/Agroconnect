package com.infosys.frtp.entity;

import com.infosys.frtp.enums.ProductStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "products")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String address;

    @ElementCollection
    private List<String> images;

    private Double quantity;
    private Double minBidAmount;
    private Integer estimatedDeliveryDays;

    private LocalDateTime bidEndTime;

    @Enumerated(EnumType.STRING)
    private ProductStatus status;

    @ManyToOne
    private User farmer;
}

