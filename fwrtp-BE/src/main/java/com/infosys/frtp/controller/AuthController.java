package com.infosys.frtp.controller;

import com.infosys.frtp.dto.ApiResponse;
import com.infosys.frtp.dto.LoginRequest;
import com.infosys.frtp.dto.RegisterRequest;
import com.infosys.frtp.dto.ResetPasswordRequest;
import com.infosys.frtp.service.RegistrationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final RegistrationService registrationService;

    public AuthController(RegistrationService registrationService){
        this.registrationService=registrationService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Void>> register(@RequestBody RegisterRequest request) {
        registrationService.register(request);
        ApiResponse<Void> response= new ApiResponse<>("Registered successfully",true,null);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<Map<String,Object>>> login(@RequestBody LoginRequest request) {
        ApiResponse<Map<String,Object>> response = registrationService.login(request);

        if (!response.success()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }

        return ResponseEntity.ok(response);
    }

    @PostMapping("/resetPassword")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@RequestBody ResetPasswordRequest request){
        ApiResponse<Void> response= registrationService.resetPassword(request.getEmail(),request.getOldPassword(),request.getNewPassword());
        if (!response.success()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }

        return ResponseEntity.ok(response);
    }

}
