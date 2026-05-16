package com.infosys.frtp.exception.payment;

import com.infosys.frtp.exception.base.BusinessException;

public class FailedToFetchOrderException extends BusinessException {

    public FailedToFetchOrderException(String msg){
        super("Failed to fetch order :"+msg);
    }
}
