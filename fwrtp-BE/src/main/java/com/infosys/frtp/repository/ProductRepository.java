package com.infosys.frtp.repository;

import com.infosys.frtp.dto.ProductBidStatsDTO;
import com.infosys.frtp.entity.Bid;
import com.infosys.frtp.entity.Product;
import com.infosys.frtp.enums.ProductStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findByIdAndFarmerId(Long productId, Long farmerId);

    long countByFarmerId(Long farmerId);

    @Query("""
                SELECT p FROM Product p
                WHERE p.farmer.id = :farmerId
                AND (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')))
                AND (:status IS NULL OR p.status = :status)
            """)
    Page<Product> findFilteredProducts(
            @Param("farmerId") Long farmerId,
            @Param("search") String search,
            @Param("status") ProductStatus status,
            Pageable pageable
    );

    List<Product> findByStatusAndBidEndTimeBefore(ProductStatus status, LocalDateTime time);

    @Query("""
                SELECT new com.infosys.frtp.dto.ProductBidStatsDTO(
                    p.id,
                    COALESCE(MAX(b.bidAmount), 0),
                    COUNT(b)
                )
                FROM Product p
                LEFT JOIN Bid b ON b.product.id = p.id
                WHERE p.id IN :productIds
                GROUP BY p.id
            """)
    List<ProductBidStatsDTO> findBidStatsForProducts(
            @Param("productIds") List<Long> productIds
    );

    @EntityGraph(attributePaths = {"images"})
    @Query("""
                SELECT p FROM Product p
                WHERE (:status IS NULL OR p.status = :status)
            """)
    Page<Product> findProductsWithImages(
            @Param("status") ProductStatus status,
            Pageable pageable
    );

}
