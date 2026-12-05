package com.domacini.backend.exception;

public class UserNotFoundException extends RuntimeException {

    public UserNotFoundException() {
        super("Korisnik ne postoji");
    }
}
