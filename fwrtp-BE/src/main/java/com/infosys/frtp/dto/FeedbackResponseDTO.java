package com.infosys.frtp.dto;

import java.time.LocalDateTime;

public record FeedbackResponseDTO(
        Long id,
        Integer rating,
        String message,
        LocalDateTime createdAt,
        LocalDateTime orderCreatedAt,
        Double amount,
        String retailerName,
        ProductSummaryDTO productSummaryDTO
) {}
