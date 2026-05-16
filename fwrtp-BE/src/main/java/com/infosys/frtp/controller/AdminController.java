package com.infosys.frtp.controller;

import com.infosys.frtp.dto.ApiResponse;
import com.infosys.frtp.dto.DashboardStats;
import com.infosys.frtp.dto.PageResponse;
import com.infosys.frtp.dto.UserDetailsDTO;
import com.infosys.frtp.service.AdminService;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping(path = "/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService){
        this.adminService=adminService;
    }

    @GetMapping("/verifications")
    public ResponseEntity<ApiResponse<PageResponse<UserDetailsDTO>>> getAllVerifications(@RequestParam(defaultValue = "0") int page,
                                                                                         @RequestParam(defaultValue = "10") int size) {
        Page<UserDetailsDTO> list = adminService.getAllVerifications(page, size);

        PageResponse<UserDetailsDTO> responseData =
                new PageResponse<>(
                        list.getContent(),
                        list.getNumber(),
                        list.getSize(),
                        list.getTotalElements(),
                        list.getTotalPages(),
                        list.isLast()
                );
        ApiResponse<PageResponse<UserDetailsDTO>> response = new ApiResponse<>("Got all verifications", true, responseData);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/verify/{id}")
    public ResponseEntity<ApiResponse<Void>> verifyUser(@PathVariable Long id) {
        adminService.verifyUser(id);
        ApiResponse<Void> response = new ApiResponse<>("User verified successfully", true, null);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/reject/{id}")
    public ResponseEntity<ApiResponse<Void>> rejectUser(@PathVariable Long id) {
        adminService.rejectUser(id);
        ApiResponse<Void> response = new ApiResponse<>("User rejected successfully", true, null);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/allFarmers")
    public ResponseEntity<ApiResponse<PageResponse<UserDetailsDTO>>> getAllFarmers(@RequestParam(defaultValue = "0") int page,
                                                                                   @RequestParam(defaultValue = "10") int size) {
        Page<UserDetailsDTO> farmers = adminService.getAllFarmers(size, page);
        PageResponse<UserDetailsDTO> responseData = new PageResponse<>(
                farmers.getContent(),
                farmers.getTotalPages(),
                farmers.getSize(),
                farmers.getTotalElements(),
                farmers.getNumber(),
                farmers.isLast()
        );
        ApiResponse<PageResponse<UserDetailsDTO>> response = new ApiResponse<>("All farmers", true, responseData);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/allRetailers")
    public ResponseEntity<ApiResponse<PageResponse<UserDetailsDTO>>> getAllRetailers(@RequestParam(defaultValue = "0") int page,
                                                                                     @RequestParam(defaultValue = "10") int size) {
        Page<UserDetailsDTO> retailers = adminService.getAllRetailers(size, page);
        PageResponse<UserDetailsDTO> responseData = new PageResponse<>(
                retailers.getContent(),
                retailers.getTotalPages(),
                retailers.getSize(),
                retailers.getTotalElements(),
                retailers.getNumber(),
                retailers.isLast()
        );
        ApiResponse<PageResponse<UserDetailsDTO>> response = new ApiResponse<>("All Retailers", true, responseData);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<DashboardStats>> getStats() {
        DashboardStats stats = adminService.getAllStats();
        ApiResponse<DashboardStats> response = new ApiResponse<>("all stats", true, stats);
        return ResponseEntity.ok(response);
    }

}
