package com.infosys.frtp.exception.order;

import com.infosys.frtp.exception.base.BusinessException;

public class OrderNotFoundException extends BusinessException {

    public OrderNotFoundException(Long orderId) {
        super("No order exists with id: " + orderId);
    }
}
