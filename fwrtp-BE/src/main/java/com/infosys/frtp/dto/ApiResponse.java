package com.infosys.frtp.dto;


public record ApiResponse<T>(String message, boolean success, T data) {
}
