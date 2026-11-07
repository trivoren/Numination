/* Numination: rutas heredadas -> Supabase Edge Function en producción. */
(function (w) {
  'use strict';
  if (w.__NUMINATION_SUPABASE_PROD_BRIDGE__) return;

  const CFG = w.NuminationConfig;
  if (!CFG || !w.NuminationAuth) {
    console.error('[Numination] Faltan config.js/auth.js');
    return;
  }

  const originalFetch = w.fetch.bind(w);
  const API = CFG.apiBaseUrl.replace(/\/+$/, '');
  const enc = new TextEncoder();
  let remoteProject = null;

  const json = (data, status = 200) => new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });

  const bodyOf = value => {
    if (value && typeof value === 'object' && typeof value !== 'string') return value;
    try { return JSON.parse(value || '{}'); } catch (_) { return {}; }
  };

  async function session() {
    const s = await w.NuminationAuth.getSession();

    if (!s || !s.access_token) {
      const e = new Error('Sesión expirada. Inicia sesión de nuevo.');
      e.status = 401;
      throw e;
    }

    return s;
  }

  async function edge(path, init = {}, currentSession) {
    const s = currentSession || await session();
    const headers = new Headers(init.headers || {});

    headers.set('apikey', CFG.supabasePublishableKey);
    headers.set('Authorization', 'Bearer ' + s.access_token);

    if (typeof init.body === 'string' && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    if (!headers.has('Accept')) headers.set('Accept', 'application/json');

    return originalFetch(API + (path.startsWith('/') ? path : '/' + path), {
      method: init.method || 'GET',
      headers,
      body: init.body,
      signal: init.signal,
      credentials: 'omit',
      cache: 'no-store'
    });
  }

  function sse(events) {
    const chunks = events.map(e =>
      enc.encode('data: ' + JSON.stringify(e) + '\n\n')
    );

    return new Response(new ReadableStream({
      start(controller) {
        chunks.forEach(chunk => controller.enqueue(chunk));
        controller.close();
      }
    }), {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform'
      }
    });
  }

  async function coderProject(s, requestedId) {
    const requested = String(requestedId || '').trim();

    if (requested) {
      if (
        remoteProject &&
        remoteProject.uid === s.user.id &&
        remoteProject.id === requested
      ) {
        return requested;
      }

      const check = await edge(
        '/projects/' + encodeURIComponent(requested) + '/files',
        {},
        s
      );

      if (!check.ok) {
        const detail = await check.json().catch(() => ({}));
        throw new Error(
          detail.error || 'El proyecto solicitado no existe o no pertenece a esta cuenta.'
        );
      }

      remoteProject = { uid: s.user.id, id: requested };
      return requested;
    }
    if (remoteProject && remoteProject.uid === s.user.id) {
      return remoteProject.id;
    }

    const key = 'numination-prod-coder-project:' + s.user.id;
    let id = null;

    try { id = localStorage.getItem(key); } catch (_) {}

    if (id) {
      const check = await edge(
        '/projects/' + encodeURIComponent(id) + '/files',
        {},
        s
      );

      if (check.ok) {
        remoteProject = { uid: s.user.id, id };
        return id;
      }

      try { localStorage.removeItem(key); } catch (_) {}
    }

    const res = await edge('/projects', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Numination Coder',
        description: 'Workspace remoto del modo Coder.'
      })
    }, s);

    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data.project || !data.project.id) {
      throw new Error(data.error || 'No se pudo crear el proyecto remoto de Coder.');
    }

    id = String(data.project.id);

    try { localStorage.setItem(key, id); } catch (_) {}

    remoteProject = { uid: s.user.id, id };
    return id;
  }

  async function coder(body, signal) {
    const s = await session();
    const projectId = await coderProject(s, body.projectId);
    const code = typeof body.code === 'string' ? body.code : '';
    const userPrompt = String(
      body.prompt || body.message || body.content || ''
    ).trim();

    const filePath = String(body.filePath || 'index.js')
      .replace(/\\/g, '/')
      .replace(/^\/+/, '')
      .split('/')
      .filter(x => x && x !== '.' && x !== '..')
      .join('/') || 'index.js';

    // El historial real se recupera desde Message usando chatId.
    // No reenviar history del navegador: evita contexto duplicado.
    const prompt = [
      'Solicitud: ' + userPrompt,
      'Archivo activo: ' + filePath,
      'Lenguaje: ' + String(body.language || 'text')
    ].join('\n\n');

    const attachments = [];

    if (code) {
      attachments.push({ name: filePath, content: code });
    }

    const incomingAttachments = Array.isArray(body.attachments)
      ? body.attachments.slice(0, 6)
      : [];

    for (const item of incomingAttachments) {
      if (!item || typeof item.content !== 'string') continue;
      if (item.content.length > 100000) continue;

      const rawName = String(item.name || 'adjunto.txt').replace(/\\/g, '/');
      const safeName = rawName.split('/').pop().replace(/[^a-zA-Z0-9._-]/g, '_');

      attachments.push({
        name: safeName || 'adjunto.txt',
        content: item.content
      });
    }

    const coderPayload = {
      prompt,
      projectId,
      overthink: body.overthink === true,
      attachments: attachments.slice(0, 7)
    };

    if (
      typeof body.chatId === 'string' &&
      /^[0-9a-f-]{36}$/i.test(body.chatId)
    ) {
      coderPayload.chatId = body.chatId;
    }

    const res = await edge('/ai/coder', {
      method: 'POST',
      signal,
      body: JSON.stringify(coderPayload)
    }, s);

    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data.success) {
      throw new Error(data.error || ('Coder HTTP ' + res.status));
    }

    let answer = String(data.response || '').trim();

    if (Array.isArray(data.changedFiles) && data.changedFiles.length) {
      const filesRes = await edge(
        '/projects/' + encodeURIComponent(projectId) + '/files',
        {},
        s
      );

      const filesData = filesRes.ok
        ? await filesRes.json().catch(() => ({}))
        : {};

      const files = Array.isArray(filesData.files) ? filesData.files : [];

      for (const change of data.changedFiles) {
        const file = files.find(f =>
          f.path === change.path && typeof f.content === 'string'
        );

        if (!file) continue;

        const ext = String(file.path)
          .split('.')
          .pop()
          .replace(/[^a-z0-9+#_-]/gi, '') || '';

        answer += '\n\n**' + file.path + '**\n```' +
          ext + '\n' + file.content + '\n```';
      }
    }

    return sse([
      { type: 'token', text: answer || 'Coder terminó sin texto.' },
      {
        type: 'done',
        changedFiles: data.changedFiles || [],
        remainingCredits: data.remainingCredits,
        chatId: data.chatId || null,
        projectId: data.projectId || projectId,
        userMessageId: data.userMessageId || null,
        assistantMessageId: data.assistantMessageId || null
      }
    ]);
  }

  function languageForPath(filePath) {
    const ext = String(filePath || '').split('.').pop().toLowerCase();
    const map = {
      js: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'javascript',
      ts: 'typescript', tsx: 'typescript', json: 'json', css: 'css', scss: 'scss',
      html: 'html', htm: 'html', md: 'markdown', mdx: 'markdown', py: 'python',
      java: 'java', kt: 'kotlin', go: 'go', rs: 'rust', sql: 'sql', sh: 'shell',
      yml: 'yaml', yaml: 'yaml', xml: 'xml', svg: 'xml', dart: 'dart'
    };
    return map[ext] || 'plaintext';
  }

  async function coderFiles(path, search, method, init) {
    const s = await session();
    const projectId = await coderProject(s);
    const filesUrl = '/projects/' + encodeURIComponent(projectId) + '/files';
    const filesResponse = await edge(filesUrl, {}, s);
    if (!filesResponse.ok) return filesResponse;

    const filesData = await filesResponse.json().catch(() => ({}));
    const allFiles = Array.isArray(filesData.files) ? filesData.files : [];
    const files = allFiles.filter(file => file && file.isDirectory !== true);

    if (method === 'GET') {
      const requestedPath = new URLSearchParams(search || '').get('f');
      if (requestedPath) {
        const file = files.find(item => item.path === requestedPath);
        if (!file) return json({ error: 'Archivo no encontrado.' }, 404);
        return json({
          file: {
            id: file.id,
            path: file.path,
            name: file.name,
            content: typeof file.content === 'string' ? file.content : '',
            language: languageForPath(file.path)
          }
        });
      }

      return json({
        files: files.map(file => ({
          id: file.id,
          path: file.path,
          name: file.name,
          type: 'file',
          language: languageForPath(file.path),
          size: typeof file.content === 'string' ? file.content.length : 0,
          content: typeof file.content === 'string' ? file.content : ''
        }))
      });
    }

    if (method === 'POST' && path === '/coder/save') {
      const body = bodyOf(init.body);
      const rawPath = String(body.filename || body.path || '').replace(/\\/g, '/').trim();
      const segments = rawPath.split('/').filter(Boolean);
      if (!segments.length || segments.some(part => part === '.' || part === '..')) {
        return json({ error: 'La ruta del archivo no es válida.' }, 400);
      }
      const filePath = segments.join('/');
      const content = body.content;
      if (typeof content !== 'string') return json({ error: 'El contenido debe ser texto.' }, 400);

      const existing = files.find(file => file.path === filePath);
      let saveResponse;
      if (existing) {
        const query = '?projectId=' + encodeURIComponent(projectId);
        saveResponse = await edge('/projects/files' + query, {
          method: 'PUT',
          body: JSON.stringify({ fileId: existing.id, content })
        }, s);
      } else {
        saveResponse = await edge(filesUrl, {
          method: 'POST',
          body: JSON.stringify({
            name: segments[segments.length - 1],
            path: filePath,
            isDirectory: false,
            content
          })
        }, s);
      }
      if (!saveResponse.ok) return saveResponse;
      return json({ ok: true, path: filePath });
    }

    return json({ error: 'Método no permitido.' }, 405);
  }

  async function route(path, search, method, init) {
    const body = bodyOf(init.body);
    const signal = init.signal;

    if (path === '/auth/logout' && method === 'POST') {
      await w.NuminationAuth.signOut();
      return json({ ok: true });
    }

    if (path === '/auth/session' && method === 'GET') {
      const s = await session();
      return json({ ok: true, authenticated: true, session: s, user: s.user });
    }

    if (path === '/auth/me' && method === 'GET') {
      const res = await edge('/auth/me', { signal });
      if (!res.ok) return res;

      const d = await res.json().catch(() => ({}));
      const u = d.user || {};

      return json({
        ok: true,
        user: {
          id: u.id,
          email: u.email || '',
          pronouns: u.pronouns || null,
          ageVerified: u.ageVerified === true,
          avatarUrl: u.avatarUrl || null,
          name: u.displayName || u.name ||
            (u.email || 'Usuario').split('@')[0],
          picture: u.avatarUrl || u.picture || null,
          avatar: u.avatarUrl || u.avatar || null,
          credits: u.balance == null ? 0 : u.balance,
          balance: u.balance == null ? 0 : u.balance,
          role: u.role || 'user',
          tier: u.tier || 'free'
        }
      });
    }

    if (path === '/chat/stream' && method === 'POST') {
      let prompt = String(body.prompt || body.message || body.content || '').trim();

      if (!prompt) return json({ error: 'El mensaje está vacío.' }, 400);

      if (body.incognito === true && Array.isArray(body.history) && body.history.length) {
        const h = body.history.slice(-8).map(m =>
          (m.role === 'assistant' ? 'Numi: ' : 'Usuario: ') +
          String(m.content || '').slice(0, 3000)
        ).join('\n\n');

        prompt = 'Contexto de sesión privada:\n' + h +
          '\n\nMensaje actual: ' + prompt;
      }

      const payload = {
        prompt,
        mode: 'chat',
        webSearch: body.webSearch === true,
        overthink: body.overthink === true
      };

      if (typeof body.chatId === 'string' &&
          /^[0-9a-f-]{36}$/i.test(body.chatId)) {
        payload.chatId = body.chatId;
      }

      return edge('/ai/chat/stream', {
        method: 'POST',
        signal,
        headers: { Accept: 'text/event-stream' },
        body: JSON.stringify(payload)
      });
    }

    if ((path === '/coder/load' || path === '/coder/files') && method === 'GET') {
      return coderFiles(path, search, method, init);
    }

    if (path === '/coder/save' && method === 'POST') {
      return coderFiles(path, search, method, init);
    }

    if (path === '/coder/chat' && method === 'POST') {
      return coder(body, signal);
    }

    const messages = path.match(/^\/chats\/([^/]+)\/messages$/);

    if (messages && method === 'POST') {
      const m = body.message && typeof body.message === 'object'
        ? body.message
        : body;

      const content = String(m.content || m.message || '');

      if (!content.trim()) return json({ error: 'El mensaje está vacío.' }, 400);

      const res = await edge(path, {
        method: 'POST',
        signal,
        body: JSON.stringify({
          content,
          role: m.role === 'user' ? 'user' : 'assistant'
        })
      });

      if (!res.ok) return res;

      const d = await res.json().catch(() => ({}));
      return json({ ok: true, message: d.message || null }, 201);
    }

    if (path === '/chats' && method === 'GET') {
      const res = await edge('/chats', { signal });
      if (!res.ok) return res;

      const d = await res.json().catch(() => ({}));
      return json({ ok: true, chats: d.chats || [] });
    }

    if (path === '/chats' && method === 'POST') {
      const res = await edge('/chats', {
        method,
        signal,
        body: JSON.stringify(Object.assign({
          mode: 'chat',
          isGhost: false
        }, body))
      });

      if (!res.ok) return res;

      const d = await res.json().catch(() => ({}));
      return json({ ok: true, chat: d.chat || null }, res.status);
    }

    const one = path.match(/^\/chats\/([^/]+)$/);

    if (one && method === 'GET') {
      const id = decodeURIComponent(one[1]);
      const res = await edge(
        '/chats/' + encodeURIComponent(id) + '/messages',
        { signal }
      );

      if (!res.ok) return res;

      const d = await res.json().catch(() => ({}));
      const list = d.messages || [];

      return json({
        ok: true,
        chat: { id, messages: list },
        messages: list
      });
    }

    return edge(path + (search || ''), Object.assign({}, init, { method }));
  }

  w.fetch = async function (input, init = {}) {
    const source = typeof input === 'string' || input instanceof URL
      ? String(input)
      : (input && input.url) || '';

    if (!source) return originalFetch(input, init);

    let url;
    try {
      url = new URL(source, w.location.href);
    } catch (_) {
      return originalFetch(input, init);
    }

    if (url.origin !== w.location.origin || !url.pathname.startsWith('/api/')) {
      return originalFetch(input, init);
    }

    const method = String(
      init.method || (input instanceof Request ? input.method : 'GET')
    ).toUpperCase();

    try {
      return await route(
        url.pathname.replace(/^\/api/, '') || '/',
        url.search,
        method,
        init
      );
    } catch (e) {
      console.error('[Numination Supabase]', url.pathname, e);

      return json({
        error: e.message || 'Error conectando con Supabase.',
        code: e.status === 401 ? 'unauthorized' : 'supabase_bridge_error'
      }, e.status || 500);
    }
  };

  w.__NUMINATION_SUPABASE_PROD_BRIDGE__ = true;
  console.info('[Numination] API de producción conectada:', API);
})(window);
