// Stranica "Zahtevi za ture": gost salje zahtev domacinu, domacin ga prihvata ili odbija.
// Backend: /api/tour-requests (POST, /sent, /received, /{id}/accept|reject|cancel|complete)
// i /api/cities/{id}/hosts (vodici u izabranom gradu)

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
    // Vodic je grupa radio dugmadi, pa aria-invalid ide na listu
    const input = name === "hostId" ? guideList : form.elements[name];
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

// ---------- Izbor vodica: prvo grad, pa vodic iz tog grada ----------

const guideList = document.getElementById("guide-list");
const guideHint = document.getElementById("hostId-hint");

// cityId -> lista vodica; svaki grad se ucitava samo jednom
const guidesCache = new Map();
let guidesSeq = 0; // da stariji odgovor ne pregazi noviji kad se grad brzo menja

function selectedHostId() {
    const checked = guideList.querySelector("input[name='hostId']:checked");
    return checked ? checked.value : null;
}

function guideMessage(text) {
    const p = document.createElement("p");
    p.className = "guide-empty";
    p.textContent = text;
    guideList.replaceChildren(p);
}

function ratingText(guide) {
    if (guide.reviewCount === 0) {
        return "Još nema utisaka";
    }
    return "★ " + formatDecimalSr(guide.averageRating) + " · " + guide.reviewCount + " " + reviewsWordSr(guide.reviewCount);
}

function renderGuides(city, guides, preselectId) {
    // Sebi se ne salje zahtev, pa sebe ne nudimo kao vodica
    const others = guides.filter((g) => !currentUser || g.id !== currentUser.id);

    if (others.length === 0) {
        guideMessage(guides.length > 0
            ? "Ti si za sada jedini vodič u gradu " + city.name + ". Izaberi neki drugi grad."
            : "U gradu " + city.name + " još nema vodiča. Izaberi neki drugi grad.");
        guideHint.textContent = "";
        return;
    }

    guideList.replaceChildren(...others.map((guide) => {
        const option = document.createElement("label");
        option.className = "guide-option";

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "hostId";
        radio.value = guide.id;
        radio.checked = guide.id === preselectId;

        const avatar = document.createElement("span");
        avatar.className = "host-avatar";
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = guide.firstName.charAt(0).toUpperCase();

        const info = document.createElement("span");
        info.className = "guide-info";
        const name = document.createElement("span");
        name.className = "guide-name";
        name.textContent = guide.firstName + " " + guide.lastName;
        const rating = document.createElement("span");
        rating.className = "guide-rating";
        rating.textContent = ratingText(guide);
        info.append(name, rating);

        option.append(radio, avatar, info);
        return option;
    }));
    guideHint.textContent = others.length === 1
        ? "U gradu " + city.name + " je jedan vodič."
        : "Vodiči u gradu " + city.name + ", najbolje ocenjeni prvi.";
}

async function loadGuides(preselectId) {
    const seq = ++guidesSeq;
    const city = cityList.find((c) => c.id === form.elements.cityId.value);
    setFieldError("hostId", null);

    if (!city) {
        guideList.replaceChildren();
        guideHint.textContent = "Prvo izaberi grad, pa ćeš videti njegove vodiče.";
        return;
    }

    if (!guidesCache.has(city.id)) {
        guideMessage("Učitavam vodiče...");
        guideHint.textContent = "";
        try {
            // Javni endpoint, bez tokena
            guidesCache.set(city.id, await apiGet("/cities/" + city.id + "/hosts"));
        } catch (error) {
            if (seq === guidesSeq) guideMessage(error.message);
            return;
        }
    }
    if (seq === guidesSeq) {
        renderGuides(city, guidesCache.get(city.id), preselectId);
    }
}

form.elements.cityId.addEventListener("change", () => {
    updateCityHint();
    loadGuides(null);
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
        hostId: selectedHostId(),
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

        guideList.querySelectorAll("input[name='hostId']").forEach((radio) => { radio.checked = false; });
        form.elements.message.value = "";
    } catch (error) {
        if (handleAuthError(error)) return;

        const fieldErrors = error.fieldErrors || {};
        const invalidFields = FIELDS.filter((name) => fieldErrors[name]);

        if (error.status === 400 && invalidFields.length > 0) {
            invalidFields.forEach((name) => setFieldError(name, fieldErrors[name]));
            const first = invalidFields[0] === "hostId"
                ? guideList.querySelector("input[name='hostId']")
                : form.elements[invalidFields[0]];
            if (first && !first.closest("[hidden]")) first.focus();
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

// requests.html?city=<id>&host=<id> (npr. sa kartice grada na mapi): grad i vodic su vec izabrani
function applyUrlSelection() {
    const params = new URLSearchParams(window.location.search);
    const cityId = params.get("city");
    if (!cityId || !cityList.some((c) => c.id === cityId)) return;
    form.elements.cityId.value = cityId;
    updateCityHint();
    loadGuides(params.get("host"));
}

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
        applyUrlSelection();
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
