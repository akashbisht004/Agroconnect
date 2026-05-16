package com.infosys.frtp.exception.product;

import com.infosys.frtp.exception.base.BusinessException;

public class IllegalBiddingStateException extends BusinessException {

    public IllegalBiddingStateException(String msg){
        super(msg);
    }
}
