// Ista imena polja kao u LoginRequest na backendu
const FIELDS = ["email", "password"];

const form = document.getElementById("login-form");
const submitBtn = document.getElementById("submit-btn");
const formAlert = document.getElementById("form-alert");
const passwordInput = document.getElementById("password");
const togglePasswordBtn = document.getElementById("toggle-password");

function setFieldError(name, message) {
    const input = form.elements[name];
    document.getElementById(name + "-error").textContent = message || "";
    input.closest(".field").classList.toggle("has-error", Boolean(message));
    if (message) {
        input.setAttribute("aria-invalid", "true");
    } else {
        input.removeAttribute("aria-invalid");
    }
}

function clearErrors() {
    FIELDS.forEach((name) => setFieldError(name, null));
    formAlert.hidden = true;
    formAlert.textContent = "";
}

form.addEventListener("input", (event) => {
    if (FIELDS.includes(event.target.name)) {
        setFieldError(event.target.name, null);
    }
});

// ?next=profile.html -> posle prijave idi na profil.
// Dozvoljene su samo nase stranice, da link ne moze da posalje korisnika na drugi sajt.
const ALLOWED_NEXT_PAGES = ["index.html", "profile.html", "requests.html"];

function nextPage() {
    const next = new URLSearchParams(window.location.search).get("next");
    return ALLOWED_NEXT_PAGES.includes(next) ? next : "index.html";
}

function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.textContent = isLoading ? "Prijavljujem..." : "Prijavi se";
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors();
    setLoading(true);

    try {
        await login(form.elements.email.value.trim(), form.elements.password.value);
        // Posle prijave nazad tamo odakle je korisnik dosao (npr. profil), inace na pocetnu
        window.location.href = nextPage();
    } catch (error) {
        const fieldErrors = error.fieldErrors || {};
        const invalidFields = FIELDS.filter((name) => fieldErrors[name]);

        if (error.status === 400 && invalidFields.length > 0) {
            invalidFields.forEach((name) => setFieldError(name, fieldErrors[name]));
            form.elements[invalidFields[0]].focus();
        } else {
            // 401 (pogresan email ili lozinka) ili server nije dostupan
            formAlert.textContent = error.message;
            formAlert.hidden = false;
        }
        setLoading(false);
    }
});

togglePasswordBtn.addEventListener("click", () => {
    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    togglePasswordBtn.textContent = isHidden ? "Sakrij" : "Prikaži";
    togglePasswordBtn.setAttribute("aria-pressed", String(isHidden));
});
