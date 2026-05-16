package com.infosys.frtp.service;

import com.cashfree.pg.model.OrderEntity;
import com.infosys.frtp.dto.*;
import com.infosys.frtp.entity.*;
import com.infosys.frtp.enums.*;
import com.infosys.frtp.exception.feedback.FeedbackAlreadySubmittedException;
import com.infosys.frtp.exception.feedback.UnauthorizedFeedbackException;
import com.infosys.frtp.exception.listing.IllegalListingStatesException;
import com.infosys.frtp.exception.listing.ListingNotFoundException;
import com.infosys.frtp.exception.order.OrderNotDeliveredException;
import com.infosys.frtp.exception.order.OrderNotFoundException;
import com.infosys.frtp.exception.product.IllegalBiddingStateException;
import com.infosys.frtp.exception.product.ProductNotFoundException;
import com.infosys.frtp.exception.user.UserNotFoundException;
import com.infosys.frtp.repository.*;
import com.infosys.frtp.security.CustomUserDetails;
import jakarta.transaction.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class RetailerService {
    private static final Logger log = LoggerFactory.getLogger(RetailerService.class);

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final BidRepository bidRepository;
    private final ProductRepository productRepository;
    private final ListingRepository listingRepository;
    private final PaymentService paymentService;
    private final NotificationService notificationService;
    private final EmailService emailService;
    private final FeedbackRepository feedbackRepository;

    public RetailerService(UserRepository userRepository,
                           OrderRepository orderRepository,
                           BidRepository bidRepository,
                           ProductRepository productRepository,
                           ListingRepository listingRepository,
                           PaymentService paymentService,
                           NotificationService notificationService,
                           EmailService emailService,
                           FeedbackRepository feedbackRepository) {
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.bidRepository = bidRepository;
        this.paymentService = paymentService;
        this.productRepository = productRepository;
        this.listingRepository = listingRepository;
        this.notificationService = notificationService;
        this.emailService = emailService;
        this.feedbackRepository = feedbackRepository;
    }

    public RetailerDashboardResponse getDashboard(CustomUserDetails user) {

        Long retailerId = user.getUserId();

        User retailer = userRepository.findByEmail(user.getUsername());

        long totalOrders = orderRepository.countByRetailerId(retailerId);
        long completedOrders = orderRepository
                .countByRetailerIdAndStatus(retailerId, OrderStatus.DELIVERED);
        List<Bid> bids = bidRepository.findByRetailerId(user.getUserId());
        Long activeBid = 0L;
        for (Bid b : bids) {
            if (b.getStatus() == BidStatus.PLACED) activeBid++;
        }

        return new RetailerDashboardResponse(
                retailer.getName(),
                retailer.getEmail(),
                totalOrders,
                completedOrders,
                activeBid
        );
    }

    public Page<Order> getMyOrders(CustomUserDetails retailer, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());

        return orderRepository.findByRetailerId(retailer.getUserId(), pageable);
    }

    public List<Order> getAllOrders(CustomUserDetails user) {
        return orderRepository.findByRetailerId(user.getUserId());
    }

    public Page<DetailedProductResponseDTO> getProductsWithStats(ProductStatus status, int page, int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());

        Page<Product> productPage = productRepository.findProductsWithImages(status, pageable);

        List<Product> products = productPage.getContent();

        if (products.isEmpty()) {
            return new PageImpl<>(List.of(), pageable, 0);
        }

        List<Long> productIds = products.stream()
                .map(Product::getId)
                .toList();

        Map<Long, ProductBidStatsDTO> statsMap =
                productRepository.findBidStatsForProducts(productIds)
                        .stream()
                        .collect(Collectors.toMap(
                                ProductBidStatsDTO::getProductId,
                                s -> s
                        ));

        List<DetailedProductResponseDTO> dtoList =
                products.stream()
                        .map(p -> {
                            ProductBidStatsDTO s = statsMap.get(p.getId());

                            return new DetailedProductResponseDTO(
                                    p.getId(),
                                    p.getName(),
                                    p.getAddress(),
                                    p.getImages(),
                                    p.getQuantity(),
                                    p.getMinBidAmount(),
                                    p.getEstimatedDeliveryDays(),
                                    p.getBidEndTime(),
                                    p.getStatus(),
                                    s != null ? s.getHighestBid() : 0,
                                    s != null ? s.getTotalBids() : 0
                            );
                        })
                        .toList();

        return new PageImpl<>(
                dtoList,
                pageable,
                productPage.getTotalElements()
        );
    }

    public Page<Listing> getAllListings(int page, int size, String search, Double minPrice, Double maxPrice) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());

        return listingRepository.findFilteredListings(search,minPrice,maxPrice,pageable);
    }

    @Transactional
    public Order buyNow(Long listingId, Long retailerId, Double amount) {

        Listing listing = listingRepository.findByIdForUpdate(listingId)
                .orElseThrow(() -> new ListingNotFoundException(listingId));

        if (listing.getStatus() == ListingStatus.OUT_OF_STOCK) {
            throw new IllegalListingStatesException("Sorry, this product is out of stock");
        }

        if (listing.getQuantity() < amount) {
            throw new IllegalListingStatesException("Requested quantity exceeds available stock");
        }

        User retailer = userRepository.findById(retailerId)
                .orElseThrow(() -> new UserNotFoundException(retailerId));

        listing.setQuantity(listing.getQuantity() - amount);

        if (listing.getQuantity() == 0) {
            listing.setStatus(ListingStatus.OUT_OF_STOCK);
        }

        Order order = new Order();
        order.setSaleType(SaleType.DIRECT);
        order.setListing(listing);
        order.setFarmer(listing.getFarmer());
        order.setRetailer(retailer);
        order.setQuantity(amount);
        order.setFinalAmount(listing.getPrice() * amount);
        order.setStatus(OrderStatus.CONFIRMED);
        order.setPaymentStatus(PaymentStatus.PENDING);
        order.setCreatedAt(LocalDateTime.now());

        orderRepository.save(order);
        listingRepository.save(listing);

        String retailerBody = "You have placed order successfully.\n\n"
                + "Product Details:\n"
                + "Product name :" + listing.getName() + "\n"
                + "Amount :" + order.getFinalAmount() + "\n\n"
                + "Please go to orders section to proceed with payment.";

        String farmerBody = "Congratulations! Order received for direct sell product.\n\n"
                + "Product Details:\n"
                + "Product name :" + listing.getName() + "\n"
                + "Amount :" + order.getFinalAmount() + "\n\n"
                + "Please go to orders section to view order status.";

        notificationService.createNotification(NotificationType.ORDER_NOTIFICATION, retailerBody, retailer);
        notificationService.createNotification(NotificationType.ORDER_NOTIFICATION, farmerBody, listing.getFarmer());

        emailService.sendEmail(retailer.getEmail(), "Congratulations! placed order for " + listing.getName(), retailerBody);
        emailService.sendEmail(listing.getFarmer().getEmail(), "Congratulations! you received order for " + listing.getName(), farmerBody);

        return order;

    }

    public Bid placeBid(Long productId, Double bidAmount, Long retailerId) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ProductNotFoundException(productId));

        if (product.getStatus() != ProductStatus.BIDDING_OPEN) {
            throw new IllegalBiddingStateException("Bidding closed for this product");
        }

        if (LocalDateTime.now().isAfter(product.getBidEndTime())) {
            throw new IllegalBiddingStateException("Bidding closed for this");
        }

        if (bidAmount < product.getMinBidAmount()) {
            throw new IllegalBiddingStateException("Bid amount is less than min bid amount");
        }

        Optional<Bid> highestBid =
                bidRepository.findTopByProductIdOrderByBidAmountDesc(productId);

        if (highestBid.isPresent() && bidAmount <= highestBid.get().getBidAmount()) {
            throw new IllegalBiddingStateException("Bid must be higher than current highest bid");
        }

        Optional<Bid> existingBid =
                bidRepository.findByProductIdAndRetailerId(productId, retailerId);

        Bid bid;
        if (existingBid.isPresent()) {
            bid = existingBid.get();
            bid.setBidAmount(bidAmount);
            bid.setBidTime(LocalDateTime.now());
        } else {
            bid = new Bid();
            bid.setBidAmount(bidAmount);
            bid.setBidTime(LocalDateTime.now());
            bid.setStatus(BidStatus.PLACED);
            bid.setProduct(product);
            bid.setRetailer(userRepository.findById(retailerId).orElseThrow());
        }

        bidRepository.save(bid);
        return bid;
    }

    public List<Bid> getAllBids(Long id){
        return bidRepository.findByRetailerId(id);
    }

    public Page<MyBidResponse> getMyBids(CustomUserDetails retailer, int page, int size, String type) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("bidTime").descending());

        List<BidStatus> statuses;

        if ("LIVE".equalsIgnoreCase(type)) {
            statuses = List.of(BidStatus.PLACED);
        } else {
            statuses = List.of(BidStatus.WINNER, BidStatus.LOST);
        }

        Page<Bid> bidPage = bidRepository.findMyBidsByStatus(retailer.getUserId(), statuses, pageable);

        List<Bid> bids = bidPage.getContent();

        if (bids.isEmpty()) {
            return new PageImpl<>(List.of(), pageable, 0);
        }

        List<Long> productIds = bids.stream()
                .map(b -> b.getProduct().getId())
                .distinct()
                .toList();

        Map<Long, ProductBidStatsDTO> statsMap =
                productRepository.findBidStatsForProducts(productIds)
                        .stream()
                        .collect(Collectors.toMap(
                                ProductBidStatsDTO::getProductId,
                                s -> s
                        ));

        List<MyBidResponse> responseList =
                bids.stream().map(bid -> {

                    ProductBidStatsDTO stats =
                            statsMap.get(bid.getProduct().getId());

                    DetailedProductResponseDTO productDTO =
                            new DetailedProductResponseDTO(
                                    bid.getProduct().getId(),
                                    bid.getProduct().getName(),
                                    bid.getProduct().getAddress(),
                                    bid.getProduct().getImages(),
                                    bid.getProduct().getQuantity(),
                                    bid.getProduct().getMinBidAmount(),
                                    bid.getProduct().getEstimatedDeliveryDays(),
                                    bid.getProduct().getBidEndTime(),
                                    bid.getProduct().getStatus(),
                                    stats != null ? stats.getHighestBid() : 0,
                                    stats != null ? stats.getTotalBids() : 0
                            );

                    return new MyBidResponse(
                            bid.getId(),
                            productDTO,
                            bid.getBidAmount(),
                            bid.getStatus(),
                            bid.getBidTime()
                    );
                }).toList();

        return new PageImpl<>(
                responseList,
                pageable,
                bidPage.getTotalElements()
        );
    }

    public OrderResponseDTO createNewOrder(Long orderId, CustomUserDetails user) {

        log.info("hello ");
        Double amount = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId))
                .getFinalAmount();
        log.info("hello 2");

        User customer = userRepository.findById(user.getUserId())
                .orElseThrow(() -> new UserNotFoundException(user.getUserId()));
        String orderID = orderId.toString();
        String customerId = user.getUserId().toString();
        String phoneNo = customer.getPhone();
        String customerName = customer.getName();
        String email = customer.getEmail();

        log.info("hello 3");

        OrderEntity order = paymentService.createOrder(orderID, amount, customerId, phoneNo, email, customerName);
        log.info("hello 4");

        return new OrderResponseDTO(order.getPaymentSessionId());
    }

    public String paymentStatus(Long orderId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        OrderEntity payment = paymentService.fetchOrder(order.getId().toString());
        String status = payment.getOrderStatus();

        if (status != null && status.equals("PAID")) {
            log.info("paid");
            order.setPaymentStatus(PaymentStatus.SUCCESS);
            order.setStatus(OrderStatus.IN_PROGRESS);
            orderRepository.save(order);
        }

        if (status != null && status.equals("PAID")) {
            try {
                String retailerBody = "You have paid for order successfully.\n\n"
                        + "Order Details:\n"
                        + "Order id  :" + order.getId() + "\n"
                        + "Farmer name :" + order.getFarmer().getName() + "\n"
                        + "Amount :" + order.getFinalAmount() + "\n\n"

                        + "Please go to orders section to track your order.";

                String farmerBody = "You have received payment for your order.\n\n"
                        + "Order Details:\n"
                        + "Order id  :" + order.getId() + "\n"
                        + "Retailer name:" + order.getRetailer().getName() + "\n"
                        + "Amount :" + order.getFinalAmount() + "\n\n"
                        + "Please go to orders section to continue with delivery";

                notificationService.createNotification(NotificationType.PAYMENT_NOTIFICATION, retailerBody, order.getRetailer());
                notificationService.createNotification(NotificationType.PAYMENT_NOTIFICATION, farmerBody, order.getFarmer());

                emailService.sendEmail(order.getFarmer().getEmail(), "Congratulations! Payment received", farmerBody);
                emailService.sendEmail(order.getRetailer().getEmail(), "Payment successful", retailerBody);

            } catch (Exception e) {
                log.error("Email sending failed for order {}", order.getId(), e);
            }

        }

        return payment.getOrderStatus();

    }

    @Transactional
    public void giveFeedback(CustomUserDetails user, Long orderId, Integer rating, String msg) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));


        if (order.isFeedbackGiven()) {
            throw new FeedbackAlreadySubmittedException();
        }

        if (order.getStatus() != OrderStatus.DELIVERED)
            throw new OrderNotDeliveredException();

        User farmer = order.getFarmer();

        User retailer = userRepository.findById(user.getUserId())
                .orElseThrow(() -> new UserNotFoundException(user.getUserId()));

        if (!retailer.getId().equals(order.getRetailer().getId()))
            throw new UnauthorizedFeedbackException();

        Feedback feedback = new Feedback();
        feedback.setRetailer(retailer);
        feedback.setFarmer(farmer);
        feedback.setOrder(order);
        feedback.setRating(rating);
        feedback.setMessage(msg);

        feedbackRepository.save(feedback);

        farmer.setRatingCount(farmer.getRatingCount() + 1);
        farmer.setRatingSum(farmer.getRatingSum() + rating);
        farmer.setAverageRating((double) farmer.getRatingSum() / farmer.getRatingCount());

        order.setFeedbackGiven(true);
        order.setFeedbackCreatedAt(LocalDateTime.now());
        orderRepository.save(order);
        userRepository.save(farmer);


        try {
            String retailerBody = "Your feedback is sent to farmer successfully.\n\n"
                    + "Order Details:\n"
                    + "Order id  :" + order.getId() + "\n"
                    + "Farmer name :" + order.getFarmer().getName() + "\n"
                    + "Amount :" + order.getFinalAmount() + "\n\n"
                    + "Rating:" + feedback.getRating() + "\n";

            String farmerBody = "You have feedback for your order.\n\n"
                    + "Order Details:\n"
                    + "Order id  :" + order.getId() + "\n"
                    + "Retailer name:" + order.getRetailer().getName() + "\n"
                    + "Amount :" + order.getFinalAmount() + "\n\n"
                    + "Rating:" + feedback.getRating() + "\n";
            notificationService.createNotification(NotificationType.FEEDBACK_NOTIFICATION, retailerBody, order.getRetailer());
            notificationService.createNotification(NotificationType.FEEDBACK_NOTIFICATION, farmerBody, order.getFarmer());

            emailService.sendEmail(order.getFarmer().getEmail(), "Feedback received", farmerBody);
            emailService.sendEmail(order.getRetailer().getEmail(), "Feedback submitted successful", retailerBody);

        } catch (Exception e) {
            log.error("Email sending failed for feedback {}", feedback.getId(), e);
        }

    }
}
