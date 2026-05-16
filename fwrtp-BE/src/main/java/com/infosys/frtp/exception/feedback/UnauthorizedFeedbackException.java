package com.infosys.frtp.exception.feedback;

import com.infosys.frtp.exception.base.BusinessException;

public class UnauthorizedFeedbackException extends BusinessException {

    public UnauthorizedFeedbackException() {
        super("You are not allowed to give feedback for this order");
    }
}
