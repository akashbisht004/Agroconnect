package com.infosys.frtp.controller;

import com.infosys.frtp.dto.*;
import com.infosys.frtp.entity.*;
import com.infosys.frtp.enums.ProductStatus;
import com.infosys.frtp.security.CustomUserDetails;
import com.infosys.frtp.service.NotificationService;
import com.infosys.frtp.service.RetailerService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/retailer")
@PreAuthorize("hasRole('Retailer')")

public class RetailerController {

    private final RetailerService retailerService;
    private final NotificationService notificationService;

    public RetailerController(RetailerService retailerService, NotificationService notificationService) {
        this.retailerService = retailerService;
        this.notificationService = notificationService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<RetailerDashboardResponse>> dashboard(@AuthenticationPrincipal CustomUserDetails user) {

        RetailerDashboardResponse stats = retailerService.getDashboard(user);
        ApiResponse<RetailerDashboardResponse> response = new ApiResponse<>("Got retailer Dashboard stats", true, stats);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/products/open")
    public ResponseEntity<ApiResponse<PageResponse<DetailedProductResponseDTO>>> getOpenProducts(@RequestParam(defaultValue = "0") int page,
                                                                                                 @RequestParam(defaultValue = "10") int size) {
        Page<DetailedProductResponseDTO> pageData =
                retailerService.getProductsWithStats(ProductStatus.BIDDING_OPEN, page, size);

        PageResponse<DetailedProductResponseDTO> response =
                new PageResponse<>(
                        pageData.getContent(),
                        pageData.getNumber(),
                        pageData.getSize(),
                        pageData.getTotalElements(),
                        pageData.getTotalPages(),
                        pageData.isLast()
                );

        return ResponseEntity.ok(
                new ApiResponse<>("Products fetched", true, response)
        );
    }


    @GetMapping("/listings")
    public ResponseEntity<ApiResponse<PageResponse<Listing>>> getAllListings(@AuthenticationPrincipal CustomUserDetails user,
                                                                             @RequestParam(defaultValue = "0") int page,
                                                                             @RequestParam(defaultValue = "10") int size,
                                                                             @RequestParam(required = false) String search,
                                                                             @RequestParam(required = false) Double minPrice,
                                                                             @RequestParam(required = false) Double maxPrice) {

        Page<Listing> pageData = retailerService.getAllListings(page, size,search,minPrice,maxPrice);
        PageResponse<Listing> responseData = new PageResponse<>(
                pageData.getContent(),
                pageData.getNumber(),
                pageData.getSize(),
                pageData.getTotalElements(),
                pageData.getTotalPages(),
                pageData.isLast()
        );
        ApiResponse<PageResponse<Listing>> response = new ApiResponse<>("Got all listings", true, responseData);
        return ResponseEntity.ok(response);

    }

    @PostMapping("/listings/{listingId}")
    public ResponseEntity<ApiResponse<Order>> buyListing(@AuthenticationPrincipal CustomUserDetails user,
                                                         @PathVariable Long listingId,
                                                         @RequestBody PlaceBidRequest amount) {

        ApiResponse<Order> response = new ApiResponse<>("Purchased successfully", true, retailerService.buyNow(listingId, user.getUserId(), amount.getPrice()));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<PageResponse<Order>>> getAllOrders(@AuthenticationPrincipal CustomUserDetails user,
                                                                         @RequestParam(defaultValue = "0") int page,
                                                                         @RequestParam(defaultValue = "10") int size) {

        Page<Order> pageData = retailerService.getMyOrders(user, page, size);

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

    @GetMapping("/allBids")
    public ResponseEntity<ApiResponse<List<Bid>>> getBids(@AuthenticationPrincipal CustomUserDetails user){
        List<Bid> list=retailerService.getAllBids(user.getUserId());
        return ResponseEntity.ok(new ApiResponse<>("Got all bids for analysis",true,list));
    }

    @GetMapping("/bids")
    public ResponseEntity<ApiResponse<PageResponse<MyBidResponse>>> getAllBids(@AuthenticationPrincipal CustomUserDetails user,
                                                                               @RequestParam(defaultValue = "0") int page,
                                                                               @RequestParam(defaultValue = "10") int size,
                                                                               @RequestParam(defaultValue = "LIVE") String type){
        Page<MyBidResponse> pageData = retailerService.getMyBids(user, page, size, type);

        PageResponse<MyBidResponse> response = new PageResponse<>(
                                                    pageData.getContent(),
                                                    pageData.getNumber(),
                                                    pageData.getSize(),
                                                    pageData.getTotalElements(),
                                                    pageData.getTotalPages(),
                                                    pageData.isLast());

        return ResponseEntity.ok(
                new ApiResponse<>("Got all bids", true, response)
        );
    }

    @PostMapping("/bids/{productId}")
    public ResponseEntity<Bid> placeBid(@AuthenticationPrincipal CustomUserDetails user, @PathVariable Long productId, @RequestBody PlaceBidRequest request) {

        return ResponseEntity.ok(retailerService.placeBid(productId, request.getPrice(), user.getUserId()));
    }

    @GetMapping("/createOrder/{orderId}")
    public ResponseEntity<ApiResponse<OrderResponseDTO>> createOrder(@AuthenticationPrincipal CustomUserDetails user, @PathVariable Long orderId) {

        OrderResponseDTO order = retailerService.createNewOrder(orderId, user);

        ApiResponse<OrderResponseDTO> response = new ApiResponse<>("Created Payment Order successfully", true, order);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/getOrderStatus/{orderId}")
    public ResponseEntity<ApiResponse<String>> getOrderStatus(@AuthenticationPrincipal CustomUserDetails user, @PathVariable Long orderId) {

        String status = retailerService.paymentStatus(orderId);

        ApiResponse<String> response = new ApiResponse<>("Got payment status", true, status);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/orders/getAll")
    public ResponseEntity<ApiResponse<List<Order>>> getAllOrders(@AuthenticationPrincipal CustomUserDetails user) {
        List<Order> list = retailerService.getAllOrders(user);
        ApiResponse<List<Order>> response = new ApiResponse<>("Got all orders", true, list);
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

    @PostMapping("/feedback/{id}")
    public ResponseEntity<ApiResponse<Feedback>> giveFeedback(@AuthenticationPrincipal CustomUserDetails user,
                                                              @PathVariable Long id,
                                                              @Valid @RequestBody FeedbackRequestDTO dto) {

        retailerService.giveFeedback(user, id, dto.getRating(), dto.getMsg());
        ApiResponse<Feedback> response = new ApiResponse<>("Created feedback", true, null);
        return ResponseEntity.ok(response);
    }

}
