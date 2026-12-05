package com.domacini.backend.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import com.domacini.backend.entity.TourRequest;
import com.domacini.backend.entity.TourRequestStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TourRequestRepository extends JpaRepository<TourRequest, UUID> {

    // Gost, domacin i grad se ucitavaju u istom upitu, jer ih odgovor uvek prikazuje

    // Zahtevi koje je korisnik poslao, najnoviji prvi
    @EntityGraph(attributePaths = {"guest", "host", "city"})
    List<TourRequest> findByGuestIdOrderByCreatedAtDesc(UUID guestId);

    // Zahtevi koje je korisnik dobio kao domacin, najnoviji prvi
    @EntityGraph(attributePaths = {"guest", "host", "city"})
    List<TourRequest> findByHostIdOrderByCreatedAtDesc(UUID hostId);

    // Da gost ne posalje isti zahtev dvaput dok prvi jos ceka odgovor
    boolean existsByGuestIdAndHostIdAndTourDateAndStatus(UUID guestId, UUID hostId,
                                                         LocalDate tourDate, TourRequestStatus status);
}
