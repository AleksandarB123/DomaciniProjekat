// Meni ispod avatara u zaglavlju (Profil / Odjavi se).
// Isti je na pocetnoj i na stranici profila; ocekuje elemente
// #avatar-btn, #user-menu, #menu-name, #menu-email i #logout-btn.

function initUserMenu(onLogout) {
    const avatarBtn = document.getElementById("avatar-btn");
    const userMenu = document.getElementById("user-menu");

    function setMenuOpen(open) {
        userMenu.hidden = !open;
        avatarBtn.setAttribute("aria-expanded", String(open));
    }

    avatarBtn.addEventListener("click", () => setMenuOpen(userMenu.hidden));

    // Zatvori meni klikom van njega ili tasterom Escape
    document.addEventListener("click", (event) => {
        if (!userMenu.hidden && !event.target.closest(".avatar-menu")) {
            setMenuOpen(false);
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !userMenu.hidden) {
            setMenuOpen(false);
            avatarBtn.focus();
        }
    });

    document.getElementById("logout-btn").addEventListener("click", () => {
        logout();
        setMenuOpen(false);
        onLogout();
    });
}

// Upisuje korisnika u avatar (prvo slovo imena) i u zaglavlje menija
function fillUserMenu(user, avatarLabel) {
    const avatar = document.getElementById("avatar-btn");
    avatar.textContent = user.firstName.charAt(0).toUpperCase();
    avatar.setAttribute("aria-label", avatarLabel);

    document.getElementById("menu-name").textContent = user.firstName + " " + user.lastName;
    document.getElementById("menu-email").textContent = user.email;
}
