package com.domacini.backend.service;

import com.domacini.backend.dto.CityResponse;
import com.domacini.backend.mapper.CityMapper;
import com.domacini.backend.repository.CityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CityService {

    private final CityRepository cityRepository;
    private final CityMapper cityMapper;

    @Transactional(readOnly = true)
    public List<CityResponse> getAll() {
        return cityMapper.toResponses(cityRepository.findAllByOrderByNameAsc());
    }
}
