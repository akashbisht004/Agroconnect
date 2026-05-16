package com.infosys.frtp.enums;

public enum PaymentStatus {
    PENDING,     // Order created, payment not done
    SUCCESS,     // Payment completed
    FAILED,      // Payment failed
    REFUNDED     // Money returned
}
