(function () {
  "use strict";
  if (window.__NM_SETTINGS_PROFILE__) return;
  window.__NM_SETTINGS_PROFILE__ = true;

  const $ = (id) => document.getElementById(id);
  const form = $("nm-settings-profile-form");
  if (!form) return;

  let loaded = false;

  function message(text, error) {
    const node = $("nm-profile-message");
    if (!node) return;
    node.textContent = text;
    node.dataset.state = error ? "error" : "success";
  }

  async function load() {
    loaded = false;
    message("Cargando perfil...");

    try {
      const response = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.user) {
        throw new Error(data.error || "No se pudo cargar tu perfil.");
      }

      const user = data.user;
      $("nm-profile-email").textContent = user.email || "Cuenta Numination";
      $("nm-profile-name").value = user.name || user.displayName || "";
      $("nm-profile-pronouns").value = user.pronouns || "";
      $("nm-profile-avatar").value = user.avatarUrl || user.picture || "";
      $("nm-profile-preview").src =
        user.avatarUrl || user.picture || "/assets/img/logo-n.png";

      const sidebarName = $("user-name");
      if (sidebarName && user.name) sidebarName.textContent = user.name;

      loaded = true;
      message("");
    } catch (error) {
      message(error.message || "Error cargando el perfil.", true);
    }
  }

  $("nm-profile-avatar").addEventListener("input", (event) => {
    const value = event.target.value.trim();
    if (/^https:\/\//i.test(value)) $("nm-profile-preview").src = value;
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!loaded) return;

    const button = $("nm-profile-save");
    button.disabled = true;
    message("Guardando cambios...");

    try {
      const body = {
        displayName: $("nm-profile-name").value.trim(),
        pronouns: $("nm-profile-pronouns").value.trim(),
      };

      const avatar = $("nm-profile-avatar").value.trim();
      if (avatar) body.avatarUrl = avatar;

      const response = await fetch("/api/auth/me", {
        method: "PATCH",
        credentials: "same-origin",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "No se pudo guardar el perfil.");
      }

      const name = data.user?.displayName || body.displayName;
      if ($("user-name")) $("user-name").textContent = name;
      message("Perfil actualizado correctamente.");
    } catch (error) {
      message(error.message || "Error guardando el perfil.", true);
    } finally {
      button.disabled = false;
    }
  });

  const originalOpenPage = window.openPage;
  if (typeof originalOpenPage === "function") {
    window.openPage = function (page, ...args) {
      const result = originalOpenPage.call(this, page, ...args);
      if (page === "settings-profile") void load();
      return result;
    };
  }

  document.addEventListener("click", (event) => {
    if (event.target.closest('[onclick*="settings-profile"]')) {
      setTimeout(() => void load(), 0);
    }
  });
})();
