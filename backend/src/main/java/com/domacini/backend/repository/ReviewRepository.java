package com.domacini.backend.repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;
import com.domacini.backend.entity.Review;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReviewRepository extends JpaRepository<Review, UUID> {

    // Utisci za grad, najnoviji prvi; gost i domacin se ucitavaju u istom upitu
    @EntityGraph(attributePaths = {"reviewer", "host"})
    List<Review> findByCityIdOrderByCreatedAtDesc(UUID cityId);

    // Za dostignuce "Domacin za cistu peticu": koliko utisaka sa tom ocenom je domacin dobio
    long countByHostIdAndRating(UUID hostId, Integer rating);

    // Prosecna ocena i broj utisaka za svakog od datih domacina (oni bez utisaka se ne vracaju)
    @Query("""
            SELECT r.host.id AS hostId, AVG(r.rating) AS average, COUNT(r) AS count
            FROM Review r
            WHERE r.host.id IN :hostIds
            GROUP BY r.host.id
            """)
    List<HostRating> findHostRatings(@Param("hostIds") Collection<UUID> hostIds);

    interface HostRating {
        UUID getHostId();

        Double getAverage();

        Long getCount();
    }
}
