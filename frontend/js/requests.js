// Stranica "Zahtevi za ture": gost salje zahtev domacinu, domacin ga prihvata ili odbija.
// Backend: /api/tour-requests (POST, /sent, /received, /{id}/accept|reject|cancel) i /api/users/search

// Ista imena polja kao u CreateTourRequestRequest na backendu
const FIELDS = ["hostId", "cityId", "tourDate", "guestsCount", "message"];

const STATUS_LABELS = {
    PENDING: "Čeka odgovor",
    ACCEPTED: "Prihvaćen",
    REJECTED: "Odbijen",
    CANCELLED: "Otkazan",
    COMPLETED: "Završena"
};

const statusEl = document.getElementById("page-status");
const contentEl = document.getElementById("page-content");
const form = document.getElementById("request-form");
const submitBtn = document.getElementById("submit-btn");
const formAlert = document.getElementById("form-alert");
const formSuccess = document.getElementById("form-success");
const listAlert = document.getElementById("list-alert");

let token = null;
let sentRequests = [];
let receivedRequests = [];

function goToLogin() {
    window.location.href = "login.html?next=requests.html";
}

// 401 znaci da je token istekao: nazad na prijavu. Vraca true ako je preusmereno.
function handleAuthError(error) {
    if (error.status === 401) {
        clearToken();
        goToLogin();
        return true;
    }
    return false;
}

function formatDateSr(isoDate) {
    // "2026-12-24" je datum bez vremena; T00:00 da ga browser ne pomeri zbog vremenske zone
    return new Intl.DateTimeFormat("sr-Latn-RS", { weekday: "short", day: "numeric", month: "long", year: "numeric" })
        .format(new Date(isoDate + "T00:00:00"));
}

function guestsWordSr(n) {
    const lastDigit = n % 10;
    const lastTwo = n % 100;
    if (lastDigit === 1 && lastTwo !== 11) return "gost";
    if (lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14)) return "gosta";
    return "gostiju";
}

function todayIso() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
}

// ---------- Greske u formi ----------

function setFieldError(name, message) {
    document.getElementById(name + "-error").textContent = message || "";
    const field = document.getElementById(name + "-error").closest(".field");
    field.classList.toggle("has-error", Boolean(message));
    const input = name === "hostId" ? document.getElementById("host-search") : form.elements[name];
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
    formSuccess.hidden = true;
});

// ---------- Izbor domacina (pretraga) ----------

const hostSearch = document.getElementById("host-search");
const hostResults = document.getElementById("host-results");
const hostPicker = document.getElementById("host-picker");
const hostSelected = document.getElementById("host-selected");
const hostIdInput = document.getElementById("hostId");

let searchTimer = null;
let searchSeq = 0; // da stariji odgovor ne pregazi noviji

function showResults(items) {
    hostResults.replaceChildren(...items);
    hostResults.hidden = items.length === 0;
}

function resultMessage(text) {
    const li = document.createElement("li");
    li.className = "host-results-empty";
    li.textContent = text;
    return li;
}

function selectHost(user) {
    hostIdInput.value = user.id;
    document.getElementById("host-selected-avatar").textContent = user.firstName.charAt(0).toUpperCase();
    document.getElementById("host-selected-name").textContent = user.firstName + " " + user.lastName;
    hostPicker.hidden = true;
    hostSelected.hidden = false;
    showResults([]);
    setFieldError("hostId", null);
    formSuccess.hidden = true;
}

function clearHost() {
    hostIdInput.value = "";
    hostSelected.hidden = true;
    hostPicker.hidden = false;
    hostSearch.value = "";
    showResults([]);
}

async function runSearch(query) {
    const seq = ++searchSeq;
    try {
        const users = await apiGet("/users/search?q=" + encodeURIComponent(query), token);
        if (seq !== searchSeq) return;

        if (users.length === 0) {
            showResults([resultMessage("Nema korisnika za „" + query + "“.")]);
            return;
        }

        showResults(users.map((user) => {
            const li = document.createElement("li");
            const button = document.createElement("button");
            button.type = "button";
            button.className = "host-result";

            const avatar = document.createElement("span");
            avatar.className = "host-avatar";
            avatar.setAttribute("aria-hidden", "true");
            avatar.textContent = user.firstName.charAt(0).toUpperCase();

            const name = document.createElement("span");
            name.textContent = user.firstName + " " + user.lastName;

            button.append(avatar, name);
            button.addEventListener("click", () => selectHost(user));
            li.append(button);
            return li;
        }));
    } catch (error) {
        if (seq !== searchSeq || handleAuthError(error)) return;
        showResults([resultMessage(error.message)]);
    }
}

