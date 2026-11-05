/* ============================================================
   thoughts-ui.js — Numination
   Cápsula "Thought for X seconds" + render de respuesta final.
   Carga: <script src="/assets/js/thoughts-ui.js"></script>
   Uso:   ThoughtUI.processStream(fullText, contentEl)
   ============================================================ */
(function (global) {
  'use strict';

  if (global.ThoughtUI) return; // idempotente

  var LOGO_URL = 'https://www.image2url.com/r2/default/images/1792896675681-06d4715f-327e-4a44-8684-41be07b4e934.png';
  var STYLE_ID = 'numi-thoughts-style';

  /* ----------------------------------------------------------
     1. CSS inyectado en <head> con document.createElement('style')
     ---------------------------------------------------------- */
  var CSS = [
    '.numi-thought { margin: 0 0 10px; }',
    '.numi-thought-capsule {',
    '  display: inline-flex; align-items: center; gap: 8px;',
    '  max-width: 100%; padding: 6px 12px 6px 8px;',
    '  background: var(--bg-soft, #f5f6f8);',
    '  border: 1px solid var(--border, #e4e6eb);',
    '  border-radius: 999px;',
    '  color: var(--text-sub, #65676b);',
    '  font-size: 13px; font-weight: 500; line-height: 1.3;',
    '  text-align: left; cursor: pointer; user-select: none;',
    '  transition: background .18s ease, border-color .18s ease, color .18s ease;',
    '}',
    '.numi-thought-capsule:hover { background: var(--bg-hover, #eef0f3); color: var(--text, #050505); }',
    '.numi-thought-capsule:focus-visible { outline: 2px solid var(--accent, #1877f2); outline-offset: 2px; }',
    '.numi-thought-logo {',
    '  width: 18px; height: 18px; border-radius: 6px;',
    '  object-fit: cover; flex-shrink: 0; display: block;',
    '  animation: numiThoughtPulse 1.6s ease-in-out infinite;',
    '}',
    '.numi-thought-label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
    '.numi-thought-chevron { width: 14px; height: 14px; flex-shrink: 0; transition: transform .2s ease; }',
    '.numi-thought[data-open="true"] .numi-thought-chevron { transform: rotate(180deg); }',
    '.numi-thought-body {',
    '  display: none; margin-top: 8px; padding: 12px 14px;',
    '  background: var(--bg-soft, #f5f6f8);',
    '  border: 1px solid var(--border, #e4e6eb);',
    '  border-radius: 14px;',
    '  color: var(--text-sub, #65676b);',
    '  font-size: 13px; line-height: 1.6; white-space: pre-wrap;',
    '  overflow-wrap: break-word; max-height: 260px; overflow-y: auto;',
    '}',
    '.numi-thought[data-open="true"] .numi-thought-body { display: block; }',
    '.numi-answer {',
    '  font-size: 15px; line-height: 1.6; color: var(--text, #050505);',
    '  overflow-wrap: break-word; word-break: break-word;',
    '}',
    '.numi-answer:empty { display: none; }',
    '@keyframes numiThoughtPulse {',
    '  0%, 100% { opacity: .55; transform: scale(.94); }',
    '  50% { opacity: 1; transform: scale(1.08); }',
    '}',
    '@media (prefers-reduced-motion: reduce) { .numi-thought-logo { animation: none; opacity: 1; } }'
  ].join('\n');

  function injectCSS() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  /* ----------------------------------------------------------
     2. Parseo de etiquetas <thought> (parcial o completas)
     ---------------------------------------------------------- */
  var TAG_RE = /<\/?thought\b[^>]*>/gi;

  function parseStream(raw) {
    var out = { thoughts: [], open: null, answer: '' };
    if (!raw) return out;

    var inThought = false;
    var current = null;
    var last = 0;
    var m;

    TAG_RE.lastIndex = 0;
    while ((m = TAG_RE.exec(raw)) !== null) {
      var chunk = raw.slice(last, m.index);
      var isClose = m[0].charAt(1) === '/';

      if (inThought) {
        if (current) current.raw += chunk;
      } else {
        out.answer += chunk;
      }
      last = TAG_RE.lastIndex;

      if (isClose) {
        if (current) {
          current.done = true;
          out.thoughts.push(current);
          current = null;
        }
        inThought = false;
      } else if (!inThought) {
        current = { raw: '', done: false };
        inThought = true;
      }
    }

    var tail = raw.slice(last);
    if (inThought && current) current.raw += tail;
    else out.answer += tail;

    if (current) out.open = current; // etiqueta aún sin cerrar (streaming)
    return out;
  }

  function stripThoughts(text) {
    return parseStream(text || '').answer;
  }

  /* ----------------------------------------------------------
     3. Etiqueta de tiempo
     ---------------------------------------------------------- */
  function formatDuration(ms) {
    var s = Math.max(1, Math.round(ms / 1000));
    if (s < 60) return s + (s === 1 ? ' second' : ' seconds');
    var m = Math.floor(s / 60);
    var r = s % 60;
    var out = m + (m === 1 ? ' minute' : ' minutes');
    return r ? out + ' ' + r + 's' : out;
  }

  function labelFor(elapsed) {
    if (elapsed == null || elapsed < 0) return 'Thought';
    return 'Thought for ' + formatDuration(elapsed);
  }

  /* ----------------------------------------------------------
     4. Estado por elemento (no se pierde al re-setear innerHTML)
     ---------------------------------------------------------- */
  var STATE_KEY = '__numiThought';

  function getState(el) {
    if (!el[STATE_KEY]) {
      el[STATE_KEY] = {
        start: null,      // timestamp de la primera etiqueta <thought>
        end: null,        // timestamp del cierre
        elapsed: null,    // duración definitiva
        raw: '',          // último texto completo
        sig: '',          // firma del DOM actual
        expanded: false,  // cápsula desplegada
        timer: null       // intervalo de refresco
      };
    }
    return el[STATE_KEY];
  }

  function stopTimer(state) {
    if (state.timer) {
      clearInterval(state.timer);
      state.timer = null;
    }
  }

  function startTimer(contentEl, state) {
    if (state.timer) return;
    state.timer = setInterval(function () {
      if (!contentEl.isConnected) {
        stopTimer(state);
        return;
      }
      paint(contentEl, state, parseStream(state.raw));
    }, 250);
  }

  /* ----------------------------------------------------------
     5. Render: cápsula arriba + respuesta final debajo
     ---------------------------------------------------------- */
  function currentElapsed(state, parsed) {
    if (parsed.open) {
      if (state.start == null) state.start = Date.now();
      return Date.now() - state.start;
    }
    if (state.elapsed != null) return state.elapsed;
    if (state.start != null && state.end != null) return state.end - state.start;
    return null; // historial sin marca de tiempo
  }

  function renderAnswer(el, answer) {
    if (!el) return;
    if (global.Escritura && typeof global.Escritura.render === 'function') {
      el.innerHTML = global.Escritura.render(answer);
    } else {
      el.textContent = answer;
    }
  }

  function bindToggle(wrap, state) {
    var btn = wrap.querySelector('.numi-thought-capsule');
    if (!btn) return;
    btn.addEventListener('click', function () {
      state.expanded = !state.expanded;
      wrap.setAttribute('data-open', state.expanded ? 'true' : 'false');
      btn.setAttribute('aria-expanded', state.expanded ? 'true' : 'false');
    });
  }

  function paint(contentEl, state, parsed) {
    var hasThoughts = parsed.thoughts.length > 0 || !!parsed.open;
    var elapsed = currentElapsed(state, parsed);
    var label = labelFor(elapsed);

    // Texto visible dentro de la cápsula
    var parts = parsed.thoughts.map(function (t) { return t.raw.trim(); }).filter(Boolean);
    if (parsed.open && parsed.open.raw.trim()) parts.push(parsed.open.raw.trim());
    var bodyText = parts.join('\n\n');

    var sig = (hasThoughts ? '1' : '0') + '|' + Math.floor((elapsed || 0) / 1000) + '|' + parsed.thoughts.length;

    if (state.sig !== sig || !contentEl.querySelector('.numi-answer')) {
      state.sig = sig;
      contentEl.innerHTML = '';

      if (hasThoughts) {
        var wrap = document.createElement('div');
        wrap.className = 'numi-thought';
        wrap.setAttribute('data-open', state.expanded ? 'true' : 'false');

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'numi-thought-capsule';
        btn.setAttribute('aria-expanded', state.expanded ? 'true' : 'false');
        btn.innerHTML =
          '<img class="numi-thought-logo" src="' + LOGO_URL + '" alt="">' +
          '<span class="numi-thought-label"></span>' +
          '<svg class="numi-thought-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
          'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<polyline points="6 9 12 15 18 9"></polyline></svg>';

        var body = document.createElement('div');
        body.className = 'numi-thought-body';

        wrap.appendChild(btn);
        wrap.appendChild(body);
        contentEl.appendChild(wrap);
        bindToggle(wrap, state);
      }

      var ans = document.createElement('div');
      ans.className = 'numi-answer';
      contentEl.appendChild(ans);
    }

    var labelEl = contentEl.querySelector('.numi-thought-label');
    if (labelEl) labelEl.textContent = label;

    var bodyEl = contentEl.querySelector('.numi-thought-body');
    if (bodyEl) bodyEl.textContent = bodyText;

    renderAnswer(contentEl.querySelector('.numi-answer'), parsed.answer);
  }

  /* ----------------------------------------------------------
     6. API pública
     ---------------------------------------------------------- */
  function processStream(fullText, contentEl) {
    var raw = fullText || '';

    if (!contentEl) return stripThoughts(raw);

    injectCSS();

    var state = getState(contentEl);
    state.raw = raw;

    var parsed = parseStream(raw);

    if (parsed.open) {
      if (state.start == null) state.start = Date.now();
      state.end = null;
      state.elapsed = null;
      startTimer(contentEl, state);
    } else {
      stopTimer(state);
      if (parsed.thoughts.length) {
        if (state.start != null) {
          if (state.end == null) state.end = Date.now();
          state.elapsed = state.end - state.start;
        }
      } else {
        state.start = null;
        state.end = null;
        state.elapsed = null;
      }
    }

    paint(contentEl, state, parsed);
    return parsed.answer;
  }

  injectCSS();

  global.ThoughtUI = {
    processStream: processStream,
    parseStream: parseStream,
    parseThoughts: parseStream,
    stripThoughts: stripThoughts,
    labelFor: labelFor,
    injectCSS: injectCSS,
    LOGO_URL: LOGO_URL
  };
})(window);

