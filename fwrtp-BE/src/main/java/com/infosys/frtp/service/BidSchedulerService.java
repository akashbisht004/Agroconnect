package com.infosys.frtp.service;

import com.infosys.frtp.entity.Bid;
import com.infosys.frtp.entity.Order;
import com.infosys.frtp.entity.Product;
import com.infosys.frtp.enums.*;
import com.infosys.frtp.repository.BidRepository;
import com.infosys.frtp.repository.OrderRepository;
import com.infosys.frtp.repository.ProductRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class BidSchedulerService {
    private final ProductRepository productRepository;
    private final BidRepository bidRepository;
    private final OrderRepository orderRepository;
    private final EmailService emailService;
    private final NotificationService notificationService;

    @Scheduled(fixedRate = 60000)
    @Transactional
    public void closeExpiredBids() {
        log.info("Running bid closing scheduler...");
        List<Product> expiredProducts =
                productRepository.findByStatusAndBidEndTimeBefore(
                        ProductStatus.BIDDING_OPEN,
                        LocalDateTime.now()
                );
        for (Product product : expiredProducts) {
            processProduct(product);
        }
    }

    private void processProduct(Product product) {

        List<Bid> bids = bidRepository.findByProductId(product.getId());

        if (bids.isEmpty()) {
            product.setStatus(ProductStatus.BIDDING_CLOSED);

            String body = "\nBidding closed for your product.\n\n"
                    + "Product Details:\n"
                    + "Product name :" + product.getName() + "\n"
                    + "No bids received for this product.";

            productRepository.save(product);

            notificationService.createNotification(NotificationType.BID_NOTIFICATION, body, product.getFarmer());
            emailService.sendEmail(product.getFarmer().getEmail(),"Bidding closed for: "+product.getName(),body);

            return;
        }

        Bid winningBid = bids.stream()
                .max(Comparator.comparing(Bid::getBidAmount))
                .get();

        for (Bid bid : bids) {
            if (bid.getId().equals(winningBid.getId())) {
                bid.setStatus(BidStatus.WINNER);
            } else {
                bid.setStatus(BidStatus.LOST);
            }
        }
        bidRepository.saveAll(bids);

        createOrder(product, winningBid);

        product.setStatus(ProductStatus.ORDER_CREATED);
        productRepository.save(product);
    }

    private void createOrder(Product product, Bid winningBid) {


        Order order = new Order();
        order.setProduct(product);
        order.setFarmer(product.getFarmer());
        order.setRetailer(winningBid.getRetailer());
        order.setWinningBid(winningBid);
        order.setSaleType(SaleType.AUCTION);
        order.setQuantity(product.getQuantity());
        order.setFinalAmount(winningBid.getBidAmount() * product.getQuantity());
        order.setStatus(OrderStatus.CONFIRMED);
        order.setPaymentStatus(PaymentStatus.PENDING);
        order.setCreatedAt(LocalDateTime.now());

        String emailContent = "You have won bid successfully.\n\n"
                + "Product Details:\n"
                + "Product name :" + product.getName() + "\n"
                + "Bid id: " +winningBid.getId() +"\n"
                + "Bid amount :" + winningBid.getBidAmount() + "\n\n"
                + "Please go to orders section to proceed with payment.";

        String emailContent2 = "Bidding successfully completed for your product\n\n"
                + "Product Details:\n"
                + "Product name :" + product.getName() + "\n"
                + "Bid id: " +winningBid.getId() +"\n"
                + "Bid amount :" + winningBid.getBidAmount() + "\n\n"
                + "Please go to orders section to view order status.";


        orderRepository.save(order);

        notificationService.createNotification(NotificationType.ORDER_NOTIFICATION, emailContent2, product.getFarmer());
        notificationService.createNotification(NotificationType.ORDER_NOTIFICATION, emailContent, winningBid.getRetailer());


        emailService.sendEmail(winningBid.getRetailer().getEmail(),"Congratulations! Won bid for "+product.getName(),emailContent);
        emailService.sendEmail(product.getFarmer().getEmail(),"Congratulations! bidding successful for "+product.getName(),emailContent2);
    }
}
