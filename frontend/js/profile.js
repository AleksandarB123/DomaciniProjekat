// Stranica "Moj profil": svi podaci prijavljenog korisnika (GET /api/users/me/profile)

const LEVEL_NAMES = {
    BUREK: "Burek",
    PLJESKAVICA: "Pljeskavica",
    SARMA: "Sarma",
    PRASE_NA_RAZNJU: "Prase na ražnju"
};

const statusEl = document.getElementById("profile-status");
const contentEl = document.getElementById("profile-content");

function setText(id, text) {
    document.getElementById(id).textContent = text;
}

function goToLogin() {
    // Posle prijave vrati korisnika nazad na profil
    window.location.href = "login.html?next=profile.html";
}

function formatDateSr(isoDateTime) {
    return new Intl.DateTimeFormat("sr-Latn-RS", { day: "numeric", month: "long", year: "numeric" })
        .format(new Date(isoDateTime));
}

// ---------- Zaglavlje profila i licni podaci ----------

function renderUser(user, profile) {
    const fullName = user.firstName + " " + user.lastName;
    document.title = "Domaćin · " + fullName;

    // Zaglavlje stranice: bodovi i avatar sa menijem
    setText("points-text", bodovaSr(user.points));
    fillUserMenu(user, "Moj profil");
    document.getElementById("user-actions").hidden = false;

    setText("profile-avatar", user.firstName.charAt(0).toUpperCase());
    setText("profile-name", fullName);
    setText("profile-email", user.email);

    setText("stat-points", user.points);
    setText("stat-points-label", pointsWordSr(user.points));
    setText("stat-level", LEVEL_NAMES[profile.level.code]);
    setText("stat-level-label", "nivo · " + formatMultiplierSr(profile.level.pointsMultiplier));
    setText("stat-achievements", profile.achievementCount);
    setText("stat-achievements-label", achievementsWordSr(profile.achievementCount));

    setText("detail-first-name", user.firstName);
    setText("detail-last-name", user.lastName);
    setText("detail-email", user.email);
    setText("detail-phone", user.phoneNumber || "—");
    setText("detail-host", user.isHost ? "Da" : "Ne");
    setText("detail-points", bodovaSr(user.points));
}

// ---------- Nivo i napredak ----------

function renderLevel(profile) {
    const { level, nextLevel, levels, achievementCount } = profile;

    setText("level-name", LEVEL_NAMES[level.code]);
    setText("level-multiplier", "Množilac bodova " + formatMultiplierSr(level.pointsMultiplier));

    // Kao u dizajnu: traka pokazuje koliko dostignuca imas od broja potrebnog za sledeci nivo
    const progress = document.getElementById("level-progress");
    if (nextLevel) {
        const percent = Math.min(100, Math.round((achievementCount / nextLevel.requiredAchievements) * 100));
        progress.style.width = percent + "%";
        setText("level-progress-text",
            achievementCount + " / " + nextLevel.requiredAchievements + " dostignuća do nivoa " +
            LEVEL_NAMES[nextLevel.code] + " (" + formatMultiplierSr(nextLevel.pointsMultiplier) + ")");
    } else {
        progress.style.width = "100%";
        setText("level-progress-text", "Najviši nivo je tvoj!");
    }

    // Svi nivoi: predjeni, trenutni (zlatni) i sledeci (isprekidani)
    const steps = document.getElementById("level-steps");
    steps.replaceChildren();
    const currentIndex = levels.findIndex((l) => l.code === level.code);

    levels.forEach((l, index) => {
        const li = document.createElement("li");
        li.className = "level-step" +
            (index === currentIndex ? " is-current" : index < currentIndex ? " is-done" : "");
        if (index === currentIndex) {
            li.setAttribute("aria-current", "step");
        }

        const name = document.createElement("span");
        name.textContent = LEVEL_NAMES[l.code];
        const multiplier = document.createElement("span");
        multiplier.textContent = formatMultiplierSr(l.pointsMultiplier);

        li.append(name, multiplier);
        steps.append(li);
    });
}

// ---------- Dostignuca ----------

function renderAchievements(achievements) {
    const list = document.getElementById("achievements-list");
    list.replaceChildren();
    document.getElementById("achievements-empty").hidden = achievements.length > 0;

    achievements.forEach((a) => {
        const card = document.createElement("article");
        card.className = "achievement-card";

        const icon = document.createElement("span");
        icon.className = "achievement-icon";
        icon.setAttribute("aria-hidden", "true");
        if (a.iconUrl) {
            const img = document.createElement("img");
            img.src = a.iconUrl;
            img.alt = "";
            icon.append(img);
        } else {
            icon.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ffffff" ' +
                'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"></circle>' +
                '<path d="M8.5 14L7 22l5-3 5 3-1.5-8"></path></svg>';
        }

        const body = document.createElement("div");
        body.className = "achievement-body";

        const name = document.createElement("h3");
        name.className = "achievement-name";
        name.textContent = a.name;

        const description = document.createElement("p");
        description.className = "achievement-description";
        description.textContent = a.description || "";

        const earned = document.createElement("span");
        earned.className = "achievement-earned";
        earned.textContent = "Osvojeno " + formatDateSr(a.earnedAt);

        body.append(name, description, earned);
        card.append(icon, body);
        list.append(card);
    });
}

// ---------- Ucitavanje ----------

async function loadProfile() {
    const token = getToken();
    if (!token) {
        goToLogin();
        return;
    }

    try {
        const profile = await apiGet("/users/me/profile", token);
        renderUser(profile.user, profile);
        renderLevel(profile);
        renderAchievements(profile.achievements);
        statusEl.hidden = true;
        contentEl.hidden = false;
    } catch (error) {
        // Token je istekao ili korisnik vise ne postoji: prijavi se ponovo
        if (error.status === 401 || error.status === 404) {
            clearToken();
            goToLogin();
            return;
        }
        statusEl.classList.add("is-error");
        statusEl.textContent = error.message;
    }
}

// Posle odjave nema sta da se vidi na profilu, pa nazad na pocetnu
initUserMenu(() => {
    window.location.href = "index.html";
});

loadProfile();
