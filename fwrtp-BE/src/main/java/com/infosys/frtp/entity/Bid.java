package com.infosys.frtp.entity;

import com.infosys.frtp.enums.BidStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "bids")
@NoArgsConstructor
@Getter
@Setter
@AllArgsConstructor
public class Bid {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double bidAmount;

    private LocalDateTime bidTime;

    @Enumerated(EnumType.STRING)
    private BidStatus status;

    @ManyToOne
    private Product product;

    @ManyToOne
    private User retailer;
}
