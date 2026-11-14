/* Numination Connectors UI — Supabase Edge Function-backed, read-only resource viewer. */
(function () {
  'use strict';

  const root = document.getElementById('connector-list');
  if (!root) return;

  const statusEl = document.getElementById('connector-status');
  const securityEl = document.getElementById('connector-security-status');
  const dataPanel = document.getElementById('connector-data-panel');
  const dataTitle = document.getElementById('connector-data-title');
  const dataOutput = document.getElementById('connector-data-output');
  const searchInput = document.getElementById('connector-search-input');
  const state = { loading: false, providers: [], loaded: false, query: '' };

  const descriptions = {
    google: 'Gmail, Drive y Calendar',
    microsoft: 'Outlook, OneDrive y Calendar',
    github: 'Repositorios y automatizaciones',
    notion: 'Páginas y espacios de Notion',
    figma: 'Equipos, archivos, versiones y comentarios',
    vercel: 'Proyectos, despliegues, dominios y logs',
    supabase: 'Proyectos, Functions, Auth y Storage',
    linear: 'Issues, proyectos y equipos',
  };

  const inputHints = {
    figma: { projects: ['teamId', 'ID de equipo'], files: ['fileKey', 'File key o folder ID'], versions: ['fileKey', 'File key'], comments: ['fileKey', 'File key'] },
    vercel: { deployments: ['projectId', 'Project ID (opcional)'], logs: ['deploymentId', 'Deployment ID'], environment: ['projectId', 'Project ID'], projects: ['teamId', 'Team ID (opcional)'], domains: ['teamId', 'Team ID (opcional)'] },
    supabase: { functions: ['projectRef', 'Project ref'], sql: ['projectRef', 'Project ref'], auth: ['projectRef', 'Project ref'], storage: ['projectRef', 'Project ref'] },
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = String(text);
    return node;
  }

  function button(label, action, className) {
    const node = el('button', className || 'connector-action', label);
    node.type = 'button';
    node.dataset.action = action;
    return node;
  }

  async function api(path, options) {
    const response = await fetch(path, {
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json', ...(options && options.headers || {}) },
      ...(options || {}),
    });
    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('json') ? await response.json().catch(() => ({})) : {};
    if (!response.ok) {
      const error = new Error(payload.error || payload.message || `La solicitud falló (${response.status}).`);
      error.status = response.status;
      throw error;
    }
    return payload;
  }

  function resourceSelect(provider) {
    const select = el('select', 'connector-resource-select');
    select.dataset.field = 'resource';
    select.setAttribute('aria-label', 'Recurso del conector');
    const services = Array.isArray(provider.services) ? provider.services : [];
    services.forEach((name) => select.add(new Option(name, name)));
    return select;
  }

  function optionalField(provider, resource) {
    const config = inputHints[provider.id] && inputHints[provider.id][resource];
    if (!config) return null;
    const input = el('input', 'connector-resource-input');
    input.type = 'text';
    input.dataset.field = config[0];
    input.placeholder = config[1];
    input.autocomplete = 'off';
    return input;
  }

  function renderProvider(provider) {
    const card = el('article', 'connector-card');
    card.dataset.provider = provider.id;

    const head = el('div', 'connector-head');
    const logo = el('div', 'connector-logo', provider.label.slice(0, 1));
    logo.setAttribute('aria-hidden', 'true');
    const info = el('div', 'connector-info');
    info.appendChild(el('div', 'connector-name', provider.label));
    info.appendChild(el('div', 'connector-desc', descriptions[provider.id] || 'Conecta este servicio a tu workspace'));
    const status = el('div', 'connector-desc', provider.connected ? `Conectado${provider.accountEmail ? ' · ' + provider.accountEmail : ''}` : (provider.configured ? 'Disponible para conectar' : 'Falta configuración OAuth en el servidor'));
    status.dataset.role = 'connection-status';
    status.style.marginTop = '6px';
    status.style.color = provider.connected ? 'var(--success)' : 'var(--text-sub)';
    info.appendChild(status);
    head.append(logo, info);
    card.appendChild(head);

    const actions = el('div', 'connector-actions');
    if (!provider.connected) {
      const connect = button(provider.configured ? 'Conectar' : 'Pendiente de configuración', 'connect');
      connect.disabled = !provider.configured;
      actions.appendChild(connect);
    } else {
      const disconnect = button('Desconectar', 'disconnect', 'connector-action connector-action--secondary');
      actions.appendChild(disconnect);
      const resources = resourceSelect(provider);
      const tools = el('div', 'connector-resource-tools');
      tools.appendChild(resources);
      const input = optionalField(provider, resources.value);
      if (input) tools.appendChild(input);
      resources.addEventListener('change', () => {
        const prior = tools.querySelector('[data-field]:not([data-field="resource"])');
        if (prior) prior.remove();
        const next = optionalField(provider, resources.value);
        if (next) tools.appendChild(next);
      });
      tools.appendChild(button('Consultar datos', 'data'));
      actions.appendChild(tools);
    }
    card.appendChild(actions);
    return card;
  }

  function render(payload) {
    state.providers = Array.isArray(payload.providers) ? payload.providers : [];
    const query = state.query.toLowerCase();
    const filtered = state.providers.filter((p) =>
      (p.label || '').toLowerCase().includes(query) ||
      (p.id || '').toLowerCase().includes(query) ||
      (descriptions[p.id] || '').toLowerCase().includes(query)
    );
    root.className = 'connector-list';
    root.replaceChildren(...filtered.map(renderProvider));
    if (statusEl) {
      const ready = state.providers.filter((item) => item.configured).length;
      const connected = state.providers.filter((item) => item.connected).length;
      const showing = filtered.length;
      statusEl.textContent = `${showing} de ${state.providers.length} conectores · ${connected} conectados`;
    }
    if (securityEl) {
      securityEl.textContent = payload.encryptionConfigured
        ? 'Tokens gestionados por el backend y cifrados en reposo.'
        : 'Falta configurar el cifrado de tokens en los secretos de Supabase.';
      securityEl.style.color = payload.encryptionConfigured ? 'var(--success)' : 'var(--text-sub)';
    }
    state.loaded = true;
    if (filtered.length === 0 && state.providers.length > 0) {
      root.appendChild(el('p', 'connector-empty', 'No encontramos conectores con ese nombre.'));
    }
  }

  async function load(force) {
    if (state.loading) return;
    if (!force && state.loaded) return;
    state.loading = true;
    state.query = '';
    if (searchInput) searchInput.value = '';
    if (statusEl) statusEl.textContent = 'Cargando conectores…';
    try {
      const payload = await api('/api/integrations');
      render(payload);
    } catch (error) {
      if (statusEl) statusEl.textContent = 'No pudimos cargar los conectores. Revisa tu conexión e inténtalo de nuevo.';
      root.replaceChildren();
      state.loaded = false;
    } finally {
      state.loading = false;
    }
  }

  function showData(provider, resource, payload) {
    if (!dataPanel || !dataTitle || !dataOutput) return;
    dataTitle.textContent = `${provider} · ${resource}`;
    const serialized = JSON.stringify(payload, null, 2) || '{}';
    dataOutput.textContent = serialized.length > 24000 ? serialized.slice(0, 24000) + '\n…contenido limitado en pantalla…' : serialized;
    dataPanel.style.display = 'block';
    dataPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  root.addEventListener('click', async (event) => {
    const actionButton = event.target.closest('button[data-action]');
    if (!actionButton || !root.contains(actionButton)) return;
    const card = actionButton.closest('[data-provider]');
    const provider = card && card.dataset.provider;
    if (!provider) return;
    const action = actionButton.dataset.action;
    actionButton.disabled = true;
    try {
      if (action === 'connect') {
        const payload = await api('/api/integrations/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider }),
        });
        if (!payload.authorizationUrl || !/^https:\/\//i.test(payload.authorizationUrl)) {
          throw new Error('El servidor no devolvió una URL OAuth válida.');
        }
        window.location.assign(payload.authorizationUrl);
        return;
      }
      if (action === 'disconnect') {
        await api('/api/integrations/disconnect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider }),
        });
        if (window.showToast) window.showToast('Conector desconectado.', 'success');
        await load(true);
        return;
      }
      if (action === 'data') {
        const resource = card.querySelector('[data-field="resource"]')?.value || '';
        const query = new URLSearchParams({ provider, resource });
        card.querySelectorAll('[data-field]').forEach((field) => {
          if (field.dataset.field !== 'resource' && field.value.trim()) query.set(field.dataset.field, field.value.trim());
        });
        const payload = await api('/api/integrations/data?' + query.toString());
        showData(provider, resource, payload);
      }
    } catch (error) {
      if (window.showToast) window.showToast(error.message || 'No se pudo completar la acción.', 'error');
      else if (statusEl) statusEl.textContent = error.message;
    } finally {
      actionButton.disabled = false;
    }
  });

  document.getElementById('connector-data-close')?.addEventListener('click', () => {
    if (dataPanel) dataPanel.style.display = 'none';
  });

  const refreshButton = document.querySelector('#page-connectors .page-refresh');
  refreshButton?.addEventListener('click', () => load(true));

  if (searchInput) {
    let searchTimeout = null;
    searchInput.addEventListener('input', (event) => {
      clearTimeout(searchTimeout);
      state.query = event.target.value;
      searchTimeout = setTimeout(() => {
        state.loaded = false;
        load(false);
      }, 150);
    });
  }

  const originalOpenPage = window.openPage;
  if (typeof originalOpenPage === 'function') {
    window.openPage = function (pageId) {
      const result = originalOpenPage.apply(this, arguments);
      if (pageId === 'connectors') load(false);
      return result;
    };
  }

  window.NuminationConnectors = { refresh: () => load(true) };
  if (new URLSearchParams(window.location.search).get('view') === 'connectors') load(true);
})();
