package com.domacini.backend.exception;

public class EmailAlreadyExistsException extends RuntimeException {

    public EmailAlreadyExistsException(String email) {
        super("Korisnik sa email adresom " + email + " vec postoji");
    }
}
