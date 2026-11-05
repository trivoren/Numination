/*
 * NUMINATION · Limpieza de módulos educativos retirados.
 * Conserva deliberadamente /best-ia-para-estudiar.
 */
(() => {
  'use strict';

  const REMOVED_LABEL = /^(lesson|grades|classroom)(?:\b|(?=[A-Z]))/i;
  const REMOVED_ROUTE = /\/(?:lesson|grades|classroom)(?:\/|$|[?#])/i;
  const KEEP_ROUTE = /\/best-ia-para-estudiar(?:\/|$|[?#])/i;

  function cleanLegacyEducationMenu() {
    const sidebar = document.querySelector('#sidebar, .sidebar');
    if (!sidebar) return;

    sidebar.querySelectorAll('a, button, [role="link"]').forEach((item) => {
      const href = item.getAttribute('href') || item.dataset?.href || '';
      const label = (item.textContent || '').replace(/\s+/g, ' ').trim();

      // La página editorial de estudio debe permanecer intacta.
      if (KEEP_ROUTE.test(href)) return;

      if (REMOVED_ROUTE.test(href) || REMOVED_LABEL.test(label)) {
        const row = item.closest(
          'li, .education-item, .education-link, .menu-item, .nav-item, [data-education-item]'
        ) || item;
        row.remove();
      }
    });

    // Quita el título huérfano EDUCACIÓN, incluso si es un nodo de texto directo.
    sidebar.querySelectorAll('*').forEach((element) => {
      if (element.children.length === 0 && /^educación$/i.test((element.textContent || '').trim())) {
        element.remove();
      }
    });
    const walker = document.createTreeWalker(sidebar, NodeFilter.SHOW_TEXT);
    const headingNodes = [];
    while (walker.nextNode()) {
      if (/^educación$/i.test((walker.currentNode.nodeValue || '').trim())) {
        headingNodes.push(walker.currentNode);
      }
    }
    headingNodes.forEach((node) => node.remove());

    // Quita envoltorios vacíos que dejó el menú retirado, sin tocar el resto de la barra.
    sidebar.querySelectorAll('[data-education-menu], .education-menu, .education-section').forEach((section) => {
      const hasBestIa = section.querySelector('a[href*="best-ia-para-estudiar"]');
      const hasRemovedItems = section.querySelector('a[href*="lesson"], a[href*="grades"], a[href*="classroom"]');
      if (!hasBestIa && !hasRemovedItems && !section.textContent.trim()) section.remove();
    });
  }

  function start() {
    cleanLegacyEducationMenu();
    const sidebar = document.querySelector('#sidebar, .sidebar');
    if (!sidebar || !('MutationObserver' in window)) return;

    const observer = new MutationObserver(() => cleanLegacyEducationMenu());
    observer.observe(sidebar, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
