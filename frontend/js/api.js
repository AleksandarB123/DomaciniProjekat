// Adresa backenda. Promeni je ovde ako backend radi na drugom portu.
const API_BASE_URL = "http://localhost:8080/api";

// Greska koju vraca backend: status, poruka i greske po poljima
// (isti oblik kao ErrorResponse u backendu)
class ApiError extends Error {
    constructor(status, message, fieldErrors) {
        super(message);
        this.status = status;
        this.fieldErrors = fieldErrors;
    }
}

async function apiRequest(method, path, options = {}) {
    const headers = {};
    if (options.body !== undefined) {
        headers["Content-Type"] = "application/json";
    }
    if (options.token) {
        headers["Authorization"] = "Bearer " + options.token;
    }

    let response;
    try {
        response = await fetch(API_BASE_URL + path, {
            method,
            headers,
            body: options.body !== undefined ? JSON.stringify(options.body) : undefined
        });
    } catch (networkError) {
        // fetch puca samo kad server uopste nije dostupan (ili CORS blokira zahtev)
        throw new ApiError(0, "Server nije dostupan. Proveri da li je backend pokrenut na portu 8080.", {});
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const message = (data && data.message) || "Došlo je do greške (" + response.status + ").";
        const fieldErrors = (data && data.errors) || {};
        throw new ApiError(response.status, message, fieldErrors);
    }

    return data;
}

// token se salje samo za zasticene endpointe (los token daje 401 i na javnim)
function apiPost(path, body, token) {
    return apiRequest("POST", path, { body, token });
}

// Za zahteve koji traze prijavljenog korisnika
function apiGet(path, token) {
    return apiRequest("GET", path, { token });
}

// Izmena postojecih podataka (npr. PUT /users/me/host-city)
function apiPut(path, body, token) {
    return apiRequest("PUT", path, { body, token });
}
