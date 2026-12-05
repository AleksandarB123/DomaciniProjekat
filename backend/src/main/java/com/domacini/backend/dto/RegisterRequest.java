package com.domacini.backend.dto;

import java.util.UUID;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Podaci koje frontend salje pri registraciji
public record RegisterRequest(

        @NotBlank(message = "Ime je obavezno")
        @Size(max = 50, message = "Ime moze imati najvise 50 karaktera")
        String firstName,

        @NotBlank(message = "Prezime je obavezno")
        @Size(max = 50, message = "Prezime moze imati najvise 50 karaktera")
        String lastName,

        @NotBlank(message = "Email je obavezan")
        @Email(message = "Email nije ispravan")
        @Size(max = 100, message = "Email moze imati najvise 100 karaktera")
        String email,

        @NotBlank(message = "Broj telefona je obavezan")
        @Pattern(regexp = "^\\+?[0-9]{8,15}$",
                message = "Broj telefona moze sadrzati samo cifre i + na pocetku (8 do 15 cifara)")
        String phoneNumber,

        @NotBlank(message = "Lozinka je obavezna")
        @Size(min = 8, max = 100, message = "Lozinka mora imati izmedju 8 i 100 karaktera")
        String password,

        // Nije obavezno: ako je izabran grad, korisnik je odmah domacin (vodic) u tom gradu
        UUID hostCityId
) {
}
