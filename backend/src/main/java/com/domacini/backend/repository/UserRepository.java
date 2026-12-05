package com.domacini.backend.repository;

import java.util.UUID;
import com.domacini.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, UUID> {

    boolean existsByEmail(String email);

    // Trebace za prijavu
    Optional<User> findByEmail(String email);
}
