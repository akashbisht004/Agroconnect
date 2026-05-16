package com.infosys.frtp.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ProductBidStatsDTO {
    private Long productId;
    private Double highestBid;
    private Long totalBids;
}
