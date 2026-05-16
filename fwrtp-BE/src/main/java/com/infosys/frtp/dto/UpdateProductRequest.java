package com.infosys.frtp.dto;

import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
public class UpdateProductRequest {

    private String name;
    private String address;
    private Double quantity;
    private Double minBidAmount;
    private Integer estimatedDeliveryDays;
    private LocalDateTime bidEndTime;

    private List<String> addImages;
    private List<String> removeImages;
}
