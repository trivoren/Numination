"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const URL = "https://whxqciwphwgzcshejpty.supabase.co";
const KEY = "sb_publishable_mrKTw0QGiuikjTb6SY0Hgg_Nak0QLk7";
const db = createClient(URL, KEY, {
  auth: {
    storageKey: "sb-numination-auth",
    persistSession: true,
    autoRefreshToken: true,
  },
});

type ThemeId = "oscuro" | "medianoche" | "gris" | "blanco" | "morado";

type Settings = {
  theme: ThemeId;
  login_alerts_enabled: boolean;
  product_updates_enabled: boolean;
  newsletter_enabled: boolean;
};


function persistSharedTheme(theme: ThemeId) {
  try {
    const domain = location.hostname === "numination.app" || location.hostname.endsWith(".numination.app")
      ? "; Domain=.numination.app"
      : "";
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `numination-theme=${encodeURIComponent(theme)}; Path=/; Max-Age=31536000; SameSite=Lax${domain}${secure}`;
  } catch {}
}

function normalizeTheme(value: unknown): ThemeId {
  const raw = String(value ?? "").trim().toLowerCase();
  const aliases: Record<string, ThemeId> = {
    dark: "oscuro", light: "blanco", midnight: "medianoche",
    gray: "gris", grey: "gris", purple: "morado", violet: "morado",
    oscuro: "oscuro", medianoche: "medianoche", gris: "gris",
    blanco: "blanco", morado: "morado",
  };
  return aliases[raw] ?? "blanco";
}

const defaults: Settings = {
  theme: "blanco",
  login_alerts_enabled: true,
  product_updates_enabled: false,
  newsletter_enabled: false,
};

