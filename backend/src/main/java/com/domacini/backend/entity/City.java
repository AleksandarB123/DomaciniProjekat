package com.domacini.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "cities")
@Getter
@Setter
@NoArgsConstructor
public class City {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "name", nullable = false, unique = true, length = 100)
    private String name;

    // Sta gost treba da proba, npr. "pirotski kackavalj i peglana kobasica"
    @Column(name = "specialty")
    private String specialty;

    // Broj domacih turista godisnje po RZS; null znaci da RZS ne prati mesto posebno.
    // Od ovog broja zavisi kategorija grada i bodovi po turi (CityCategory).
    @Column(name = "domestic_tourists")
    private Integer domesticTourists;

    // Polozaj na mapi u procentima (0-100) od leve i gornje ivice
    @Column(name = "map_x", nullable = false)
    private Double mapX;

    @Column(name = "map_y", nullable = false)
    private Double mapY;
}
