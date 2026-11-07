/* Numination Coder — responsive panels for touch and narrow screens. */
(function () {
  'use strict';
  const breakpoint = window.matchMedia('(max-width: 900px)');
  const explorer = document.getElementById('explorer');
  const assistant = document.getElementById('assistant-column');
  const scrim = document.querySelector('[data-coder-mobile-close]');
  const buttons = Array.from(document.querySelectorAll('[data-coder-mobile]'));
  if (!explorer || !assistant || !scrim || !buttons.length) return;

  function closePanels() {
    explorer.classList.remove('is-mobile-open');
    assistant.classList.remove('is-mobile-open');
    document.body.classList.remove('coder-mobile-drawer-open');
    scrim.hidden = true;
    buttons.forEach((button) => {
      button.setAttribute('aria-expanded', 'false');
      button.removeAttribute('aria-current');
    });
  }

  function openPanel(name) {
    if (!breakpoint.matches) return;
    const target = name === 'explorer' ? explorer : assistant;
    const alreadyOpen = target.classList.contains('is-mobile-open');
    closePanels();
    if (alreadyOpen) return;
    target.classList.add('is-mobile-open');
    document.body.classList.add('coder-mobile-drawer-open');
    scrim.hidden = false;
    const active = buttons.find((button) => button.dataset.coderMobile === name);
    if (active) {
      active.setAttribute('aria-expanded', 'true');
      active.setAttribute('aria-current', 'true');
    }
    if (name === 'chat') document.getElementById('chat-input')?.focus({ preventScroll: true });
  }

  buttons.forEach((button) => button.addEventListener('click', () => openPanel(button.dataset.coderMobile)));
  scrim.addEventListener('click', closePanels);
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closePanels(); });
  breakpoint.addEventListener('change', (event) => { if (!event.matches) closePanels(); });
  window.addEventListener('orientationchange', closePanels, { passive: true });
  closePanels();
})();
