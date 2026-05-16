package com.infosys.frtp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@AllArgsConstructor
@Builder
public class DashboardStats {
    private long totalUsers;
    private long totalFarmers;
    private long totalRetailers;
    private long verifiedUsers;
    private long unverifiedUsers;
    private long totalOrders;
}

