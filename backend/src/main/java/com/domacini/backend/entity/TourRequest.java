package com.domacini.backend.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

// Gost moli domacina da ga provede kroz grad; domacin zahtev prihvata ili odbija
@Entity
@Table(name = "tour_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TourRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // Ko salje zahtev
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "guest_id", nullable = false)
    private User guest;

    // Kome je zahtev poslat
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "host_id", nullable = false)
    private User host;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "city_id", nullable = false)
    private City city;

    @Column(name = "tour_date", nullable = false)
    private LocalDate tourDate;

    @Column(name = "guests_count", nullable = false)
    private Integer guestsCount;

    @Column(name = "message", length = 500)
    private String message;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private TourRequestStatus status = TourRequestStatus.PENDING;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // Kada je domacin prihvatio/odbio, odnosno gost otkazao
    @Column(name = "responded_at")
    private LocalDateTime respondedAt;

    // Popunjava se kad gost potvrdi da je tura zavrsena (status COMPLETED)
    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    // Koliko je gost platio i koliko je domacin dobio za ovu turu
    @Column(name = "guest_points")
    private Integer guestPoints;

    @Column(name = "host_points")
    private Integer hostPoints;
}
