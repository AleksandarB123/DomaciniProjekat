// Prijava: JWT token iz backenda cuva se u localStorage,
// pa korisnik ostaje prijavljen i posle osvezavanja stranice (dok token ne istekne)
const TOKEN_KEY = "domacin.token";

function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

function clearToken() {
    localStorage.removeItem(TOKEN_KEY);
}

async function login(email, password) {
    const data = await apiPost("/auth/login", { email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    return data.user;
}

function logout() {
    clearToken();
}

// Vraca prijavljenog korisnika ili null ako niko nije prijavljen
async function fetchCurrentUser() {
    const token = getToken();
    if (!token) {
        return null;
    }
    try {
        return await apiGet("/users/me", token);
    } catch (error) {
        // Token je istekao ili korisnik vise ne postoji: odjavi ga
        if (error.status === 401 || error.status === 404) {
            clearToken();
        }
        return null;
    }
}
