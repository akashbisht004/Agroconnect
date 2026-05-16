package com.infosys.frtp.exception.product;

import com.infosys.frtp.exception.base.BusinessException;

public class UnauthorizedProductException extends BusinessException {
    public UnauthorizedProductException(){
        super("You cannot update this");
    }
}
