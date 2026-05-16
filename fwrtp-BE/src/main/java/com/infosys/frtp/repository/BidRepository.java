package com.infosys.frtp.repository;

import com.infosys.frtp.entity.Bid;
import com.infosys.frtp.enums.BidStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BidRepository extends JpaRepository<Bid, Long> {

    List<Bid> findByProductId(Long productId);

    Optional<Bid> findById(Long bidId);

    Optional<Bid> findByProductIdAndRetailerId(Long productId, Long retailerId);

    List<Bid> findByRetailerId(Long retailerId);

    Optional<Bid> findTopByProductIdOrderByBidAmountDesc(Long productId);

    @Query("""
                SELECT b FROM Bid b
            WHERE b.retailer.id = :userId
            ORDER BY b.bidTime DESC
            """)
    Page<Bid> findMyBids(
            @Param("userId") Long userId,
            Pageable pageable
    );

    @Query("""
    SELECT b FROM Bid b
    WHERE b.retailer.id = :userId
      AND b.status IN :statuses
""")
    Page<Bid> findMyBidsByStatus(
            Long userId,
            List<BidStatus> statuses,
            Pageable pageable
    );



    long countByProductId(Long id);
}
