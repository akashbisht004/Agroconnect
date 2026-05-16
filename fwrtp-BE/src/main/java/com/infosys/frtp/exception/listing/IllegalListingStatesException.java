package com.infosys.frtp.exception.listing;

import com.infosys.frtp.exception.base.BusinessException;

public class IllegalListingStatesException extends BusinessException {

    public IllegalListingStatesException(String msg){
        super(msg);
    }
}
