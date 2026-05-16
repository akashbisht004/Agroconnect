package com.infosys.frtp.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ProductSummaryDTO {

    private Long id;
    private String name;
    private Double quantity;
}
