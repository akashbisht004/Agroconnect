package com.infosys.frtp.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "feedbacks",
        uniqueConstraints = {
                @UniqueConstraint(columnNames = "order_id")
        })
public class Feedback {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 500)
    private String message;

    @OneToOne
    @JoinColumn(name = "order_id", nullable = false, unique = true)
    private Order order;

    @Column(nullable = false)
    private Integer rating;

    @ManyToOne(optional = false)
    @JoinColumn(name = "farmer_id")
    private User farmer;

    @ManyToOne(optional = false)
    @JoinColumn(name = "retailer_id")
    private User retailer;

    @CreationTimestamp
    LocalDateTime createdAt;

}
