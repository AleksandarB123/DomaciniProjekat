// Ista imena polja kao u RegisterRequest na backendu
const FIELDS = ["firstName", "lastName", "email", "phoneNumber", "password", "hostCityId"];

const form = document.getElementById("register-form");
const submitBtn = document.getElementById("submit-btn");
const formAlert = document.getElementById("form-alert");
const registerView = document.getElementById("register-view");
const successView = document.getElementById("success-view");
const passwordInput = document.getElementById("password");
const togglePasswordBtn = document.getElementById("toggle-password");

// ---------- Prikaz gresaka ----------

function setFieldError(name, message) {
    const input = form.elements[name];
    const errorEl = document.getElementById(name + "-error");

    errorEl.textContent = message || "";
    input.closest(".field").classList.toggle("has-error", Boolean(message));

    if (message) {
        input.setAttribute("aria-invalid", "true");
    } else {
        input.removeAttribute("aria-invalid");
    }
}

function showAlert(message) {
    formAlert.textContent = message;
    formAlert.hidden = false;
}

function clearErrors() {
    FIELDS.forEach((name) => setFieldError(name, null));
    formAlert.hidden = true;
    formAlert.textContent = "";
}

// Cim korisnik krene da ispravlja polje, skloni gresku sa njega
form.addEventListener("input", (event) => {
    if (FIELDS.includes(event.target.name)) {
        setFieldError(event.target.name, null);
    }
});

// ---------- Slanje forme ----------

function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.textContent = isLoading ? "Šaljem..." : "Napravi profil";
}

function readForm() {
    const data = {};
    FIELDS.forEach((name) => {
        data[name] = form.elements[name].value.trim();
    });
    // Lozinku saljemo tacno kako je uneta, bez skidanja razmaka
    data.password = form.elements.password.value;
    // Bez izabranog grada korisnik nije vodic
    data.hostCityId = data.hostCityId || null;
    return data;
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors();
    setLoading(true);

    try {
        const data = readForm();
        const user = await apiPost("/auth/register", data);

        // Odmah ga i prijavi, da na pocetnoj vidi svoje bodove.
        // Ako prijava ne uspe, registracija je ipak prosla, pa samo prikazemo uspeh.
        try {
            await login(data.email, data.password);
        } catch (loginError) {
            // korisnik moze da se prijavi rucno na login.html
        }

        showSuccess(user);
    } catch (error) {
        handleError(error);
    } finally {
        setLoading(false);
    }
});

function handleError(error) {
    const fieldErrors = error.fieldErrors || {};
    const invalidFields = FIELDS.filter((name) => fieldErrors[name]);

    if (error.status === 400 && invalidFields.length > 0) {
        // Greske validacije (@NotBlank, @Email, @Size...) idu ispod svojih polja
        invalidFields.forEach((name) => setFieldError(name, fieldErrors[name]));
        form.elements[invalidFields[0]].focus();
    } else if (error.status === 409) {
        // Email je vec zauzet
        setFieldError("email", error.message);
        form.elements.email.focus();
    } else {
        showAlert(error.message);
    }
}

// ---------- Uspesna registracija ----------

function showSuccess(user) {
    // textContent (a ne innerHTML) da se uneti tekst nikad ne izvrsi kao HTML
    document.getElementById("success-name").textContent = user.firstName;
    document.getElementById("success-email").textContent = user.email;
    document.getElementById("success-phone").textContent = user.phoneNumber || "—";
    document.getElementById("success-points").textContent = user.points;
    document.getElementById("success-city").textContent = user.hostCityName || "— (možeš da izabereš na profilu)";

    registerView.hidden = true;
    successView.hidden = false;
    form.reset();
}

// ---------- Grad u kom je korisnik vodic ----------

// Gradovi su javni (bez tokena). register.html?city=<id> (sa kartice grada na mapi) ga odmah bira.
async function loadCities() {
    const select = form.elements.hostCityId;
    try {
        const cities = await apiGet("/cities");
        cities
            .slice()
            .sort((a, b) => a.name.localeCompare(b.name, "sr"))
            .forEach((city) => {
                const option = document.createElement("option");
                option.value = city.id;
                option.textContent = city.name;
                select.append(option);
            });
        const wanted = new URLSearchParams(window.location.search).get("city");
        if (wanted && cities.some((c) => c.id === wanted)) {
            select.value = wanted;
        }
    } catch (error) {
        // Bez gradova se i dalje moze registrovati; grad se bira kasnije na profilu
        select.closest(".field").hidden = true;
    }
}

loadCities();

// ---------- Prikazi / sakrij lozinku ----------

togglePasswordBtn.addEventListener("click", () => {
    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    togglePasswordBtn.textContent = isHidden ? "Sakrij" : "Prikaži";
    togglePasswordBtn.setAttribute("aria-pressed", String(isHidden));
});
