package com.infosys.frtp.dto;

import com.infosys.frtp.enums.ProductStatus;

import java.time.LocalDateTime;
import java.util.List;

public record ProductResponse(
        Long id,
        String name,
        String address,
        List<String> images,
        Double quantity,
        Double minBidAmount,
        Integer estimatedDeliveryDays,
        LocalDateTime bidEndTime,
        ProductStatus status
) {}
