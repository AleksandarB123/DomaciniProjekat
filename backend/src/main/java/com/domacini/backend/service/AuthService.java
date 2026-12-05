package com.domacini.backend.service;

import com.domacini.backend.dto.AuthResponse;
import com.domacini.backend.dto.LoginRequest;
import com.domacini.backend.dto.RegisterRequest;
import com.domacini.backend.dto.UserResponse;
import com.domacini.backend.entity.User;
import com.domacini.backend.exception.EmailAlreadyExistsException;
import com.domacini.backend.exception.InvalidCredentialsException;
import com.domacini.backend.exception.InvalidFieldException;
import com.domacini.backend.mapper.UserMapper;
import com.domacini.backend.repository.CityRepository;
import com.domacini.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final CityRepository cityRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public UserResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyExistsException(email);
        }

        User user = userMapper.toEntity(request);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));

        // Izabran grad pri registraciji: korisnik je odmah domacin (vodic) u tom gradu
        if (request.hostCityId() != null) {
            user.setCity(cityRepository.findById(request.hostCityId())
                    .orElseThrow(() -> new InvalidFieldException("hostCityId", "Izabrani grad ne postoji")));
            user.setIsHost(true);
        }

        User saved = userRepository.save(user);
        return userMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .filter(u -> passwordEncoder.matches(request.password(), u.getPassword()))
                .orElseThrow(InvalidCredentialsException::new);

        return new AuthResponse(jwtService.generateToken(user), userMapper.toResponse(user));
    }
}
