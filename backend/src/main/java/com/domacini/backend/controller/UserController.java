package com.domacini.backend.controller;

import com.domacini.backend.dto.ProfileResponse;
import com.domacini.backend.dto.UserResponse;
import com.domacini.backend.dto.UserSummaryResponse;
import com.domacini.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    // Trenutno prijavljeni korisnik; id se cita iz tokena (zaglavlje Authorization: Bearer ...)
    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal Jwt jwt) {
        return userService.getById(UUID.fromString(jwt.getSubject()));
    }

    // Sve za stranicu "Profil": podaci, nivo i osvojena dostignuca
    @GetMapping("/me/profile")
    public ProfileResponse profile(@AuthenticationPrincipal Jwt jwt) {
        return userService.getProfile(UUID.fromString(jwt.getSubject()));
    }

    // Pretraga drugih korisnika po imenu i prezimenu ili tacnom emailu, npr. /api/users/search?q=marko
    @GetMapping("/search")
    public List<UserSummaryResponse> search(@AuthenticationPrincipal Jwt jwt,
                                            @RequestParam(name = "q", defaultValue = "") String query) {
        return userService.search(query, UUID.fromString(jwt.getSubject()));
    }
}
