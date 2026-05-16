package com.infosys.frtp.exception.listing;

import com.infosys.frtp.exception.base.BusinessException;

public class UnauthorizedListingException extends BusinessException {
    public UnauthorizedListingException(){
        super("You are not allowed to updated this listing");
    }
}
