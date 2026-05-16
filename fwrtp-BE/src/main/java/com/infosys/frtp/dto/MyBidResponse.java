package com.infosys.frtp.dto;

import com.infosys.frtp.enums.BidStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@AllArgsConstructor
@Getter
public class MyBidResponse {

    private Long bidId;

    private DetailedProductResponseDTO product;

    private Double myBidAmount;

    private BidStatus status;
    private LocalDateTime bidTime;
}

