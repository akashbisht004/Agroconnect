package com.infosys.frtp.dto;

public record UserDetailsDTO(
        Long id,
        String userType,
        String name,
        String phone,
        String email,
        String governmentDocument,
        String address,
        boolean isVerified

){
}
