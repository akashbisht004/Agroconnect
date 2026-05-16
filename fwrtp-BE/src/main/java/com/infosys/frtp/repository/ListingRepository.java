package com.infosys.frtp.repository;

import com.infosys.frtp.entity.Listing;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ListingRepository extends JpaRepository<Listing, Long> {

    Page<Listing> findByFarmerId(Long farmerId, Pageable pageable);

    long countByFarmerId(Long farmerId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT l FROM Listing l WHERE l.id = :id")
    Optional<Listing> findByIdForUpdate(Long id);

    @Query(
            value = """
            SELECT l FROM Listing l
            WHERE (:search IS NULL OR LOWER(l.name) LIKE LOWER(CONCAT('%', :search, '%')))
              AND (:minPrice IS NULL OR l.price >= :minPrice)
              AND (:maxPrice IS NULL OR l.price <= :maxPrice)
        """,
            countQuery = """
            SELECT COUNT(l) FROM Listing l
            WHERE (:search IS NULL OR LOWER(l.name) LIKE LOWER(CONCAT('%', :search, '%')))
              AND (:minPrice IS NULL OR l.price >= :minPrice)
              AND (:maxPrice IS NULL OR l.price <= :maxPrice)
        """
    )
    Page<Listing> findFilteredListings(
            @Param("search") String search,
            @Param("minPrice") Double minPrice,
            @Param("maxPrice") Double maxPrice,
            Pageable pageable
    );

}
