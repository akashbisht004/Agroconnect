package com.infosys.frtp.exception.user;

import com.infosys.frtp.exception.base.BusinessException;

public class UnauthorizedAccessException extends BusinessException {

    public UnauthorizedAccessException(String data){
        super("User already exists with this credentials: "+data);
    }
}
