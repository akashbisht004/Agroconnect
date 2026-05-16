package com.infosys.frtp.entity;

import com.infosys.frtp.enums.ListingStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Entity
@Table(name = "listings")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Listing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private Double quantity;
    private Double price;
    private String address;

    @ElementCollection
    private List<String> images;

    @Enumerated(EnumType.STRING)
    private ListingStatus status;

    @ManyToOne
    private User farmer;
}
