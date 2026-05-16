package com.infosys.frtp.service;

import com.infosys.frtp.dto.*;
import com.infosys.frtp.entity.*;
import com.infosys.frtp.enums.ListingStatus;
import com.infosys.frtp.enums.OrderStatus;
import com.infosys.frtp.enums.ProductStatus;
import com.infosys.frtp.exception.listing.ListingNotFoundException;
import com.infosys.frtp.exception.listing.UnauthorizedListingException;
import com.infosys.frtp.exception.order.OrderNotFoundException;
import com.infosys.frtp.exception.product.ProductNotFoundException;
import com.infosys.frtp.exception.user.UserNotFoundException;
import com.infosys.frtp.repository.*;
import com.infosys.frtp.security.CustomUserDetails;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.nio.file.AccessDeniedException;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class FarmerService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final BidRepository bidRepository;
    private final ListingRepository listingRepository;
    private final FeedbackRepository feedbackRepository;

    public FarmerService(OrderRepository orderRepository,
                         UserRepository userRepository,
                         ProductRepository productRepository,
                         BidRepository bidRepository,
                         ListingRepository listingRepository,
                         FeedbackRepository feedbackRepository) {
        this.listingRepository = listingRepository;
        this.orderRepository = orderRepository;
        this.bidRepository = bidRepository;
        this.feedbackRepository = feedbackRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    public StatsDTO getMyStats(CustomUserDetails user) {
        User farmer = userRepository.findById(user.getUserId())
                .orElseThrow(() -> new UserNotFoundException(user.getUserId()));

        return new StatsDTO(farmer.getAverageRating());
    }

    public Listing createListing(ListingRequest dto, CustomUserDetails farmer) {
        User farmerEntity = userRepository.findById(farmer.getUserId())
                .orElseThrow(() -> new UserNotFoundException(farmer.getUserId()));

        Listing ls = new Listing();
        ls.setFarmer(farmerEntity);
        ls.setName(dto.getName());
        ls.setImages(dto.getImages());
        ls.setPrice(dto.getPrice());
        ls.setAddress(dto.getAddress());
        ls.setQuantity(dto.getQuantity());
        ls.setStatus(ListingStatus.AVAILABLE);

        return listingRepository.save(ls);

    }

    public Listing updateListing(UpdateListingRequest dto, CustomUserDetails user, Long id) throws AccessDeniedException {

        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new ListingNotFoundException(id));

        if (!listing.getFarmer().getId().equals(user.getUserId())) {
            throw new UnauthorizedListingException();
        }

        if (dto.getQuantity() != null)
            listing.setQuantity(dto.getQuantity());

        if (dto.getPrice() != null)
            listing.setPrice(dto.getPrice());

        if (dto.getAddress() != null)
            listing.setAddress(dto.getAddress());

        if (dto.getAddImages() != null) {
            listing.getImages().addAll(dto.getAddImages());
        }

        if (dto.getRemoveImages() != null) {
            listing.getImages().removeAll(dto.getRemoveImages());
        }

        return listingRepository.save(listing);
    }

    public Page<Listing> getMyListings(CustomUserDetails farmer, int page, int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        return listingRepository.findByFarmerId(farmer.getUserId(), pageable);
    }

    public Product createProduct(ProductRequest dto, CustomUserDetails farmer) {

        User farmerEntity = userRepository.findById(farmer.getUserId())
                .orElseThrow(() -> new UserNotFoundException(farmer.getUserId()));

        Product product = new Product();
        product.setName(dto.getProduceName());
        product.setQuantity(dto.getQuantity());
        product.setAddress(dto.getAddress());
        product.setImages(dto.getImages());
        product.setMinBidAmount(dto.getMinPrice());
        product.setEstimatedDeliveryDays(dto.getEstimatedTime());
        product.setBidEndTime(dto.getBidTimeFrame());
        product.setFarmer(farmerEntity);
        product.setStatus(ProductStatus.BIDDING_OPEN);

        return productRepository.save(product);
    }

    public Product updateProduct(CustomUserDetails farmer, Long id, UpdateProductRequest dto)
            throws AccessDeniedException {

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));

        if (!product.getFarmer().getId().equals(farmer.getUserId()))
            throw new AccessDeniedException("You are not allowed to update this");

        if (product.getStatus() != ProductStatus.BIDDING_OPEN) {
            throw new IllegalStateException("Product is locked");
        }

        long bids = bidRepository.countByProductId(product.getId());

        if (bids > 0) throw new IllegalStateException("cannot update this");

        if (dto.getName() != null)
            product.setName(dto.getName());

        if (dto.getAddress() != null)
            product.setAddress(dto.getAddress());

        if (dto.getQuantity() != null)
            product.setQuantity(dto.getQuantity());

        if (dto.getMinBidAmount() != null)
            product.setMinBidAmount(dto.getMinBidAmount());

        if (dto.getEstimatedDeliveryDays() != null)
            product.setEstimatedDeliveryDays(dto.getEstimatedDeliveryDays());

        if (dto.getBidEndTime() != null) {
            if (dto.getBidEndTime().isBefore(LocalDateTime.now())) {
                throw new IllegalArgumentException("Bid end time must be in the future");
            }
            product.setBidEndTime(dto.getBidEndTime());
        }

        if (dto.getAddImages() != null && !dto.getAddImages().isEmpty()) {
            product.getImages().addAll(dto.getAddImages());
        }

        if (dto.getRemoveImages() != null && !dto.getRemoveImages().isEmpty()) {
            product.getImages().removeAll(dto.getRemoveImages());
        }

        return productRepository.save(product);
    }

    public Page<ProductResponse> getMyProducts(CustomUserDetails farmer,
                                               int page,
                                               int size,
                                               String search,
                                               ProductStatus status) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());

        Page<Product> productPage = productRepository.findFilteredProducts(
                farmer.getUserId(),
                search,
                status,
                pageable
        );

        return productPage.map(p -> new ProductResponse(
                p.getId(),
                p.getName(),
                p.getAddress(),
                p.getImages(),
                p.getQuantity(),
                p.getMinBidAmount(),
                p.getEstimatedDeliveryDays(),
                p.getBidEndTime(),
                p.getStatus()
        ));
    }

    public List<Bid> getBidsForProduct(Long productId, CustomUserDetails farmer) throws AccessDeniedException {

        Product product = productRepository
                .findByIdAndFarmerId(productId, farmer.getUserId())
                .orElseThrow(() -> new AccessDeniedException("Not your product"));

        return bidRepository.findByProductId(product.getId());
    }

    public Page<Order> getMyOrders(CustomUserDetails farmer, int page, int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());

        return orderRepository.findByFarmerId(farmer.getUserId(), pageable);
    }

    public List<Order> getAllOrders(CustomUserDetails farmer) {
        return orderRepository.findByFarmerId(farmer.getUserId());
    }

    public FarmerDashboardResponse getDashboard(CustomUserDetails farmer) {

        Long farmerId = farmer.getUserId();
        User u = userRepository.findByEmail(farmer.getUsername());

        long totalProducts = productRepository.countByFarmerId(farmerId) + listingRepository.countByFarmerId(farmerId);

        long totalOrders = orderRepository.countByFarmerId(farmerId);

        Double totalEarnings = orderRepository.sumEarningsByFarmer(farmerId);

        if (totalEarnings == null) totalEarnings = 0.0;

        return new FarmerDashboardResponse(
                u.getName(),
                u.getEmail(),
                totalProducts,
                totalOrders,
                totalEarnings
        );
    }

    public void updateOrderStatus(Long orderId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        if (order.getStatus() == OrderStatus.DELIVERED) {
            throw new IllegalStateException("Order already delivered");
        }

        if (order.getStatus() == OrderStatus.CONFIRMED) {
            throw new IllegalStateException("Payment pending");
        }

        order.setStatus(OrderStatus.DELIVERED);
        orderRepository.save(order);

    }

    public Page<FeedbackResponseDTO> getFeedbacks(CustomUserDetails farmer, int page, int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        Page<Feedback> data = feedbackRepository.findByFarmerId(farmer.getUserId(), pageable);

        return data.map(d -> {
            Order order = d.getOrder();
            User retailer = d.getRetailer();
            Product product = order.getProduct();
            Long id = order.getProduct() == null ? order.getListing().getId() : product.getId();
            String name = order.getProduct() == null ? order.getListing().getName() : product.getName();
            Double quantity = order.getQuantity() == null ? product.getQuantity() : order.getQuantity();
            return new FeedbackResponseDTO(
                    d.getId(),
                    d.getRating(),
                    d.getMessage(),
                    d.getCreatedAt(),
                    order.getCreatedAt(),
                    order.getFinalAmount(),
                    retailer.getName(),
                    new ProductSummaryDTO(
                            id,
                            name,
                            quantity
                    )
            );
        });
    }

}
