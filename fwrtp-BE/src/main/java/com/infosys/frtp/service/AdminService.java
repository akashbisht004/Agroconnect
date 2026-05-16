package com.infosys.frtp.service;

import com.infosys.frtp.dto.DashboardStats;
import com.infosys.frtp.dto.UserDetailsDTO;
import com.infosys.frtp.entity.User;
import com.infosys.frtp.enums.OrderStatus;
import com.infosys.frtp.exception.user.UserNotFoundException;
import com.infosys.frtp.repository.OrderRepository;
import com.infosys.frtp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AdminService {

    @Value("${spring.password}")
    private String password;

    private final UserRepository userRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    private final OrderRepository orderRepository;

    public AdminService(UserRepository userRepository,
                        EmailService emailService,
                        OrderRepository orderRepository,
                        PasswordEncoder passwordEncoder){
        this.emailService=emailService;
        this.orderRepository=orderRepository;
        this.userRepository=userRepository;
        this.passwordEncoder=passwordEncoder;
    }

    public Page<UserDetailsDTO> getAllVerifications(int page, int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        Page<User> data = userRepository.findByIsVerifiedFalse(pageable);

        return data.map(user -> new UserDetailsDTO(
                user.getId(),
                user.getUserType(),
                user.getName(),
                user.getPhone(),
                user.getEmail(),
                user.getGovernmentDocument(),
                user.getAddress(),
                user.isVerified()
        ));

    }

    public void verifyUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException(id));

        user.setVerified(true);
        user.setPassword(passwordEncoder.encode(password));
        userRepository.save(user);

        String emailContent = "Your account verification is completed successfully.\n\n"
                + "Login Details:\n"
                + "Email: " + user.getEmail() + "\n"
                + "Temporary Password: " + password + "\n\n"
                + "Please change your password after logging in.";

        emailService.sendEmail(
                user.getEmail(),
                "Farmify: Verification Successful",
                emailContent
        );
    }

    public void rejectUser(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException(id));
        String emailContent = "Your account verification is rejected.\n Please try again later with new registration.\n";
        emailService.sendEmail(
                user.getEmail(),
                "Farmify: Verification Unsuccessful",
                emailContent
        );
        userRepository.deleteById(id);
    }

    public Page<UserDetailsDTO> getAllFarmers(int size,int page) {

        Pageable pageable=PageRequest.of(page,size,Sort.by("id").descending());

        Page<User> users= userRepository.findByUserTypeAndIsVerified("Farmer", true,pageable);
        return users.map(user -> new UserDetailsDTO(
                user.getId(),
                user.getUserType(),
                user.getName(),
                user.getPhone(),
                user.getEmail(),
                user.getGovernmentDocument(),
                user.getAddress(),
                user.isVerified()
        ));
    }

    public Page<UserDetailsDTO> getAllRetailers(int size,int page) {
        Pageable pageable=PageRequest.of(page,size,Sort.by("id").descending());
        Page<User> users= userRepository.findByUserTypeAndIsVerified("Retailer", true,pageable);
        return users.map(user -> new UserDetailsDTO(
                user.getId(),
                user.getUserType(),
                user.getName(),
                user.getPhone(),
                user.getEmail(),
                user.getGovernmentDocument(),
                user.getAddress(),
                user.isVerified()
        ));
    }

    public DashboardStats getAllStats() {

        long totalUsers = userRepository.count();
        long totalFarmers = userRepository.countByUserTypeAndIsVerified("Farmer", true);
        long totalRetailers = userRepository.countByUserTypeAndIsVerified("Retailer", true);
        long verifiedUsers = userRepository.countByIsVerified(true);
        long unverifiedUsers = userRepository.countByIsVerified(false);
        long totalOrders = orderRepository.countByStatus(OrderStatus.DELIVERED);

        return DashboardStats.builder()
                .totalUsers(totalUsers)
                .totalFarmers(totalFarmers)
                .totalRetailers(totalRetailers)
                .verifiedUsers(verifiedUsers)
                .unverifiedUsers(unverifiedUsers)
                .totalOrders(totalOrders)
                .build();
    }

}
