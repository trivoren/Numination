/* Numination Coder: usa exactamente el tema elegido por la persona en Numination. */
(function (window, document) {
  'use strict';

  const STORAGE_KEY = 'numination-theme';
  const THEMES = new Set(['oscuro', 'medianoche', 'gris', 'blanco', 'morado']);
  const ALIASES = {
    dark: 'oscuro', black: 'oscuro', oscuro: 'oscuro',
    light: 'blanco', white: 'blanco', blanco: 'blanco',
    midnight: 'medianoche', medianoche: 'medianoche',
    gray: 'gris', grey: 'gris', gris: 'gris',
    purple: 'morado', violet: 'morado', morado: 'morado'
  };

  function normalize(value) {
    const raw = String(value || '').trim().toLowerCase();
    const theme = ALIASES[raw] || raw;
    return THEMES.has(theme) ? theme : 'blanco';
  }

  function apply(value, source) {
    const theme = normalize(value);
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.themeId = theme;
    document.documentElement.dataset.themeMode = theme;
    try { window.localStorage.setItem(STORAGE_KEY, theme); } catch (_) {}
    try {
      const domain = window.location.hostname === 'numination.app' || window.location.hostname.endsWith('.numination.app')
        ? '; Domain=.numination.app' : '';
      const secure = window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = STORAGE_KEY + '=' + encodeURIComponent(theme) + '; Path=/; Max-Age=31536000; SameSite=Lax' + domain + secure;
    } catch (_) {}
    window.dispatchEvent(new CustomEvent('numination:theme-changed', {
      detail: { theme, source: source || 'coder' }
    }));
    return theme;
  }

  function readSharedCookie(name) {
    const prefix = name + '=';
    const item = document.cookie.split(';').map(part => part.trim()).find(part => part.startsWith(prefix));
    if (!item) return '';
    try { return decodeURIComponent(item.slice(prefix.length)); } catch (_) { return item.slice(prefix.length); }
  }

  let initial = 'blanco';
  try {
    initial = normalize(window.localStorage.getItem(STORAGE_KEY) || readSharedCookie(STORAGE_KEY) || 'blanco');
  } catch (_) {
    initial = normalize(readSharedCookie(STORAGE_KEY) || 'blanco');
  }
  document.documentElement.dataset.theme = initial;
  document.documentElement.dataset.themeId = initial;
  document.documentElement.dataset.themeMode = initial;

  let syncInFlight = false;
  async function syncProfileTheme() {
    if (syncInFlight || !window.NuminationAuth) return;
    syncInFlight = true;
    try {
      const session = await window.NuminationAuth.getSession();
      if (!session || !session.access_token) return;
      const response = await window.fetch('/api/profile/settings', {
        method: 'GET',
        cache: 'no-store',
        credentials: 'same-origin',
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) return;
      const settings = await response.json();
      if (settings && typeof settings.theme === 'string') {
        apply(settings.theme, 'profile');
      }
    } catch (error) {
      // Mantiene el último tema local si no hay sesión o no responde el backend.
      console.warn('[Coder theme] Se conserva el tema local:', error?.message || error);
    } finally {
      syncInFlight = false;
    }
  }

  window.addEventListener('storage', event => {
    if (event.key === STORAGE_KEY && event.newValue) apply(event.newValue, 'storage');
  });
  window.addEventListener('focus', syncProfileTheme);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncProfileTheme();
  });

  window.NuminationCoderTheme = { apply, normalize, syncProfileTheme };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncProfileTheme, { once: true });
  } else {
    syncProfileTheme();
  }
})(window, document);
