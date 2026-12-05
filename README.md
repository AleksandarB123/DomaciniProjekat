# Domaćin

Aplikacija u kojoj je svako i domaćin i turista: provedeš goste kroz svoj grad, zaradiš bodove i potrošiš ih kad putuješ kod drugih domaćina po Srbiji.

- `backend/`: Spring Boot REST API (Java 25, MySQL, Liquibase, JWT)
- `frontend/`: običan HTML, CSS i JavaScript, bez Node.js-a i bez build koraka

## Šta ti treba

- **JDK 25.** Maven ne moraš da instaliraš, projekat ima `mvnw`.
- **MySQL 8**, pokrenut lokalno na portu 3306, sa korisnikom `root`. Bazu `domacini` backend pravi sam pri prvom pokretanju.
- **VS Code** sa ekstenzijama *Extension Pack for Java* i *Live Server*.

## Prvo pokretanje

1. Kloniraj repozitorijum i otvori folder u VS Code-u.
2. Napravi lokalna podešavanja. Iskopiraj
   `backend/src/main/resources/application-local.properties.example`
   u `application-local.properties` u istom folderu i upiši:
   - `spring.datasource.password`: lozinku svog MySQL korisnika `root`
   - `app.jwt.secret`: svoj ključ, npr. iz Git Bash-a: `openssl rand -base64 32`

   Taj fajl je u `.gitignore` i **nikad ne ide u git**. Svako ima svoj.
3. Pokreni backend iz foldera `backend/`:
   ```sh
   mvnw.cmd spring-boot:run      # Windows (cmd / PowerShell)
   ./mvnw spring-boot:run        # Git Bash
   ```
   Pri prvom pokretanju Liquibase napravi sve tabele i ubaci gradove. Backend radi na `http://localhost:8080`, a provera je `http://localhost:8080/api/cities`.
4. Otvori frontend: u VS Code-u desni klik na `frontend/index.html`, pa **Open with Live Server**. Stranica mora da ide preko Live Servera (port 5500). Ako fajl otvoriš direktno (`file://`), backend će ga odbiti zbog CORS-a.

## Rad u timu

- Pre nego što počneš: `git pull`.
- Promene baze idu **samo kao novi Liquibase changeset**: novi SQL fajl `NNN-....sql` u `db/changelog/scripts/` i novi `<changeSet>` u `db.changelog-master.xml`. Nikad ne menjaj changeset koji je već pušten, jer onda kolegi pukne pokretanje (checksum).
- Ako dodaješ novo podešavanje sa tajnom vrednošću, stavi pravu vrednost u svoj `application-local.properties`, a u `.example` dodaj red sa lažnom vrednošću i objašnjenjem.

Detaljnije konvencije (paketi, UUID ključevi, MapStruct, JWT, frontend skripte) su u `CLAUDE.md`.
