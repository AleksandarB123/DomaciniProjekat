package com.domacini.backend.exception;

// Ista poruka i za nepostojeci email i za pogresnu lozinku,
// da se ne otkrije koji email postoji u bazi
public class InvalidCredentialsException extends RuntimeException {

    public InvalidCredentialsException() {
        super("Pogresan email ili lozinka");
    }
}
