package com.infosys.frtp.dto;

import lombok.Getter;

@Getter
public class RegisterRequest {
    private String userType;
    private String name;
    private String phone;
    private String email;
    private String governmentDocument;
    private String address;
    private String password;

}
