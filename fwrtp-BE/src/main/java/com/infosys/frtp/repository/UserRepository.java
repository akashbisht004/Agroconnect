package com.infosys.frtp.repository;

import com.infosys.frtp.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

    boolean existsByEmail(String email);
    boolean existsByPhone(String phone);
    User findByEmail(String email);
    Page<User> findByIsVerifiedFalse(Pageable pageable);
    Page<User> findByUserTypeAndIsVerified(String userType,boolean isVerified,Pageable pageable);
    long countByIsVerified(boolean isVerified);
    long countByUserTypeAndIsVerified(String userType, boolean isVerified);

}
