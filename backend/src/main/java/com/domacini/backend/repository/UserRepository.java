package com.domacini.backend.repository;

import java.util.UUID;
import com.domacini.backend.entity.User;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, UUID> {

    boolean existsByEmail(String email);

    // Trebace za prijavu
    Optional<User> findByEmail(String email);

    // Zakljucava korisnika do kraja transakcije, da se bodovi ne menjaju istovremeno iz dve ture
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT u FROM User u WHERE u.id = :id")
    Optional<User> findByIdForUpdate(@Param("id") UUID id);

    // Vodici (domacini) u gradu, za izbor vodica pri slanju zahteva za turu
    List<User> findByIsHostTrueAndCityId(UUID cityId);
}
