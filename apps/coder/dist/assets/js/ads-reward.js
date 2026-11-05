/* Numination rewarded ads — fail closed until a signed server-side callback is implemented. */
(function () {
  'use strict';
  const button = document.getElementById('btn-reward-ad');
  const buttonText = document.getElementById('btn-reward-ad-text');
  if (!button) return;

  button.disabled = true;
  if (buttonText) buttonText.textContent = 'Recompensas temporalmente desactivadas';
  button.setAttribute('aria-disabled', 'true');

  async function refreshRewardStatus() {
    try {
      const response = await fetch('/api/credits/reward-ad/status', {
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
      const data = await response.json().catch(() => ({}));
      // The endpoint intentionally returns enabled=false until signed SSV callbacks
      // are verified by the Edge Function. Never enable based on local configuration.
      const enabled = response.ok && data.enabled === true && data.serverVerified === true;
      button.disabled = !enabled;
      button.setAttribute('aria-disabled', String(!enabled));
      if (buttonText) buttonText.textContent = enabled
        ? 'Ver anuncio recompensado'
        : 'Recompensas temporalmente desactivadas';
      if (!response.ok && response.status !== 401) {
        console.warn('[Numination Ads] No se pudo consultar el estado de anuncios.');
      }
    } catch (error) {
      button.disabled = true;
      button.setAttribute('aria-disabled', 'true');
      if (buttonText) buttonText.textContent = 'Recompensas no disponibles';
      console.warn('[Numination Ads] Estado no disponible:', error?.message || error);
    }
  }

  window.watchRewardAd = function () {
    if (button.disabled) {
      if (typeof window.showToast === 'function') {
        window.showToast('Las recompensas se reactivarán cuando el proveedor valide cada anuncio directamente en el servidor.', 'info');
      }
      return;
    }
    // Defensive: backend currently never reports a verified rewarded flow as enabled.
    refreshRewardStatus();
  };

  refreshRewardStatus();
})();
