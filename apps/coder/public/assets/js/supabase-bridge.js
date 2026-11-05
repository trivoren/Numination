(function (global) {
  'use strict';

  var CFG = global.NuminationConfig;
  var Auth = global.NuminationAuth;

  if (!CFG || !Auth || typeof global.fetch !== 'function') {
    console.error('[Numination] Faltan config.js, auth.js o fetch.');
    return;
  }

  if (global.__NUMINATION_SUPABASE_BRIDGE__) return;
  global.__NUMINATION_SUPABASE_BRIDGE__ = true;

  var nativeFetch = global.fetch.bind(global);
  var API_BASE = String(CFG.apiBaseUrl || '').replace(/\/+$/, '');
  var API_KEY = CFG.supabasePublishableKey;
  var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  function jsonResponse(data, status, headers) {
    var h = new Headers(headers || {});
    h.set('Content-Type', 'application/json; charset=utf-8');
    h.set('Cache-Control', 'no-store');
    return new Response(JSON.stringify(data), {
      status: status || 200,
      headers: h
    });
  }

  function responseWithJson(response, data) {
    var h = new Headers(response.headers);
    h.set('Content-Type', 'application/json; charset=utf-8');
    h.set('Cache-Control', 'no-store');
    h.delete('content-length');
    h.delete('content-encoding');

    return new Response(JSON.stringify(data), {
      status: response.status,
      statusText: response.statusText,
      headers: h
    });
  }

  async function readJsonResponse(response) {
    try { return await response.clone().json(); }
    catch (_) { return {}; }
  }

  function parseJson(text) {
    if (!text) return {};
    try { return JSON.parse(text); }
    catch (_) { return {}; }
  }

  function adaptSse(response) {
    if (!response.body) return response;

    var decoder = new TextDecoder();
    var encoder = new TextEncoder();
    var buffer = '';

    function mapBlock(block) {
      var eventName = 'message';
      var dataLines = [];

      block.split(/\r?\n/).forEach(function (line) {
        if (line.indexOf('event:') === 0) {
          eventName = line.slice(6).trim() || 'message';
        } else if (line.indexOf('data:') === 0) {
          dataLines.push(line.slice(5).replace(/^ /, ''));
        }
      });

      if (!dataLines.length) return block + '\n\n';

      var raw = dataLines.join('\n');
      if (raw === '[DONE]') return 'data: [DONE]\n\n';

      var payload = parseJson(raw);

      if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
        payload.type = payload.type || eventName;

        if (eventName === 'token') {
          var token = payload.delta != null
            ? payload.delta
            : (payload.token != null ? payload.token : (payload.text || ''));

          payload.token = token;
          payload.text = token;
          payload.delta = token;
        }

        if (eventName === 'error' && !payload.message) {
          payload.message = payload.error || 'Error de IA';
        }

        return 'event: ' + eventName +
          '\ndata: ' + JSON.stringify(payload) + '\n\n';
      }

      return 'event: ' + eventName + '\ndata: ' + raw + '\n\n';
    }

    var stream = response.body.pipeThrough(new TransformStream({
      transform: function (chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true });
        var parts = buffer.split(/\r?\n\r?\n/);
        buffer = parts.pop() || '';

        parts.forEach(function (part) {
          controller.enqueue(encoder.encode(mapBlock(part)));
        });
      },

      flush: function (controller) {
        buffer += decoder.decode();
        if (buffer.trim()) {
          controller.enqueue(encoder.encode(mapBlock(buffer)));
        }
      }
    }));

    return new Response(stream, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers
    });
  }

  function mapChatBody(body, coder) {
    body = body && typeof body === 'object' ? body : {};

    var prompt = String(
      body.prompt || body.message || body.text || body.content || ''
    ).trim();

    var history = Array.isArray(body.history)
      ? body.history.slice(-12)
      : [];

    if (coder) {
      var code = typeof body.code === 'string'
        ? body.code.slice(0, 50000)
        : '';

      prompt = [
        'Estás en el modo Coder de Numination. Ayuda a modificar el proyecto y devuelve código claro cuando corresponda.',
        'Archivo: ' + String(body.filePath || 'index.js').slice(0, 500) +
          ' (' + String(body.language || 'javascript').slice(0, 80) + ').',
        code ? 'Código actual:\n```\n' + code + '\n```' : '',
        history.length
          ? 'Historial:\n' + history.map(function (m) {
              return (m.role === 'assistant' ? 'Numi' : 'Usuario') +
                ': ' + String(m.content || '').slice(0, 2000);
            }).join('\n')
          : '',
        'Solicitud:\n' + prompt
      ].filter(Boolean).join('\n\n');

    } else if (body.incognito && history.length) {
      prompt = 'Contexto de esta conversación incógnita:\n' +
        history.map(function (m) {
          return (m.role === 'assistant' ? 'Numi' : 'Usuario') +
            ': ' + String(m.content || '').slice(0, 2000);
        }).join('\n') +
        '\n\nMensaje actual:\n' + prompt;
    }

    if (!prompt) throw new Error('Escribe un mensaje antes de enviarlo.');

    var out = {
      prompt: prompt.slice(0, 10000),
      mode: String(body.mode || 'chat').slice(0, 50),
      overthink: body.overthink === true,
      webSearch: body.webSearch === true
    };

    if (typeof body.chatId === 'string' && UUID_RE.test(body.chatId)) {
      out.chatId = body.chatId;
    }

    return out;
  }

  async function sessionHeaders(extra) {
    var session;

    try {
      session = await Auth.getSession();
    } catch (_) {
      return {
        response: jsonResponse({
          error: 'No se pudo recuperar la sesión de Supabase. Inicia sesión de nuevo.'
        }, 401)
      };
    }

    if (!session || !session.access_token) {
      return {
        response: jsonResponse({
          error: 'Tu sesión no está activa. Inicia sesión para continuar.'
        }, 401)
      };
    }

    var h = new Headers(extra || {});
    h.set('apikey', API_KEY);
    h.set('Authorization', 'Bearer ' + session.access_token);

    if (!h.has('Accept')) h.set('Accept', 'application/json');

    return { headers: h };
  }

  async function edgeRequest(path, method, body, originalInit, stream) {
    var auth = await sessionHeaders(originalInit.headers || {});

    if (auth.response) return auth.response;

    var h = auth.headers;

    if (body !== undefined &&
        !(body instanceof FormData) &&
        !h.has('Content-Type')) {
      h.set('Content-Type', 'application/json');
    }

    var init = {
      method: method,
      headers: h,
      signal: originalInit.signal,
      cache: 'no-store'
    };

    if (body !== undefined) {
      init.body = body instanceof FormData ? body : JSON.stringify(body);
    }

    var res = await nativeFetch(API_BASE + path, init);

    if (stream && res.ok &&
        (res.headers.get('content-type') || '').includes('text/event-stream')) {
      return adaptSse(res);
    }

    return res;
  }

  async function bridgedFetch(input, init) {
    var request = input instanceof Request ? input : null;
    var rawUrl = request ? request.url : String(input);
    var url;

    try {
      url = new URL(rawUrl, global.location.href);
    } catch (_) {
      return nativeFetch(input, init);
    }

    if (url.origin !== global.location.origin ||
        !url.pathname.startsWith('/api/')) {
      return nativeFetch(input, init);
    }

    init = init || {};

    var method = String(
      init.method || (request && request.method) || 'GET'
    ).toUpperCase();

    var rawBody = init.body;

    if (rawBody === undefined && request &&
        method !== 'GET' && method !== 'HEAD') {
      try { rawBody = await request.clone().text(); }
      catch (_) { rawBody = undefined; }
    }

    var body = typeof rawBody === 'string' ? parseJson(rawBody) : rawBody;
    var path = url.pathname;
    var target = path.replace(/^\/api/, '');
    var mappedBody = body;
    var legacy = '';
    var stream = false;

    if (path === '/api/auth/logout' && method === 'POST') {
      try {
        await Auth.signOut();
        return jsonResponse({ ok: true }, 200);
      } catch (_) {
        return jsonResponse({ error: 'No se pudo cerrar la sesión.' }, 500);
      }
    }

    if (path === '/api/credits/reward-ad' && method === 'POST') {
      return jsonResponse({
        error: 'La recompensa por anuncios aún no está implementada en Supabase; no se han añadido créditos.'
      }, 501);
    }

    if (path === '/api/chat/stream' || path === '/api/coder/chat') {
      target = '/ai/chat/stream';

      try {
        mappedBody = mapChatBody(body, path === '/api/coder/chat');
      } catch (error) {
        return jsonResponse({ error: error.message || 'Solicitud inválida.' }, 400);
      }

      stream = true;

    } else if (path === '/api/ai/explain' && method === 'POST') {
      target = '/ai/chat';

      mappedBody = {
        prompt: [
          'Explica este código en español: funcionamiento, riesgos, casos límite y sugerencias.',
          'Archivo: ' + String(body.filePath || 'archivo'),
          'Lenguaje: ' + String(body.language || 'desconocido'),
          'Código:\n```\n' + String(body.code || '').slice(0, 30000) + '\n```'
        ].join('\n\n').slice(0, 10000),
        mode: 'chat'
      };

      legacy = 'explain';

    } else if (path === '/api/auth/me' && method === 'GET') {
      target = '/auth/me';
      legacy = 'me';

    } else if (path === '/api/chats' && method === 'GET') {
      target = '/chats';
      legacy = 'chat-list';

    } else if (path === '/api/chats' && method === 'POST') {
      target = '/chats';

      mappedBody = Object.assign({}, body || {}, {
        mode: (body && body.mode) || 'chat',
        isGhost: false
      });

      legacy = 'chat-create';

    } else {
      var messagesMatch = path.match(/^\/api\/chats\/([^/]+)\/messages$/);
      var itemMatch = path.match(/^\/api\/chats\/([^/]+)$/);

      if (messagesMatch) {
        target = '/chats/' +
          encodeURIComponent(decodeURIComponent(messagesMatch[1])) +
          '/messages';

        if (method === 'POST') {
          var nested = body && body.message &&
            typeof body.message === 'object'
              ? body.message
              : body;

          mappedBody = {
            role: nested.role === 'user' ? 'user' : 'assistant',
            content: String(
              nested.content || nested.text || nested.message || ''
            )
          };
        }

      } else if (itemMatch && method === 'GET') {
        target = '/chats/' +
          encodeURIComponent(decodeURIComponent(itemMatch[1])) +
          '/messages';

        legacy = 'chat-detail';

      } else if (path === '/api/ai/coder') {
        target = '/ai/coder';
      }
    }

    try {
      var response = await edgeRequest(
        target, method, mappedBody, init, stream
      );

      if (!response.ok || stream || !legacy) return response;

      var data = await readJsonResponse(response);

      if (legacy === 'me') {
        var user = data.user || {};
        var display = user.displayName || user.name ||
          (user.email ? String(user.email).split('@')[0] : 'Usuario');

        return responseWithJson(response, {
          ok: true,
          user: Object.assign({}, user, {
            name: display,
            avatar: user.avatarUrl || user.avatar || null,
            picture: user.avatarUrl || user.picture || null,
            credits: user.balance != null
              ? user.balance
              : (user.credits || 0)
          })
        });
      }

      if (legacy === 'chat-list' || legacy === 'chat-create') {
        return responseWithJson(
          response,
          Object.assign({ ok: true }, data)
        );
      }

      if (legacy === 'chat-detail') {
        var messages = Array.isArray(data.messages) ? data.messages : [];
        var id = decodeURIComponent(
          path.match(/^\/api\/chats\/([^/]+)$/)[1]
        );

        return responseWithJson(response, {
          ok: true,
          chat: { id: id, messages: messages },
          messages: messages
        });
      }

      if (legacy === 'explain') {
        var explanation = data.response || data.text || data.answer || '';

        return responseWithJson(response, {
          ok: true,
          explanation: {
            summary: explanation,
            overview: explanation
          }
        });
      }

      return response;

    } catch (error) {
      if (error && error.name === 'AbortError') throw error;

      console.error('[Numination Supabase Bridge]', error);

      return jsonResponse({
        error: error && error.message
          ? error.message
          : 'Error de conexión con Supabase.'
      }, 502);
    }
  }

  global.fetch = bridgedFetch;
  console.info('[Numination Supabase Bridge] activo →', API_BASE);
})(window);