hostSearch.addEventListener("input", () => {
    setFieldError("hostId", null);
    clearTimeout(searchTimer);
    const query = hostSearch.value.trim();
    if (query.length < 2) {
        searchSeq++;
        showResults([]);
        return;
    }
    searchTimer = setTimeout(() => runSearch(query), 300);
});

hostSearch.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        showResults([]);
    }
});

document.getElementById("host-change").addEventListener("click", () => {
    clearHost();
    hostSearch.focus();
});

// Klik van pretrage zatvara listu rezultata
document.addEventListener("click", (event) => {
    if (!event.target.closest("#host-picker")) {
        showResults([]);
    }
});

// ---------- Slanje zahteva ----------

function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.textContent = isLoading ? "Šaljem..." : "Pošalji zahtev";
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors();
    formSuccess.hidden = true;

    const guestsValue = form.elements.guestsCount.value;
    const body = {
        hostId: hostIdInput.value || null,
        cityId: form.elements.cityId.value || null,
        tourDate: form.elements.tourDate.value || null,
        guestsCount: guestsValue === "" ? null : Number(guestsValue),
        message: form.elements.message.value.trim() || null
    };

    setLoading(true);
    try {
        const created = await apiPost("/tour-requests", body, token);
        sentRequests.unshift(created);
        renderLists();
        showTab("sent");

        formSuccess.textContent = "Zahtev je poslat domaćinu " + created.host.firstName + " " +
            created.host.lastName + ". Javićemo ti ovde kad odgovori.";
        formSuccess.hidden = false;

        clearHost();
        form.elements.message.value = "";
    } catch (error) {
        if (handleAuthError(error)) return;

        const fieldErrors = error.fieldErrors || {};
        const invalidFields = FIELDS.filter((name) => fieldErrors[name]);

        if (error.status === 400 && invalidFields.length > 0) {
            invalidFields.forEach((name) => setFieldError(name, fieldErrors[name]));
            const first = invalidFields[0] === "hostId" ? hostSearch : form.elements[invalidFields[0]];
            if (!first.closest("[hidden]")) first.focus();
        } else {
            formAlert.textContent = error.message;
            formAlert.hidden = false;
        }
    } finally {
        setLoading(false);
    }
});

// ---------- Liste zahteva ----------

function personName(person) {
    return person.firstName + " " + person.lastName;
}

function metaItem(text) {
    const span = document.createElement("span");
    span.textContent = text;
    return span;
}

function actionButton(label, className, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "request-action " + className;
    button.textContent = label;
    button.addEventListener("click", () => onClick(button));
    return button;
}

