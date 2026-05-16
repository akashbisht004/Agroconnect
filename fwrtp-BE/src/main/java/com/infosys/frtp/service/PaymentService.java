package com.infosys.frtp.service;

import com.cashfree.pg.model.CreateOrderRequest;
import com.cashfree.pg.model.CustomerDetails;
import com.cashfree.pg.model.OrderEntity;
import com.infosys.frtp.exception.payment.FailedToCreateOrderException;
import com.infosys.frtp.exception.payment.FailedToFetchOrderException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

import com.cashfree.pg.*;

@Service
public class PaymentService {

    @Value("${cashfree.appId}")
    private String appId;

    @Value("${cashfree.secretKey}")
    private String secretKey;

    @Value("${cashfree.sandbox.url}")
    private String sandboxUrl;

    public OrderEntity createOrder(String orderId, double amount, String customerId, String customerPhone, String customerEmail, String customerName) {

        Cashfree cashfree = new Cashfree(Cashfree.SANDBOX, appId, secretKey, null, null, null);

        CreateOrderRequest request = new CreateOrderRequest();
        request.setOrderId(orderId);
        request.setOrderAmount(BigDecimal.valueOf(amount));
        request.setOrderCurrency("INR");

        CustomerDetails customerDetails = new CustomerDetails();
        customerDetails.setCustomerId(customerId);
        customerDetails.setCustomerPhone(customerPhone);
        customerDetails.customerName(customerName);
        customerDetails.setCustomerEmail(customerEmail);
        request.setCustomerDetails(customerDetails);

        try {
            ApiResponse<OrderEntity> response = cashfree.PGCreateOrder(request, null, null, null);
            return response.getData();
        } catch (ApiException e) {
            throw new FailedToCreateOrderException(e.getMessage());
        }
    }

    public OrderEntity fetchOrder(String orderId) {

        Cashfree cashfree = new Cashfree(Cashfree.SANDBOX, appId, secretKey, null, null, null);

        try {
            ApiResponse<OrderEntity> response = cashfree.PGFetchOrder(orderId, null, null, null);
            return response.getData();
        } catch (ApiException e) {
            throw new FailedToFetchOrderException(e.getMessage());
        }

    }
}
