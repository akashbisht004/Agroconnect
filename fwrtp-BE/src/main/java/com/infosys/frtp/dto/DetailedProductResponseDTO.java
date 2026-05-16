package com.infosys.frtp.dto;

import com.infosys.frtp.enums.ProductStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@AllArgsConstructor
public class DetailedProductResponseDTO {

    private Long id;
    private String name;
    private String address;
    private List<String> images;

    private Double quantity;
    private Double minBidAmount;
    private Integer estimatedDeliveryDays;
    private LocalDateTime bidEndTime;
    private ProductStatus status;

    private Double highestBid;
    private Long totalBids;
}
