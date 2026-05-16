package com.infosys.frtp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
public class ProductRequest {
    String produceName;
    Double quantity;
    String address;
    List<String> images;
    Double minPrice;
    Integer estimatedTime;
    LocalDateTime bidTimeFrame;
}
