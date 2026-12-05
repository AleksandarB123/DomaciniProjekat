# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

The repository holds two folders: `backend/`, a Spring Boot REST API, and `frontend/`, plain HTML, CSS and JavaScript with no Node.js, no build step and no framework. Node.js is not installed on this machine, so don't introduce npm tooling unless the user asks for it. The workspace is a git repository (branch `main`) shared with a colleague; `README.md` is the setup guide for people. The user writes in Serbian (Latin script), and code comments are in Serbian.

## Stack

- Java 25, Spring Boot 4.2.0 (parent POM), Maven via the wrapper
- Spring Web MVC, Spring Data JPA, Bean Validation, Spring Security (BCrypt, stateless)
- MySQL 8, running locally as the Windows service `MySQL80`; database `domacini`
- Liquibase for schema migrations (`ddl-auto=none`)
- Lombok and MapStruct (`componentModel = "spring"`)

## Commands

Run these from `backend/`. On Windows use `mvnw.cmd`; in Git Bash use `./mvnw`.

```sh
./mvnw spring-boot:run                 # run the app on http://localhost:8080
./mvnw clean compile                   # rebuild, including MapStruct *Impl classes
./mvnw clean package -DskipTests       # build the jar without tests
./mvnw test                            # all tests (needs MySQL running)
./mvnw test -Dtest=BackendApplicationTests              # one test class
./mvnw test -Dtest=BackendApplicationTests#contextLoads # one test method
```

## Conventions and pitfalls

