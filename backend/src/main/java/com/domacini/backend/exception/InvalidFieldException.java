package com.domacini.backend.exception;

import lombok.Getter;

// Polje je ispravno popunjeno, ali vrednost nema smisla (npr. zahtev samom sebi) -> 400,
// sa greskom za to polje kao kod @Valid
@Getter
public class InvalidFieldException extends RuntimeException {
    private final String field;

    public InvalidFieldException(String field, String message) {
        super(message);
        this.field = field;
    }
}