/* ============================================================
   7. CÁPSULA COLAPSABLE "Thought for X seconds" · API ThoughtsUI
   Coexiste con ThoughtUI (ellos parsean <thought>): esta API
   garantiza la cápsula con el LOGO OFICIAL aunque el stream no
   traiga etiquetas de razonamiento.

   Uso en chat.html:
     const t = window.ThoughtsUI.begin(bubble);
     t.setStatus('...');   // texto mientras razona
     t.reveal();           // para cronómetro + colapsa + muestra bubble
     t.finish(markdown);   // reveal() + window.Escritura.render()
     t.fail('mensaje');    // quita cápsula y muestra error
     t.destroy();          // quita cápsula sin tocar el bubble
   ============================================================ */
(function (global) {
  'use strict';

  var LOGO_URL = 'https://www.image2url.com/r2/default/images/1792896675681-06d4715f-327e-4a44-8684-41be07b4e934.png';
  var STYLE_ID = 'nm-thoughts-style';

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      '.nm-thought-main { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; flex: 1; min-width: 0; }',
      '.nm-thought { max-width: 100%; font-size: 13px; color: var(--text-sub, #65676b); }',
      '.nm-thought-head {',
      '  display: inline-flex; align-items: center; gap: 8px; cursor: pointer; user-select: none;',
      '  padding: 6px 12px 6px 8px; border: 1px solid var(--border, #e4e6eb);',
      '  background: var(--bg-soft, #f5f6f8); border-radius: 999px; color: inherit;',
      '  font: inherit; transition: background .18s ease, color .18s ease;',
      '}',
      '.nm-thought-head:hover { background: var(--bg-hover, #eef0f3); color: var(--text, #050505); }',
      '.nm-thought-head:focus-visible { outline: 2px solid var(--accent, #1877f2); outline-offset: 2px; }',
      /* LOGO OFICIAL en lugar de SVG */
      '.nm-thought-logo { width: 18px; height: 18px; border-radius: 6px; object-fit: cover; display: block; flex-shrink: 0; }',
      '.nm-thought-label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 500; }',
      '.nm-thought-dots { display: none; align-items: center; gap: 3px; }',
      '.nm-thought.is-thinking .nm-thought-dots { display: inline-flex; }',
      '.nm-thought-dots i {',
      '  width: 4px; height: 4px; border-radius: 50%; background: currentColor; opacity: .3;',
      '  animation: nm-thought-blink 1.2s infinite both;',
      '}',
      '.nm-thought-dots i:nth-child(2) { animation-delay: .2s; }',
      '.nm-thought-dots i:nth-child(3) { animation-delay: .4s; }',
      '.nm-thought-chevron { width: 14px; height: 14px; flex-shrink: 0; transform: rotate(180deg); transition: transform .2s ease; opacity: .7; }',
      '.nm-thought.is-open .nm-thought-chevron { transform: rotate(0deg); }',
      '.nm-thought-body {',
      '  display: none; margin-top: 8px; padding: 10px 14px; max-width: 100%;',
      '  background: var(--bg-soft, #f5f6f8); border: 1px solid var(--border, #e4e6eb);',
      '  border-left: 2px solid var(--accent, #1877f2); border-radius: 0 14px 14px 0;',
      '  font-size: 13px; line-height: 1.6; white-space: pre-wrap; overflow-wrap: anywhere;',
      '  max-height: 260px; overflow-y: auto;',
      '}',
      '.nm-thought.is-open .nm-thought-body { display: block; }',
      '@keyframes nm-thought-blink { 0%, 80%, 100% { opacity: .15; } 40% { opacity: 1; } }',
      '@media (prefers-reduced-motion: reduce) { .nm-thought-dots i { animation: none; } }'
    ].join('\n');

    var el = document.createElement('style');
    el.id = STYLE_ID;
    el.textContent = css;
    document.head.appendChild(el);
  }

  function formatDuration(sec) {
    sec = Math.max(0, Math.round(sec));
    if (sec < 60) return sec + (sec === 1 ? ' second' : ' seconds');
    var m = Math.floor(sec / 60);
    var r = sec % 60;
    var out = m + (m === 1 ? ' minute' : ' minutes');
    return r ? out + ' ' + r + 's' : out;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* Respuesta final SIEMPRE vía window.Escritura.render() */
  function renderAnswer(text) {
    if (global.Escritura && typeof global.Escritura.render === 'function') {
      return global.Escritura.render(String(text || ''));
    }
    return escapeHTML(text || '');
  }

  var CHEVRON = '<svg class="nm-thought-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<polyline points="6 9 12 15 18 9"></polyline></svg>';

  function begin(bubble, options) {
    if (!bubble || !bubble.parentElement) return null;
    options = options || {};
    injectStyles();

    var host = bubble.parentElement; // .message
    var notes = options.notes || 'Analizando tu mensaje y preparando la respuesta…';

    // Columna para no romper el layout de .message (avatar + contenido)
    var main = document.createElement('div');
    main.className = 'nm-thought-main';
    host.insertBefore(main, bubble);
    main.appendChild(bubble);

    var capsule = document.createElement('div');
    capsule.className = 'nm-thought is-thinking is-open';
    capsule.innerHTML =
      '<button type="button" class="nm-thought-head" aria-expanded="true">' +
        '<img class="nm-thought-logo" src="' + LOGO_URL + '" alt="Numination" draggable="false">' +
        '<span class="nm-thought-label">Thinking…</span>' +
        '<span class="nm-thought-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
        CHEVRON +
      '</button>' +
      '<div class="nm-thought-body"><div class="nm-thought-text"></div></div>';
    main.insertBefore(capsule, bubble);

    var headEl = capsule.querySelector('.nm-thought-head');
    var labelEl = capsule.querySelector('.nm-thought-label');
    var textEl = capsule.querySelector('.nm-thought-text');

    var startedAt = Date.now();
    var stoppedAt = null;
    var timer = null;
    var settled = false;
    var revealed = false;

    bubble.style.display = 'none';
    textEl.textContent = notes;

    function paint(verb) {
      var sec = Math.floor(((stoppedAt || Date.now()) - startedAt) / 1000);
      labelEl.textContent = verb + ' for ' + formatDuration(sec);
    }

    timer = setInterval(function () { if (!settled) paint('Thinking'); }, 1000);
    paint('Thinking');

    headEl.addEventListener('click', function () {
      var open = capsule.classList.toggle('is-open');
      headEl.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    function stopTimer() {
      if (settled) return;
      settled = true;
      stoppedAt = Date.now();
      clearInterval(timer);
      timer = null;
      capsule.classList.remove('is-thinking');
      paint('Thought');
    }

    var api = {
      el: capsule,
      bubble: bubble,

      setStatus: function (text) {
        if (text) textEl.textContent = text;
      },

      /* Detiene el cronómetro, colapsa la cápsula y muestra la respuesta */
      reveal: function () {
        if (revealed) return;
        stopTimer();
        revealed = true;
        capsule.classList.remove('is-open');
        headEl.setAttribute('aria-expanded', 'false');
        bubble.style.display = '';
      },

      /* Respuesta final renderizada con window.Escritura.render() */
      finish: function (finalText) {
        api.reveal();
        bubble.innerHTML = renderAnswer(finalText);
      },

      fail: function (message) {
        stopTimer();
        revealed = true;
        bubble.style.display = '';
        bubble.textContent = message || 'Error de conexión. Intenta de nuevo.';
        api.destroy();
      },

      destroy: function () {
        if (timer) { clearInterval(timer); timer = null; }
        settled = true;
        if (capsule.parentElement) capsule.parentElement.removeChild(capsule);
        if (main.parentElement && main.childElementCount === 1 && main.firstElementChild === bubble) {
          main.parentElement.insertBefore(bubble, main);
          main.parentElement.removeChild(main);
        }
        bubble.style.display = '';
      }
    };

    return api;
  }

  global.ThoughtsUI = {
    LOGO_URL: LOGO_URL,
    begin: begin,
    renderAnswer: renderAnswer,
    formatDuration: formatDuration
  };
})(window);
