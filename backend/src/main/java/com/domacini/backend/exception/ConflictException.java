package com.domacini.backend.exception;

// Radnja nije moguca u trenutnom stanju, npr. zahtev je vec prihvacen -> 409
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }
}
