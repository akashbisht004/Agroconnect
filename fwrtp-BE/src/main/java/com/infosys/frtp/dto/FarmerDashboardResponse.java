package com.infosys.frtp.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class FarmerDashboardResponse {
    private String  farmerName;
    private String farmerEmail;
    private long totalProducts;
    private long totalOrders;
    private double totalEarnings;

}
