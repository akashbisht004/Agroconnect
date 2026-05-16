package com.infosys.frtp.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RetailerDashboardResponse {
    private String retailerName;
    private String retailerEmail;
    private Long totalOrders;
    private Long completedOrders;
    private Long activeBid;
}
