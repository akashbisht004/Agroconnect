package com.infosys.frtp.dto;

import lombok.Getter;

import java.util.List;

@Getter
public class UpdateListingRequest {
    String name;
    Double quantity;
    Double price;
    String address;

    List<String> addImages;
    List<String> removeImages;
}