- **Packages:** every class lives under `com.domacini.backend` (`entity`, `dto`, `mapper`, `repository`, `service`, `controller`, `config`, `exception`). The folder path must match the `package` line. Classes outside this base package are not picked up by component scanning.
- **IDs are `UUID`** everywhere: entities use `@GeneratedValue(strategy = GenerationType.UUID)`, repositories use `JpaRepository<X, UUID>`, DTOs use `UUID id`. In SQL, ID and foreign key columns are `BINARY(16)` without auto-increment.
- **Annotation processors:** Lombok, `mapstruct-processor` and `lombok-mapstruct-binding` are configured at the `maven-compiler-plugin` level in `pom.xml`, not inside `<executions>`. Keep them there, or VS Code's compiler stops generating `UserMapperImpl` and the app fails to start with "No qualifying bean of type 'UserMapper'". Running `mvnw` from a terminal while VS Code is open regenerates `target/generated-sources/annotations`, and VS Code can then keep stale "cannot be resolved" errors in `UserMapperImpl` and `CityMapperImpl` even though the code compiles. Touching the two files (changing only the timestamp) makes VS Code recheck them; if that doesn't help, use "Java: Clean Java Language Server Workspace".
- **Liquibase:** the master file is `src/main/resources/db/changelog/db.changelog-master.xml`. Each table has its own `<changeSet id="NNN-..." author="domacini">` with a `<sqlFile path="scripts/NNN-....sql" relativeToChangelogFile="true"/>` and a `<rollback>`. The SQL files are plain SQL without `--liquibase formatted sql` headers. Never edit a changeset that has already run, because it fails checksum validation. Add a new numbered one instead.
- **Cities:** the `cities` table (changesets 004 and 005; 005 seeds the 13 cities from the design, whose RZS figures still need checking) is served by `GET /api/cities` (public). A city's category and points per tour are not stored; `CityCategory.fromDomesticTourists()` computes them (null or under 20,000 is UNDISCOVERED with 120 points, up to 60,000 is MEDIUM with 80, above that is POPULAR with 50), and `CityMapper` adds them to `CityResponse`. `map_x` and `map_y` are percentages for placing the city on the landing page map.
- **Profile and levels:** `GET /api/users/me/profile` (authenticated) returns `ProfileResponse`: the user, achievement count, current and next level (`nextLevel` is null at the top), all levels, and earned achievements, newest first. Levels are not stored. `UserLevel.fromAchievementCount()` derives them from the number of earned achievements: BUREK at 0 (×1.0), PLJESKAVICA at 5 (×1.2), SARMA at 15 (×1.5), PRASE_NA_RAZNJU at 30 (×1.8). The multiplier is not yet applied to points anywhere.
- **Tour requests:** table `tour_requests` (changeset 006), `TourRequestService`, `TourRequestController` under `/api/tour-requests` (all authenticated): `POST` (guest sends `CreateTourRequestRequest`: `hostId`, `cityId`, `tourDate`, `guestsCount` 1-20, optional `message`), `GET /sent`, `GET /received`, `POST /{id}/accept|reject` (host only, PENDING only) and `POST /{id}/cancel` (guest only, PENDING or ACCEPTED). Statuses are `TourRequestStatus`. `TourRequestMapper` fills the other party's email and phone only when the status is ACCEPTED. A guest can't send a request to themselves (400 on `hostId`) or a second PENDING one to the same host for the same date (409). Any user can receive requests; `isHost` is not checked. `GET /api/users/search?q=` (authenticated, at least 2 characters, max 10 results, excludes the caller) matches part of the full name or the exact email and returns only `UserSummaryResponse` (id and name). Points are not yet awarded for tours.
- **Generic errors:** `NotFoundException` (404), `ForbiddenActionException` (403), `ConflictException` (409) and `InvalidFieldException(field, message)` (400 with that field in `errors`) are handled in `GlobalExceptionHandler`; reuse them for new features.
- **Security:** `SecurityConfig` permits `/api/auth/**`, `/error` and `GET /api/cities/**` and requires authentication everywhere else. Add new public endpoints to the `permitAll()` list.
- **Auth (JWT):** `POST /api/auth/login` returns `AuthResponse { token, user }`. The token is HS256-signed by `JwtService` (`JwtConfig` holds the encoder and decoder, secret `app.jwt.secret`, lifetime `app.jwt.expiration-minutes`), and its subject is the user's UUID. Protected endpoints read it with `@AuthenticationPrincipal Jwt jwt` and `UUID.fromString(jwt.getSubject())` (see `UserController` `GET /api/users/me`). It uses the `spring-boot-starter-security-oauth2-resource-server` starter, the Boot 4 name. A request with a bad or expired Bearer token gets 401 even on `permitAll` paths, so the frontend sends the token only to protected endpoints.
- **Errors:** `GlobalExceptionHandler` returns `ErrorResponse` with `status`, `message`, `path` and per-field `errors` (409 for an existing email, 400 for validation, 401 for a wrong email or password, 404 when the user doesn't exist). A 401 from a missing or invalid token comes from Spring Security, with no JSON body.
- **CORS:** `SecurityConfig.corsConfigurationSource()` allows `/api/**` from `http://localhost:5500` and `http://127.0.0.1:5500` (VS Code Live Server). If the frontend is served from another origin, add it there.

## Frontend

- Open `frontend/index.html` with the VS Code Live Server extension (port 5500). Opening the file directly (`file://`) fails because of CORS.
- The visual style follows design "B · Domaćin – priroda i domaćinstvo": colors and fonts are CSS variables at the top of `css/style.css`, and the ćilim stripes are the `.cilim-*` classes with inline SVG backgrounds.
- Pages: `index.html` is the landing page (`js/landing.js`, with SR/EN switching through `data-i18n` attributes and the `TEXTS` table; the choice is kept in localStorage), `register.html` (`js/register.js`, which logs the user in automatically after registering) and `login.html` (`js/login.js`). Below the hero, the landing page has the "Mapa utisaka" section (`#mapa`, `js/map.js`): pins built from `/api/cities`, plus a card for the selected city. Above the map, "Pretraži mesta" (`#place-search`) filters the same city list on the client, by name or specialty and by category, without a backend call. The search ignores case and diacritics (`đ` matches both "dj" and "d"). Cities that don't match are dimmed on the map, and clicking a result (or pressing Enter for the first one) selects it and scrolls to its card. Ratings and reviews show an empty state because the backend doesn't have them yet. `map.js` uses the globals from `landing.js` (`lang`, `t()`, `currentUser`, `userLoaded`) and registers itself in `renderHooks` so it redraws when the language or the user changes. Its texts live in `TEXTS` in `landing.js`. The other menu links and "Kako funkcioniše?" point to sections that don't exist yet.
- `profile.html` (`js/profile.js`) shows everything about the logged-in user from `/api/users/me/profile`: personal data, level with progress, and achievements. It is Serbian only (no SR/EN switch). Without a valid token it redirects to `login.html?next=profile.html`. `login.js` follows `next` only for pages in its `ALLOWED_NEXT_PAGES` list, so add new pages there.
- `requests.html` (`js/requests.js`, Serbian only) is the tour requests page: a form with host search, city, date, guest count and message on the left, and "Primljeni" / "Poslati" tabs with accept, reject and cancel buttons on the right. Like the profile, it redirects to `login.html?next=requests.html` without a token. `apiPost(path, body, token)` takes an optional token.
- The avatar menu (name, email, "Profil" and "Zahtevi za ture" links, "Odjavi se") is shared: `js/user-menu.js` provides `initUserMenu(onLogout)` and `fillUserMenu(user, avatarLabel)`, and every page with the menu needs the same `#avatar-btn`, `#user-menu`, `#menu-name`, `#menu-email` and `#logout-btn` markup. `js/format.js` holds the Serbian plural helpers (`bodovaSr`, `pointsWordSr`, `achievementsWordSr`, `placesWordSr`) and `formatMultiplierSr`.
- Add new CSS to the end of `style.css`, or use more specific selectors. Rules defined later in the file override earlier ones of the same specificity, and that already broke the landing hero layout once.
- `js/auth.js` keeps the JWT in localStorage (`domacin.token`) and provides `login()`, `logout()` and `fetchCurrentUser()`, which clears the token on 401 or 404.
- `js/api.js` holds `API_BASE_URL`, `apiPost()` and `apiGet(path, token)`. Backend errors come back as an `ApiError` with `status`, `message` and `fieldErrors` (the `errors` map from `ErrorResponse`).
- Page scripts such as `js/register.js` map `fieldErrors` onto inputs by field name, so the form `name` attributes must match the backend DTO field names. Render server data with `textContent`, not `innerHTML`.
- Scripts are plain `<script>` tags loaded in order and share globals, not ES modules: `api.js`, then `auth.js`; on pages with the avatar menu also `format.js` and `user-menu.js`; then the page script. On the landing page `map.js` comes after `landing.js`.
- To see the page without a browser: headless Edge (`msedge.exe --headless=new --screenshot=... --window-size=W,H --virtual-time-budget=6000 URL`) produces a screenshot. Live Server is started from the `BizKod` folder, so the address is `http://127.0.0.1:5500/frontend/index.html`. Headless Edge won't lay out narrower than about 500px, so check phone widths by putting the page in an `<iframe>` of that width. To run a test backend while VS Code is open, run the already compiled classes (`java -cp "target/classes;<classpath from mvnw dependency:build-classpath>" com.domacini.backend.BackendApplication --server.port=8081`) instead of `mvnw spring-boot:run`, which regenerates the MapStruct sources and confuses VS Code.

## Secrets

- The MySQL password and the JWT secret live in `backend/src/main/resources/application-local.properties`, which is gitignored and imported by `application.properties` through `spring.config.import=optional:classpath:application-local.properties`. Each developer creates their own from `application-local.properties.example`. Never commit real secrets: put new secret settings in the local file and a placeholder line in the `.example`. Any property can also be overridden with an environment variable (`SPRING_DATASOURCE_PASSWORD`, `APP_JWT_SECRET`).