// asReceived: true ako sam ja domacin (vidim gosta), false ako sam gost (vidim domacina)
function renderRequestCard(request, asReceived) {
    const other = asReceived ? request.guest : request.host;

    const card = document.createElement("article");
    card.className = "request-card";

    const head = document.createElement("div");
    head.className = "request-card-head";

    const who = document.createElement("div");
    const role = document.createElement("span");
    role.className = "request-role";
    role.textContent = asReceived ? "Gost" : "Domaćin";
    const name = document.createElement("h3");
    name.className = "request-name";
    name.textContent = personName(other);
    who.append(role, name);

    const status = document.createElement("span");
    status.className = "request-status status-" + request.status.toLowerCase();
    status.textContent = STATUS_LABELS[request.status] || request.status;

    head.append(who, status);

    const meta = document.createElement("p");
    meta.className = "request-meta";
    meta.append(
        metaItem(request.cityName),
        metaItem(formatDateSr(request.tourDate)),
        metaItem(request.guestsCount + " " + guestsWordSr(request.guestsCount))
    );

    card.append(head, meta);

    if (request.message) {
        const message = document.createElement("p");
        message.className = "request-message";
        message.textContent = request.message;
        card.append(message);
    }

    card.append(renderPoints(request, asReceived));

    // Kontakt druge strane stize sa backenda tek kad je zahtev prihvacen (i posle zavrsene ture)
    if ((request.status === "ACCEPTED" || request.status === "COMPLETED") && (other.email || other.phoneNumber)) {
        const contact = document.createElement("dl");
        contact.className = "request-contact";
        [["Email", other.email], ["Telefon", other.phoneNumber]].forEach(([label, value]) => {
            if (!value) return;
            const row = document.createElement("div");
            const dt = document.createElement("dt");
            dt.textContent = label;
            const dd = document.createElement("dd");
            dd.textContent = value;
            row.append(dt, dd);
            contact.append(row);
        });
        card.append(contact);
    }

    const actions = document.createElement("div");
    actions.className = "request-actions";

    if (asReceived && request.status === "PENDING") {
        actions.append(
            actionButton("Prihvati", "is-primary", (btn) => respond(request, "accept", btn)),
            actionButton("Odbij", "is-secondary", (btn) => respond(request, "reject", btn))
        );
    }
    // Gost potvrdjuje zavrsenu turu tek kad dodje njen datum; tada se prenose bodovi
    if (!asReceived && request.status === "ACCEPTED" && request.tourDate <= todayIso()) {
        actions.append(actionButton("Tura je završena", "is-primary", (btn) => {
            const hostName = personName(request.host);
            if (window.confirm("Potvrđuješ da je tura sa domaćinom " + hostName + " održana i da je bila dobra?\n\n" +
                    "Skinućemo ti " + bodovaSr(request.pointsPerTour) + ", a " + hostName + " dobija bodove za turu.")) {
                respond(request, "complete", btn);
            }
        }));
    }
    if (!asReceived && (request.status === "PENDING" || request.status === "ACCEPTED")) {
        actions.append(actionButton("Otkaži zahtev", "is-secondary", (btn) => {
            if (window.confirm("Da li sigurno želiš da otkažeš ovaj zahtev?")) {
                respond(request, "cancel", btn);
            }
        }));
    }
    if (actions.childElementCount > 0) {
        card.append(actions);
    }

    return card;
}

// Red sa bodovima: cena ture dok se ne zavrsi, a posle koliko je ko platio ili dobio
function renderPoints(request, asReceived) {
    const p = document.createElement("p");
    p.className = "request-points";

    if (request.status === "COMPLETED") {
        p.classList.add(asReceived ? "is-earned" : "is-paid");
        p.textContent = asReceived
            ? "Tura je završena: dobio si " + bodovaSr(request.hostPoints) + "."
            : "Tura je završena: platio si " + bodovaSr(request.guestPoints) + ".";
    } else if (request.status === "PENDING" || request.status === "ACCEPTED") {
        const price = "Cena ture: " + bodovaSr(request.pointsPerTour) + ".";
        if (asReceived) {
            p.textContent = price + " Bodove dobijaš kad gost potvrdi da je tura završena.";
        } else if (request.status === "ACCEPTED" && request.tourDate > todayIso()) {
            p.textContent = price + " Kad tura prođe, ovde potvrdi da je završena; tada se bodovi prenose.";
        } else {
            p.textContent = price + " Skidaju se tek kad potvrdiš da je tura završena.";
        }
    } else {
        p.textContent = "Bodovi nisu preneti.";
    }
    return p;
}

function renderList(listId, emptyId, requests, asReceived) {
    document.getElementById(listId).replaceChildren(...requests.map((r) => renderRequestCard(r, asReceived)));
    document.getElementById(emptyId).hidden = requests.length > 0;
}

function renderLists() {
    renderList("received-list", "received-empty", receivedRequests, true);
    renderList("sent-list", "sent-empty", sentRequests, false);

    // Na tabu "Primljeni" broj zahteva koji cekaju moj odgovor
    const pending = receivedRequests.filter((r) => r.status === "PENDING").length;
    document.getElementById("count-received").textContent = pending > 0 ? pending : "";
    document.getElementById("count-sent").textContent = sentRequests.length > 0 ? sentRequests.length : "";
}

function replaceRequest(updated) {
    const swap = (list) => list.map((r) => (r.id === updated.id ? updated : r));
    receivedRequests = swap(receivedRequests);
    sentRequests = swap(sentRequests);
}

