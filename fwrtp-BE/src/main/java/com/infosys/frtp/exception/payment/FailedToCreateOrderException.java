package com.infosys.frtp.exception.payment;

import com.infosys.frtp.exception.base.BusinessException;

public class FailedToCreateOrderException extends BusinessException {

    public FailedToCreateOrderException(String msg){
        super("Cannot create payment order, check with your payment service provider :"+msg);
    }
}
