package com.domacini.backend.exception;

// Korisnik pokusava nesto sto mu ne pripada, npr. da prihvati tudji zahtev -> 403
public class ForbiddenActionException extends RuntimeException {
    public ForbiddenActionException(String message) {
        super(message);
    }
}
