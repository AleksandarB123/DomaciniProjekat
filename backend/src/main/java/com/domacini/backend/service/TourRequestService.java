package com.domacini.backend.service;

import com.domacini.backend.dto.CreateTourRequestRequest;
import com.domacini.backend.dto.TourRequestResponse;
import com.domacini.backend.entity.City;
import com.domacini.backend.entity.TourRequest;
import com.domacini.backend.entity.TourRequestStatus;
import com.domacini.backend.entity.User;
import com.domacini.backend.exception.ConflictException;
import com.domacini.backend.exception.ForbiddenActionException;
import com.domacini.backend.exception.InvalidFieldException;
import com.domacini.backend.exception.NotFoundException;
import com.domacini.backend.exception.UserNotFoundException;
import com.domacini.backend.mapper.TourRequestMapper;
import com.domacini.backend.repository.CityRepository;
import com.domacini.backend.repository.TourRequestRepository;
import com.domacini.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

// Zahtevi za turu: gost salje, domacin prihvata ili odbija, gost moze da otkaze
@Service
@RequiredArgsConstructor
public class TourRequestService {

    private final TourRequestRepository tourRequestRepository;
    private final UserRepository userRepository;
    private final CityRepository cityRepository;
    private final TourRequestMapper tourRequestMapper;

    @Transactional
    public TourRequestResponse create(UUID guestId, CreateTourRequestRequest request) {
        if (guestId.equals(request.hostId())) {
            throw new InvalidFieldException("hostId", "Ne možeš poslati zahtev samom sebi");
        }

        User guest = userRepository.findById(guestId).orElseThrow(UserNotFoundException::new);
        User host = userRepository.findById(request.hostId())
                .orElseThrow(() -> new InvalidFieldException("hostId", "Izabrani domaćin ne postoji"));
        City city = cityRepository.findById(request.cityId())
                .orElseThrow(() -> new InvalidFieldException("cityId", "Izabrani grad ne postoji"));

        if (tourRequestRepository.existsByGuestIdAndHostIdAndTourDateAndStatus(
                guestId, host.getId(), request.tourDate(), TourRequestStatus.PENDING)) {
            throw new ConflictException("Već si poslao zahtev ovom domaćinu za taj datum i čekaš odgovor");
        }

        String message = request.message() == null || request.message().isBlank()
                ? null
                : request.message().trim();

        TourRequest tourRequest = TourRequest.builder()
                .guest(guest)
                .host(host)
                .city(city)
                .tourDate(request.tourDate())
                .guestsCount(request.guestsCount())
                .message(message)
                .build();

        // saveAndFlush: created_at (@CreationTimestamp) se popunjava tek pri upisu u bazu,
        // a treba nam vec u odgovoru
        return tourRequestMapper.toResponse(tourRequestRepository.saveAndFlush(tourRequest));
    }

    @Transactional(readOnly = true)
    public List<TourRequestResponse> getSent(UUID userId) {
        return tourRequestMapper.toResponses(tourRequestRepository.findByGuestIdOrderByCreatedAtDesc(userId));
    }

    @Transactional(readOnly = true)
    public List<TourRequestResponse> getReceived(UUID userId) {
        return tourRequestMapper.toResponses(tourRequestRepository.findByHostIdOrderByCreatedAtDesc(userId));
    }

    // Samo domacin, i samo dok zahtev ceka odgovor
    @Transactional
    public TourRequestResponse accept(UUID requestId, UUID userId) {
        TourRequest request = findForHost(requestId, userId);
        requireStatus(request, TourRequestStatus.PENDING);
        return changeStatus(request, TourRequestStatus.ACCEPTED);
    }

    @Transactional
    public TourRequestResponse reject(UUID requestId, UUID userId) {
        TourRequest request = findForHost(requestId, userId);
        requireStatus(request, TourRequestStatus.PENDING);
        return changeStatus(request, TourRequestStatus.REJECTED);
    }

    // Gost moze da otkaze zahtev koji ceka odgovor ili je vec prihvacen
    @Transactional
    public TourRequestResponse cancel(UUID requestId, UUID userId) {
        TourRequest request = findById(requestId);
        if (!request.getGuest().getId().equals(userId)) {
            throw new ForbiddenActionException("Samo gost koji je poslao zahtev može da ga otkaže");
        }
        requireStatus(request, TourRequestStatus.PENDING, TourRequestStatus.ACCEPTED);
        return changeStatus(request, TourRequestStatus.CANCELLED);
    }

    private TourRequest findById(UUID requestId) {
        return tourRequestRepository.findById(requestId)
                .orElseThrow(() -> new NotFoundException("Zahtev ne postoji"));
    }

    private TourRequest findForHost(UUID requestId, UUID userId) {
        TourRequest request = findById(requestId);
        if (!request.getHost().getId().equals(userId)) {
            throw new ForbiddenActionException("Samo domaćin kome je zahtev poslat može da odgovori na njega");
        }
        return request;
    }

    private void requireStatus(TourRequest request, TourRequestStatus... allowed) {
        for (TourRequestStatus status : allowed) {
            if (request.getStatus() == status) {
                return;
            }
        }
        throw new ConflictException("Zahtev je već obrađen (" + request.getStatus() + ")");
    }

    private TourRequestResponse changeStatus(TourRequest request, TourRequestStatus status) {
        request.setStatus(status);
        request.setRespondedAt(LocalDateTime.now());
        return tourRequestMapper.toResponse(request);
    }
}
