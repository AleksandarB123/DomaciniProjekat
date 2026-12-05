package com.domacini.backend.repository;

import java.util.List;
import java.util.UUID;
import com.domacini.backend.entity.Review;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewRepository extends JpaRepository<Review, UUID> {

    // Utisci za grad, najnoviji prvi; gost i domacin se ucitavaju u istom upitu
    @EntityGraph(attributePaths = {"reviewer", "host"})
    List<Review> findByCityIdOrderByCreatedAtDesc(UUID cityId);

    // Za dostignuce "Domacin za cistu peticu": koliko utisaka sa tom ocenom je domacin dobio
    long countByHostIdAndRating(UUID hostId, Integer rating);
}