async function respond(request, action, button) {
    listAlert.hidden = true;
    button.closest(".request-actions").querySelectorAll("button").forEach((b) => { b.disabled = true; });
    try {
        const updated = await apiPost("/tour-requests/" + request.id + "/" + action, undefined, token);
        replaceRequest(updated);
        renderLists();
        // Posle zavrsene ture bodovi su se promenili
        if (action === "complete") {
            await refreshUser();
        }
    } catch (error) {
        if (handleAuthError(error)) return;
        listAlert.textContent = error.message;
        listAlert.hidden = false;
        // Npr. gost je u medjuvremenu otkazao: osvezi liste da se vidi pravo stanje
        await loadRequests();
    }
}

// ---------- Tabovi ----------

const tabs = {
    received: { tab: document.getElementById("tab-received"), panel: document.getElementById("panel-received") },
    sent: { tab: document.getElementById("tab-sent"), panel: document.getElementById("panel-sent") }
};

function showTab(name) {
    Object.entries(tabs).forEach(([key, { tab, panel }]) => {
        const active = key === name;
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
        panel.hidden = !active;
    });
}

Object.entries(tabs).forEach(([key, { tab }]) => {
    tab.addEventListener("click", () => showTab(key));
    tab.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            const next = key === "received" ? "sent" : "received";
            showTab(next);
            tabs[next].tab.focus();
        }
    });
});

// ---------- Ucitavanje ----------

async function loadRequests() {
    const [received, sent] = await Promise.all([
        apiGet("/tour-requests/received", token),
        apiGet("/tour-requests/sent", token)
    ]);
    receivedRequests = received;
    sentRequests = sent;
    renderLists();
}

let currentUser = null;
let cityList = [];

// Bodovi u zaglavlju i podsetnik o ceni u formi
function showUser(user) {
    currentUser = user;
    document.getElementById("points-text").textContent = bodovaSr(user.points);
    updateCityHint();
}

async function refreshUser() {
    try {
        showUser(await apiGet("/users/me", token));
    } catch (error) {
        // Bodovi u zaglavlju ce se osveziti pri sledecem ucitavanju stranice
    }
}

function fillCities(cities) {
    cityList = cities;
    const select = form.elements.cityId;
    cities.forEach((city) => {
        const option = document.createElement("option");
        option.value = city.id;
        option.textContent = city.name + " · " + bodovaSr(city.pointsPerTour);
        select.append(option);
    });
}

// Ispod izbora grada: koliko tura kosta i da li gost ima dovoljno bodova
function updateCityHint() {
    const hint = document.getElementById("cityId-hint");
    const city = cityList.find((c) => c.id === form.elements.cityId.value);
    hint.classList.remove("is-warning");
    if (!city || !currentUser) {
        hint.textContent = "Bodovi se skidaju tek kad potvrdiš da je tura završena.";
        return;
    }
    const price = city.pointsPerTour;
    if (currentUser.points < price) {
        hint.textContent = "Tura u gradu " + city.name + " košta " + bodovaSr(price) + ", a ti imaš " +
            bodovaSr(currentUser.points) + ". Bodove skupljaš kad ti ugostiš nekoga.";
        hint.classList.add("is-warning");
    } else {
        hint.textContent = "Tura u gradu " + city.name + " košta " + bodovaSr(price) + ". Ti imaš " +
            bodovaSr(currentUser.points) + "; skidaju se tek kad potvrdiš da je tura završena.";
    }
}

form.elements.cityId.addEventListener("change", updateCityHint);

async function init() {
    token = getToken();
    if (!token) {
        goToLogin();
        return;
    }

    form.elements.tourDate.min = todayIso();

    try {
        // Gradovi su javni, pa se za njih ne salje token
        const [user, cities] = await Promise.all([
            apiGet("/users/me", token),
            apiGet("/cities"),
            loadRequests()
        ]);

        fillUserMenu(user, "Moj profil");
        document.getElementById("user-actions").hidden = false;

        fillCities(cities);
        showUser(user);
        statusEl.hidden = true;
        contentEl.hidden = false;

        // Ako niko nije poslao zahtev meni, a ja jesam nekome, odmah pokazi poslate
        if (receivedRequests.length === 0 && sentRequests.length > 0) {
            showTab("sent");
        }
    } catch (error) {
        if (error.status === 401 || error.status === 404) {
            clearToken();
            goToLogin();
            return;
        }
        statusEl.classList.add("is-error");
        statusEl.textContent = error.message;
    }
}

initUserMenu(() => {
    window.location.href = "index.html";
});

init();
