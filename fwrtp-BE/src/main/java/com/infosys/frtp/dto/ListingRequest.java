package com.infosys.frtp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class ListingRequest {
    String name;
    String address;
    List<String> images;
    Double quantity;
    Double price;
}
