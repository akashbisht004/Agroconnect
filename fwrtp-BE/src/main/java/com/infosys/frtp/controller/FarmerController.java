package com.infosys.frtp.controller;

import com.infosys.frtp.dto.*;
import com.infosys.frtp.entity.*;
import com.infosys.frtp.enums.ProductStatus;
import com.infosys.frtp.security.CustomUserDetails;
import com.infosys.frtp.service.FarmerService;
import com.infosys.frtp.service.NotificationService;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.nio.file.AccessDeniedException;
import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/farmer")
@PreAuthorize("hasRole('Farmer')")
public class FarmerController {

    private final FarmerService farmerService;

    private final NotificationService notificationService;

    public FarmerController(FarmerService farmerService,NotificationService notificationService){
        this.farmerService=farmerService;
        this.notificationService=notificationService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<FarmerDashboardResponse> dashboard(@AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(farmerService.getDashboard(user));
    }

    @GetMapping("/listings")
    public ResponseEntity<ApiResponse<PageResponse<Listing>>> getAllListings(@AuthenticationPrincipal CustomUserDetails user,
                                                                             @RequestParam(defaultValue = "0") int page,
                                                                             @RequestParam(defaultValue = "10") int size) {
        Page<Listing> list = farmerService.getMyListings(user, page, size);
        PageResponse<Listing> responseData = new PageResponse<>(
                list.getContent(),
                list.getNumber(),
                list.getSize(),
                list.getTotalElements(),
                list.getTotalPages(),
                list.isLast()
        );
        ApiResponse<PageResponse<Listing>> response = new ApiResponse<>("Got all listings", true, responseData);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/listings")
    public ResponseEntity<Listing> createListing(@RequestBody ListingRequest dto,
                                           @AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(farmerService.createListing(dto, user));
    }

    @PatchMapping("/listings/{id}")
    public  ResponseEntity<ApiResponse<Listing>> updateListing(@AuthenticationPrincipal CustomUserDetails user,
                                                         @PathVariable Long id,
                                                         @RequestBody UpdateListingRequest dto) throws AccessDeniedException {
        Listing listing=farmerService.updateListing(dto,user,id);
        ApiResponse<Listing> response=new ApiResponse<>("Updated listing successfully",true,listing);
        return ResponseEntity.ok(response);
    }


    @PostMapping("/products")
    public ResponseEntity<Product> createProduct(@RequestBody ProductRequest dto,
                                           @AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(farmerService.createProduct(dto, user));
    }

    @PatchMapping("/products/{id}")
    public  ResponseEntity<ApiResponse<Product>> updateProduct(@RequestBody UpdateProductRequest dto,
                                                         @AuthenticationPrincipal CustomUserDetails user,
                                                         @PathVariable Long id) throws AccessDeniedException {
        Product product=farmerService.updateProduct(user,id,dto);
        ApiResponse<Product> response=new ApiResponse<>("Updated the product",true,product);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/products")
    public ResponseEntity<ApiResponse<PageResponse<ProductResponse>>> getAllProducts(@AuthenticationPrincipal CustomUserDetails user,
                                                                                     @RequestParam(defaultValue = "0") int page,
                                                                                     @RequestParam(defaultValue = "10") int size,
                                                                                     @RequestParam(required = false) String search,
                                                                                     @RequestParam(required = false) ProductStatus status) {
        Page<ProductResponse> pageData =
                farmerService.getMyProducts(user, page, size, search, status);

        PageResponse<ProductResponse> responseData =
                new PageResponse<>(
                        pageData.getContent(),
                        pageData.getNumber(),
                        pageData.getSize(),
                        pageData.getTotalElements(),
                        pageData.getTotalPages(),
                        pageData.isLast()
                );

        return ResponseEntity.ok(
                new ApiResponse<>("Got all products", true, responseData)
        );
    }


    @GetMapping("/products/{productId}/bids")
    public ResponseEntity<ApiResponse<List<Bid>>> getAllBids(@PathVariable Long productId,
                                                     @AuthenticationPrincipal CustomUserDetails user) throws AccessDeniedException {
        List<Bid> list = farmerService.getBidsForProduct(productId, user);
        ApiResponse<List<Bid>> response = new ApiResponse<>("Got all bids", true, list);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<PageResponse<Order>>> getAllOrders(@AuthenticationPrincipal CustomUserDetails user,
                                                       @RequestParam(defaultValue = "0") int page,
                                                       @RequestParam(defaultValue = "10") int size) {

        Page<Order> pageData = farmerService.getMyOrders(user, page, size);
        PageResponse<Order> responseData = new PageResponse<>(
                pageData.getContent(),
                pageData.getNumber(),
                pageData.getSize(),
                pageData.getTotalElements(),
                pageData.getTotalPages(),
                pageData.isLast()
        );
        ApiResponse<PageResponse<Order>> response = new ApiResponse<>("Got all orders", true, responseData);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/notifications/getAll")
    public ResponseEntity<ApiResponse<PageResponse<Notification>>> getMyNotifications(@AuthenticationPrincipal CustomUserDetails user,
                                                                                      @RequestParam(defaultValue = "0") int page,
                                                                                      @RequestParam(defaultValue = "10") int size) {
        Page<Notification> pageData = notificationService.getAllNotifications(user.getUserId(), page, size);

        PageResponse<Notification> responseData = new PageResponse<>(
                pageData.getContent(),
                pageData.getNumber(),
                pageData.getSize(),
                pageData.getTotalElements(),
                pageData.getTotalPages(),
                pageData.isLast()
        );
        ApiResponse<PageResponse<Notification>> response = new ApiResponse<>("Got all notifications", true, responseData);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/notifications/{notificationId}")
    public ResponseEntity<ApiResponse<Void>> markAsRead(@AuthenticationPrincipal CustomUserDetails user,
                                                     @PathVariable long notificationId) {
        notificationService.markAsRead(notificationId);

        ApiResponse<Void> response = new ApiResponse<>("Marked as read", true, null);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/orders/update/{orderId}")
    public ResponseEntity<ApiResponse<Void>> updateStatus(@AuthenticationPrincipal CustomUserDetails user,
                                                       @PathVariable long orderId) {
        farmerService.updateOrderStatus(orderId);
        ApiResponse<Void> response = new ApiResponse<>("Updated status", true, null);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/orders/getAll")
    public ResponseEntity<ApiResponse<List<Order>>> getAllOrders(@AuthenticationPrincipal CustomUserDetails user){
        List<Order> list=farmerService.getAllOrders(user);
        ApiResponse<List<Order>> response=new ApiResponse<>("Got all orders",true,list);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/feedback")
    public ResponseEntity<ApiResponse<PageResponse<FeedbackResponseDTO>>> getAllFeedback(@AuthenticationPrincipal CustomUserDetails user,
                                                                                 @RequestParam(defaultValue = "0")int page,
                                                                                 @RequestParam(defaultValue = "10")int size){
        Page<FeedbackResponseDTO> pageData = farmerService.getFeedbacks(user, page, size);
        PageResponse<FeedbackResponseDTO> responseData = new PageResponse<>(
                pageData.getContent(),
                pageData.getNumber(),
                pageData.getSize(),
                pageData.getTotalElements(),
                pageData.getTotalPages(),
                pageData.isLast()
        );
        ApiResponse<PageResponse<FeedbackResponseDTO>> response=new ApiResponse<>("Got all feedbacks",true,responseData);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<StatsDTO>> getMyStats(@AuthenticationPrincipal CustomUserDetails user){
        StatsDTO stat=farmerService.getMyStats(user);
        ApiResponse<StatsDTO> response=new ApiResponse<>("got my stats",true,stat);
        return ResponseEntity.ok(response);
    }


}
