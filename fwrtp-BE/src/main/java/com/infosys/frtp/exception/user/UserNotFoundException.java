package com.infosys.frtp.exception.user;

import com.infosys.frtp.exception.base.BusinessException;

public class UserNotFoundException extends BusinessException {

    public UserNotFoundException(Long userId) {
        super("No user exists with id: " + userId);
    }
}
