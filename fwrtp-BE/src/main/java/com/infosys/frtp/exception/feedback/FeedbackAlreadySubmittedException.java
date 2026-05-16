package com.infosys.frtp.exception.feedback;

import com.infosys.frtp.exception.base.BusinessException;

public class FeedbackAlreadySubmittedException extends BusinessException {

    public FeedbackAlreadySubmittedException() {
        super("Feedback already submitted for this order");
    }
}
