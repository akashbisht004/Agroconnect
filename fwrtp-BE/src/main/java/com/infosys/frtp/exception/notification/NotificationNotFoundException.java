package com.infosys.frtp.exception.notification;

import com.infosys.frtp.exception.base.BusinessException;

public class NotificationNotFoundException extends BusinessException {
    public NotificationNotFoundException(Long id){
        super("No notifications with this id:"+id);
    }
}
