package com.domacini.backend.service;

import com.domacini.backend.dto.CreateTourRequestRequest;
import com.domacini.backend.dto.TourRequestResponse;
import com.domacini.backend.entity.City;
import com.domacini.backend.entity.CityCategory;
import com.domacini.backend.entity.TourRequest;
import com.domacini.backend.entity.TourRequestStatus;
import com.domacini.backend.entity.User;
import com.domacini.backend.entity.UserLevel;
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

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

// Zahtevi za turu: gost salje, domacin prihvata ili odbija, gost moze da otkaze,
// a posle odrzane ture gost potvrdjuje da je zavrsena i tada se prenose bodovi
@Service
@RequiredArgsConstructor
public class TourRequestService {

    private final TourRequestRepository tourRequestRepository;
    private final UserRepository userRepository;
    private final CityRepository cityRepository;
    private final TourRequestMapper tourRequestMapper;
    private final AchievementService achievementService;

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

        // Vodic mora biti domacin bas u izabranom gradu
        if (!Boolean.TRUE.equals(host.getIsHost()) || host.getCity() == null
                || !host.getCity().getId().equals(city.getId())) {
            throw new InvalidFieldException("hostId", "Izabrani vodič nije domaćin u ovom gradu");
        }

        if (tourRequestRepository.existsByGuestIdAndHostIdAndTourDateAndStatus(
                guestId, host.getId(), request.tourDate(), TourRequestStatus.PENDING)) {
            throw new ConflictException("Već si poslao zahtev ovom domaćinu za taj datum i čekaš odgovor");
        }

        // Bodovi se skidaju tek kad se tura zavrsi, ali gost vec sada mora da ih ima dovoljno
        requireEnoughPoints(guest, city);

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

    // Gost potvrdjuje da je tura odrzana i bila dobra. Tada se prenose bodovi:
    // gostu se skida cena mesta, a domacin dobija cenu mesta x mnozilac svog nivoa.
    // Zavrsena tura moze obojici doneti i nova dostignuca (AchievementService).
    @Transactional
    public TourRequestResponse complete(UUID requestId, UUID userId) {
        TourRequest request = tourRequestRepository.findByIdForUpdate(requestId)
                .orElseThrow(() -> new NotFoundException("Zahtev ne postoji"));
        if (!request.getGuest().getId().equals(userId)) {
            throw new ForbiddenActionException("Samo gost koji je zakazao turu može da potvrdi da je završena");
        }
        if (request.getStatus() == TourRequestStatus.PENDING) {
            throw new ConflictException("Domaćin još nije prihvatio ovaj zahtev");
        }
        if (request.getStatus() == TourRequestStatus.COMPLETED) {
            throw new ConflictException("Ova tura je već završena i bodovi su preneti");
        }
        requireStatus(request, TourRequestStatus.ACCEPTED);
        if (request.getTourDate().isAfter(LocalDate.now())) {
            throw new ConflictException("Tura je zakazana za " + request.getTourDate()
                    + ". Možeš da je potvrdiš tek tog dana ili posle.");
        }

        // Oba korisnika se zakljucavaju (uvek istim redom, da dve istovremene ture ne cekaju jedna drugu)
        UUID guestId = request.getGuest().getId();
        UUID hostId = request.getHost().getId();
        boolean guestFirst = guestId.compareTo(hostId) < 0;
        User first = lockUser(guestFirst ? guestId : hostId);
        User second = lockUser(guestFirst ? hostId : guestId);
        User guest = guestFirst ? first : second;
        User host = guestFirst ? second : first;

        City city = request.getCity();
        requireEnoughPoints(guest, city);

        int guestPoints = pointsPerTour(city);
        // Nivo domacina zavisi od zbira poena njegovih dostignuca; refresh mu prvo dodeli
        // dostignuca do kojih je vec stigao (npr. posle novih utisaka)
        achievementService.refresh(host);
        UserLevel hostLevel = UserLevel.fromAchievementPoints(achievementService.earnedPoints(host));
        int hostPoints = (int) Math.round(guestPoints * hostLevel.getPointsMultiplier());

        guest.setPoints(guest.getPoints() - guestPoints);
        host.setPoints(host.getPoints() + hostPoints);

        request.setStatus(TourRequestStatus.COMPLETED);
        request.setCompletedAt(LocalDateTime.now());
        request.setGuestPoints(guestPoints);
        request.setHostPoints(hostPoints);

        // Zavrsena tura se odmah broji za dostignuca, i gostu i domacinu
        achievementService.refresh(guest);
        achievementService.refresh(host);
        return tourRequestMapper.toResponse(request);
    }

    private User lockUser(UUID id) {
        return userRepository.findByIdForUpdate(id).orElseThrow(UserNotFoundException::new);
    }

    private int pointsPerTour(City city) {
        return CityCategory.fromDomesticTourists(city.getDomesticTourists()).getPointsPerTour();
    }

    private void requireEnoughPoints(User guest, City city) {
        int price = pointsPerTour(city);
        if (guest.getPoints() < price) {
            throw new ConflictException("Nemaš dovoljno bodova za turu u gradu " + city.getName()
                    + ": tura košta " + price + ", a imaš " + guest.getPoints()
                    + ". Bodove skupljaš kad ti ugostiš nekoga.");
        }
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
