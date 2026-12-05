package com.domacini.backend.exception;

// Trazeni zapis (grad, zahtev...) ne postoji -> 404
public class NotFoundException extends RuntimeException {
    public NotFoundException(String message) {
        super(message);
    }
}
