package com.infosys.frtp.service;

import com.infosys.frtp.entity.Notification;
import com.infosys.frtp.entity.User;
import com.infosys.frtp.enums.NotificationType;
import com.infosys.frtp.exception.notification.NotificationNotFoundException;
import com.infosys.frtp.repository.NotificationRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository){
        this.notificationRepository=notificationRepository;
    }

    public void createNotification(NotificationType type, String body, User user){

        Notification notification=new Notification();
        notification.setType(type);
        notification.setBody(body);
        notification.setUser(user);
        notification.setSeen(false);
        notificationRepository.save(notification);

    }

    public void markAsRead(Long id){
        Notification notification=notificationRepository.findById(id)
                .orElseThrow(()->new NotificationNotFoundException(id));

        notification.setSeen(true);
        notificationRepository.save(notification);
    }

    public Page<Notification> getAllNotifications(Long id, int page, int size){
        Pageable pageable = PageRequest.of(page,size, Sort.by("id").descending());

        return notificationRepository.findByUserId(id,pageable);

    }

}