export default function ProfileClient() {
  const [token, setToken] = useState("");
  const [profile, setProfile] = useState<any>(null);
  const [settings, setSettings] = useState(defaults);
  const [name, setName] = useState("");
  const [pronouns, setPronouns] = useState("");
  const [avatar, setAvatar] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      const { data } = await db.auth.getSession();
      const session = data.session;

      if (!session) return;

      if (active) {
        setToken(session.access_token);
      }

      const response = await fetch("/api/auth/me", {
        credentials: "same-origin",
        headers: {
          apikey: KEY,
          Authorization: `Bearer ${session.access_token}`,
        },
        cache: "no-store",
      });

      const dataProfile = await response.json();

      if (!response.ok) {
        throw new Error(dataProfile.error || "No se pudo consultar el perfil.");
      }

      if (active) {
        const user = dataProfile.user;
        setProfile(user);
        setName(user.displayName || "");
        setPronouns(user.pronouns || "");
        setAvatar(user.avatarUrl || "");
      }

      const settingsResponse = await fetch("/api/profile/settings", {
        credentials: "same-origin",
        headers: {
          apikey: KEY,
          Authorization: `Bearer ${session.access_token}`,
        },
        cache: "no-store",
      });
      const settingsData = await settingsResponse.json();
      if (!settingsResponse.ok) {
        throw new Error(settingsData.error || "No se pudieron cargar las preferencias.");
      }
      if (active) {
        const selectedTheme = normalizeTheme(settingsData.theme);
        setSettings({
          ...defaults,
          ...settingsData,
          theme: selectedTheme,
        });
        // La preferencia del backend es la fuente común para la web y Coder.
        try { localStorage.setItem("numination-theme", selectedTheme); } catch {}
        persistSharedTheme(selectedTheme);
        document.documentElement.dataset.theme = selectedTheme;
        document.documentElement.dataset.themeId = selectedTheme;
        document.documentElement.dataset.themeMode = selectedTheme;
      }
    }

    void load().catch((e) => {
      if (active) setError(e instanceof Error ? e.message : "Error cargando perfil.");
    });

    return () => {
      active = false;
    };
  }, []);

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/auth/me", {
        method: "PATCH",
        credentials: "same-origin",
        headers: {
          apikey: KEY,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          displayName: name,
          pronouns,
          ...(avatar.trim() ? { avatarUrl: avatar.trim() } : {}),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "No se pudo actualizar el perfil.");
      }

      setProfile(data.user);
      setNotice("Perfil actualizado en el backend.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error guardando perfil.");
    } finally {
      setBusy(false);
    }
  }

  async function saveSettings(next: Settings) {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/profile/settings", {
        method: "PATCH",
        credentials: "same-origin",
        headers: {
          apikey: KEY,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(next),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudieron guardar las preferencias.");

      const normalizedSettings: Settings = {
        ...next,
        theme: normalizeTheme(next.theme),
      };
      setSettings(normalizedSettings);

      localStorage.setItem("numination-theme", normalizedSettings.theme);
      persistSharedTheme(normalizedSettings.theme);
      document.documentElement.dataset.theme = normalizedSettings.theme;
      document.documentElement.dataset.themeId = normalizedSettings.theme;
      document.documentElement.dataset.themeMode = normalizedSettings.theme;

      setNotice("Preferencias guardadas en el backend de Numination.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await db.auth.signOut();
    window.location.assign("/auth/login");
  }

  if (!profile && !error) {
    return <main className="profile-shell"><p>Cargando perfil...</p></main>;
  }

  return (
    <main className="profile-shell">
      <header className="profile-header">
        <a href="/" className="profile-brand">Numination</a>
        <a href="/chat">Volver al Chat</a>
      </header>

      <section className="profile-content">
        <p className="profile-eyebrow">CUENTA NUMINATION</p>
        <h1>Perfil y configuración</h1>

        {error && <p className="profile-error">{error}</p>}
        {notice && <p className="profile-success">{notice}</p>}

        <section className="profile-card">
          <h2>Información del perfil</h2>
          <p className="profile-muted">{profile?.email}</p>

          <form onSubmit={saveProfile} className="profile-form">
            <label>
              Nombre para mostrar
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                required
              />
            </label>

            <label>
              Pronombres (opcional)
              <input
                value={pronouns}
                onChange={(e) => setPronouns(e.target.value)}
                maxLength={30}
              />
            </label>

            <label>
              Avatar HTTPS (opcional)
              <input
                type="url"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="https://..."
              />
            </label>

            <button disabled={busy || !token}>Guardar perfil</button>
          </form>
        </section>

        <section className="profile-card" id="settings">
          <h2>Preferencias</h2>

          <label className="profile-setting profile-theme-setting">
            <span>
              <strong>Tema de Numination</strong>
              <small>Se aplica también a Coder.</small>
            </span>
            <select
              value={settings.theme}
              disabled={busy}
              onChange={(e) =>
                void saveSettings({ ...settings, theme: normalizeTheme(e.target.value) })
              }
            >
              <option value="oscuro">Oscuro</option>
              <option value="medianoche">Medianoche</option>
              <option value="gris">Gris</option>
              <option value="blanco">Blanco</option>
              <option value="morado">Morado</option>
            </select>
          </label>

          <label className="profile-setting">
            Alertas de inicio de sesión
            <input
              type="checkbox"
              checked={settings.login_alerts_enabled}
              disabled={busy}
              onChange={(e) =>
                void saveSettings({
                  ...settings,
                  login_alerts_enabled: e.target.checked,
                })
              }
            />
          </label>

          <label className="profile-setting">
            Actualizaciones del producto
            <input
              type="checkbox"
              checked={settings.product_updates_enabled}
              disabled={busy}
              onChange={(e) =>
                void saveSettings({
                  ...settings,
                  product_updates_enabled: e.target.checked,
                })
              }
            />
          </label>

          <label className="profile-setting">
            Newsletter
            <input
              type="checkbox"
              checked={settings.newsletter_enabled}
              disabled={busy}
              onChange={(e) =>
                void saveSettings({
                  ...settings,
                  newsletter_enabled: e.target.checked,
                })
              }
            />
          </label>
        </section>

        <button className="profile-logout" onClick={() => void logout()}>
          Cerrar sesión
        </button>
      </section>
    </main>
  );
}
