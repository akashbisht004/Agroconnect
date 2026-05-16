package com.infosys.frtp.repository;

import com.infosys.frtp.entity.Feedback;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FeedbackRepository extends JpaRepository<Feedback,Long> {

    Optional<Feedback> findByOrderId(Long orderId);

    boolean existsByOrderId(Long orderId);

    Page<Feedback> findByFarmerId(Long farmerId, Pageable pageable);

    Page<Feedback> findByRetailerId(Long retailerId, Pageable pageable);

}
