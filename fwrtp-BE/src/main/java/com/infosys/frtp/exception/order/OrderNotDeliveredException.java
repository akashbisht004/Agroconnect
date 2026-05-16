package com.infosys.frtp.exception.order;

import com.infosys.frtp.exception.base.BusinessException;

public class OrderNotDeliveredException extends BusinessException {

    public OrderNotDeliveredException() {
        super("Cannot give feedback before order is delivered");
    }
}
