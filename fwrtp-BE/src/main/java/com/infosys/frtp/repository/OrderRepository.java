package com.infosys.frtp.repository;

import com.infosys.frtp.entity.Order;
import com.infosys.frtp.enums.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Page<Order> findByFarmerId(Long farmerId, Pageable pageable);

    List<Order> findByFarmerId(Long farmerId);

    Page<Order> findByRetailerId(Long retailerId,Pageable pageable);

    List<Order> findByRetailerId(Long retailerId);

    long countByRetailerId(Long retailerId);

    long countByRetailerIdAndStatus(Long retailerId, OrderStatus status);

    long countByStatus(OrderStatus status);

    long countByFarmerId(Long farmerId);

    @Query("""
                SELECT SUM(o.finalAmount)
                FROM Order o
                WHERE o.farmer.id = :farmerId
                AND o.status = 'DELIVERED'
            """)
    Double sumEarningsByFarmer(Long farmerId);

}
