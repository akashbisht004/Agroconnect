package com.infosys.frtp.service;

import com.infosys.frtp.dto.ApiResponse;
import com.infosys.frtp.dto.LoginRequest;
import com.infosys.frtp.dto.RegisterRequest;
import com.infosys.frtp.entity.User;
import com.infosys.frtp.exception.user.UnauthorizedAccessException;
import com.infosys.frtp.exception.user.UserNotFoundException;
import com.infosys.frtp.repository.UserRepository;
import com.infosys.frtp.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class RegistrationService {

    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;

    public RegistrationService(PasswordEncoder passwordEncoder,
                               JwtUtil jwtUtil,
                               UserRepository userRepository){
        this.userRepository=userRepository;
        this.jwtUtil=jwtUtil;
        this.passwordEncoder=passwordEncoder;
    }

    public void register(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new UnauthorizedAccessException(request.getEmail());
        }

        if (userRepository.existsByPhone(request.getPhone())) {
            throw  new UnauthorizedAccessException(request.getPhone());
        }

        User user = new User();
        user.setUserType(request.getUserType());
        user.setName(request.getName());
        user.setPhone(request.getPhone());
        user.setEmail(request.getEmail());
        user.setGovernmentDocument(request.getGovernmentDocument());
        user.setAddress(request.getAddress());

        userRepository.save(user);
    }

    public ApiResponse<Map<String,Object>> login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail());

        if (user == null) {
            throw  new UserNotFoundException(null);
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new UnauthorizedAccessException(request.getPassword());
        }

        String role = "ROLE_" + user.getUserType().toUpperCase();

        String token = jwtUtil.generateToken(user.getEmail(), role);

        Map<String, Object> data = new HashMap<>();
        data.put("token", token);
        data.put("type", user.getUserType());
        data.put("email", user.getEmail());

        return new ApiResponse<>("Login successful", true, data);
    }

    public ApiResponse<Void> resetPassword(String email,String oldPassword,String newPassword){
        User user = userRepository.findByEmail(email);

        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            return new ApiResponse<>("Incorrect password", false, null);
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        return new ApiResponse<>("Password changed successfully", true, null);
    }

}
