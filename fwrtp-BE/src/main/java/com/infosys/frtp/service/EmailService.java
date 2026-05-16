package com.infosys.frtp.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender){
        this.mailSender=mailSender;
    }

    @Async("emailTaskExecutor")
    public void sendEmail(String to,String subject,String body){

        log.info("Sending email on thread: {}", Thread.currentThread().getName());

        SimpleMailMessage message=new SimpleMailMessage();
        message.setTo(to);
        message.setSubject(subject);
        message.setText(body);
        message.setFrom("iamthejeffbezos0@gmail.com");

        mailSender.send(message);
    }

}
