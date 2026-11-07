(function () {
  'use strict';

  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const sendBtn = document.getElementById('btn-send');
  const streamEl = document.getElementById('chat-stream');
  const toolsToggle = document.getElementById('chat-tools-toggle');
  const toolsPanel = document.getElementById('chat-tools-panel');
  const attachBtn = document.getElementById('chat-attach-btn');
  const fileInput = document.getElementById('chat-file-input');
  const attachmentList = document.getElementById('chat-attachment-list');
  const micBtn = document.getElementById('chat-mic-btn');
  const overthinkInput = document.getElementById('chat-overthink');
  const conversationSelect = document.getElementById('coder-chat-history');
  const newChatButton = document.getElementById('coder-chat-new');

  const history = [];
  const pendingAttachments = [];
  const MAX_HISTORY = 8;

  let activeStream = null;
  let streamingNode = null;
  let busy = false;
  let recognition = null;
  let activeChatId = null;
  let activeProjectId = null;
  let activeUserId = null;
  let conversations = [];
  let loadingConversation = false;

  const ICONS = {
    copy: 'M8 8V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-4 M5 7h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z',
    edit: 'M12 20h9 M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4Z',
    up: 'M7 10v11M15 5.9 14 10h5.5a2 2 0 0 1 2 2.4l-1.4 7A2 2 0 0 1 18.1 21H7V10l4.5-7A2 2 0 0 1 15 5.9Z',
    down: 'M7 14V3M15 18.1 14 14h5.5a2 2 0 0 0 2-2.4l-1.4-7A2 2 0 0 0 18.1 3H7v11l4.5 7a2 2 0 0 0 3.5-3.9Z',
    stop: 'M6 6h12v12H6z'
  };

  function iconButton(name, label, className) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className || 'chat-action';
    button.setAttribute('aria-label', label);
    button.title = label;

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', ICONS[name]);
    svg.appendChild(path);
    button.appendChild(svg);

    return button;
  }

  async function copyText(value) {
    try {
      await navigator.clipboard.writeText(value);
      window.NuminToast?.success?.('Copiado');
    } catch (_) {
      const area = document.createElement('textarea');
      area.value = value;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
      window.NuminToast?.info?.('Copiado');
    }
  }

  function appendInline(parent, text) {
    const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\[[^\]]+\]\(https:\/\/[^)\s]+\))/g;
    let cursor = 0;
    let match;

    while ((match = pattern.exec(text)) !== null) {
      if (match.index > cursor) {
        parent.appendChild(document.createTextNode(text.slice(cursor, match.index)));
      }

      const token = match[0];

      if (token.startsWith('**')) {
        const strong = document.createElement('strong');
        strong.textContent = token.slice(2, -2);
        parent.appendChild(strong);
      } else if (token.startsWith('`')) {
        const code = document.createElement('code');
        code.textContent = token.slice(1, -1);
        parent.appendChild(code);
      } else if (token.startsWith('*')) {
        const italic = document.createElement('em');
        italic.textContent = token.slice(1, -1);
        parent.appendChild(italic);
      } else {
        const parts = token.match(/^\[([^\]]+)\]\((https:\/\/[^)\s]+)\)$/);
        if (parts) {
          const link = document.createElement('a');
          link.textContent = parts[1];
          link.href = parts[2];
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          parent.appendChild(link);
        }
      }

      cursor = pattern.lastIndex;
    }

    if (cursor < text.length) {
      parent.appendChild(document.createTextNode(text.slice(cursor)));
    }
  }

  function renderMarkdown(container, source) {
    const fragment = document.createDocumentFragment();
    const lines = String(source || '').replace(/\r\n/g, '\n').split('\n');

    let paragraph = [];
    let list = null;
    let codeLines = null;
    let codeLanguage = '';

    function flushParagraph() {
      if (!paragraph.length) return;
      const p = document.createElement('p');
      appendInline(p, paragraph.join(' '));
      fragment.appendChild(p);
      paragraph = [];
    }

    function flushList() {
      if (!list) return;
      fragment.appendChild(list);
      list = null;
    }

    function appendCode() {
      const block = document.createElement('div');
      block.className = 'chat-code';

      const header = document.createElement('div');
      header.className = 'chat-code__header';

      const language = document.createElement('span');
      language.textContent = codeLanguage || 'Código';

      const copy = iconButton('copy', 'Copiar código', 'chat-code__copy');
      copy.addEventListener('click', () => copyText(codeLines.join('\n')));

      header.append(language, copy);

      const pre = document.createElement('pre');
      const code = document.createElement('code');
      if (codeLanguage) code.className = 'language-' + codeLanguage;
      code.textContent = codeLines.join('\n');
      pre.appendChild(code);
      block.append(header, pre);
      fragment.appendChild(block);
    }

    for (const line of lines) {
      const fence = line.match(/^\s*```+\s*(.*?)\s*$/);

      if (fence) {
        flushParagraph();
        flushList();

        if (codeLines === null) {
          codeLines = [];
          codeLanguage = (fence[1] || '').split(/\s+/)[0].toLowerCase();
        } else {
          appendCode();
          codeLines = null;
          codeLanguage = '';
        }
        continue;
      }

      if (codeLines !== null) {
        codeLines.push(line);
        continue;
      }

      if (!line.trim()) {
        flushParagraph();
        flushList();
        continue;
      }

      const heading = line.match(/^(#{1,3})\s+(.+)$/);
      if (heading) {
        flushParagraph();
        flushList();
        const h = document.createElement('h' + heading[1].length);
        appendInline(h, heading[2]);
        fragment.appendChild(h);
        continue;
      }

      if (/^\s*[-*]\s+/.test(line)) {
        flushParagraph();
        if (!list || list.tagName !== 'UL') {
          flushList();
          list = document.createElement('ul');
        }
        const li = document.createElement('li');
        appendInline(li, line.replace(/^\s*[-*]\s+/, ''));
        list.appendChild(li);
        continue;
      }

      if (/^\s*\d+\.\s+/.test(line)) {
        flushParagraph();
        if (!list || list.tagName !== 'OL') {
          flushList();
          list = document.createElement('ol');
        }
        const li = document.createElement('li');
        appendInline(li, line.replace(/^\s*\d+\.\s+/, ''));
        list.appendChild(li);
        continue;
      }

      flushList();
      paragraph.push(line.trim());
    }

    flushParagraph();
    flushList();

    if (codeLines !== null) appendCode();

    container.replaceChildren(fragment);
  }

  function addActions(message, kind, text) {
    if (kind === 'note') return;

    const actions = document.createElement('div');
    actions.className = 'chat-msg__actions';

    const copy = iconButton('copy', 'Copiar mensaje');
    copy.addEventListener('click', () => copyText(message.dataset.text || text));
    actions.appendChild(copy);

    if (kind === 'user') {
      const edit = iconButton('edit', 'Editar mensaje');
      edit.addEventListener('click', () => {
        if (input) {
          input.value = message.dataset.text || text;
          input.focus();
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }
      });
      actions.appendChild(edit);
    } else if (kind === 'ai') {
      ['up', 'down'].forEach((direction) => {
        const button = iconButton(direction, direction === 'up' ? 'Buena respuesta' : 'No me ayudó');
        button.addEventListener('click', () => {
          actions.querySelectorAll('.is-selected').forEach(el => el.classList.remove('is-selected'));
          button.classList.add('is-selected');
          window.eventBus?.emit('chat:feedback', {
            direction,
            message: message.dataset.text || text
          });
        });
        actions.appendChild(button);
      });
    }

    message.appendChild(actions);
  }

  function addMessage(kind, text) {
    if (!streamEl) return null;

    const message = document.createElement('article');
    message.className = 'chat-message chat-message--' + kind;
    message.dataset.text = text || '';

    const bubble = document.createElement('div');
    bubble.className = 'chat-msg__bubble';

    if (kind === 'ai' && text) {
      renderMarkdown(bubble, text);
    } else {
      bubble.textContent = text || '';
    }

    message.appendChild(bubble);
    addActions(message, kind, text || '');

    streamEl.appendChild(message);
    scrollToBottom();
    return message;
  }

  let scrollScheduled = false;

  function scrollToBottom() {
    if (!streamEl || scrollScheduled) return;
    scrollScheduled = true;

    requestAnimationFrame(() => {
      scrollScheduled = false;
      streamEl.scrollTo({
        top: streamEl.scrollHeight,
        behavior: 'smooth'
      });
    });
  }

  function appendToken(text) {
    if (!streamingNode || !text) return;
    streamingNode.textContent += text;
    scrollToBottom();
  }

  function setTyping(node) {
    if (!node) return;
    node.classList.add('is-streaming');

    const bubble = node.querySelector('.chat-msg__bubble');
    const caret = document.createElement('span');
    caret.className = 'caret';
    caret.setAttribute('aria-hidden', 'true');
    bubble?.appendChild(caret);
  }

  function clearTyping(node) {
    if (!node) return;
    node.classList.remove('is-streaming');
    node.querySelector('.caret')?.remove();
  }

  function chatStorageKey() {
    return activeUserId && activeProjectId
      ? `numination-coder-active-chat:${activeUserId}:${activeProjectId}`
      : null;
  }

  function persistActiveChat() {
    const key = chatStorageKey();
    if (!key) return;
    try {
      if (activeChatId) localStorage.setItem(key, activeChatId);
      else localStorage.removeItem(key);
    } catch (_) {}
  }

  async function requestJson(url, options = {}) {
    const response = await window.fetch(url, Object.assign({
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json' }
    }, options));
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Error HTTP ${response.status}`);
    return data;
  }

  function setConversationOptions(items, selectedId) {
    if (!conversationSelect) return;
    const options = [new Option('Nueva conversación', '')];
    items.forEach((chat) => {
      const label = String(chat.title || 'Conversación').trim().slice(0, 72) || 'Conversación';
      const date = chat.updatedAt ? new Date(chat.updatedAt) : null;
      const suffix = date && !Number.isNaN(date.getTime())
        ? ` · ${date.toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })}` : '';
      options.push(new Option(label + suffix, String(chat.id)));
    });
    conversationSelect.replaceChildren(...options);
    conversationSelect.value = selectedId || '';
  }

  function showEmptyConversation() {
    streamEl?.replaceChildren();
    addMessage('note', 'Describe qué quieres construir o qué cambio necesitas en tu proyecto.');
  }

  function normalizeMessage(message) {
    if (!message || typeof message !== 'object') return null;
    const role = String(message.role || '').toLowerCase();
    const content = typeof message.content === 'string' ? message.content : '';
    if (!content.trim()) return null;
    if (role === 'user') return { role: 'user', content };
    if (role === 'assistant' || role === 'ai' || role === 'coder') return { role: 'assistant', content };
    return null;
  }

  async function loadConversation(chatId) {
    if (!chatId || !streamEl) return false;
    loadingConversation = true;
    if (input) input.disabled = true;
    try {
      const data = await requestJson('/api/chats/' + encodeURIComponent(chatId));
      const messages = Array.isArray(data.messages)
        ? data.messages
        : (Array.isArray(data.chat?.messages) ? data.chat.messages : []);
      const normalized = messages.map(normalizeMessage).filter(Boolean);
      streamEl.replaceChildren();
      history.length = 0;
      normalized.forEach((message) => {
        addMessage(message.role === 'user' ? 'user' : 'ai', message.content);
        history.push(message);
      });
      while (history.length > MAX_HISTORY) history.shift();
      if (!normalized.length) showEmptyConversation();
      activeChatId = String(chatId);
      persistActiveChat();
      if (conversationSelect) conversationSelect.value = activeChatId;
      scrollToBottom();
      return true;
    } catch (error) {
      console.error('[agent-chat] no se pudo cargar el historial:', error);
      window.NuminToast?.error?.('No se pudo cargar esta conversación: ' + error.message);
      return false;
    } finally {
      loadingConversation = false;
      if (input) input.disabled = busy;
    }
  }

  async function initializeConversationHistory() {
    try {
      const session = await window.NuminationAuth?.getSession?.();
      activeUserId = session?.user?.id || null;
      if (!activeUserId) {
        showEmptyConversation();
        return;
      }

      const route = window.location.pathname.match(/^\/c\/([^/]+)\/?$/);
      const routeProjectId = route ? decodeURIComponent(route[1]) : null;
      if (routeProjectId) activeProjectId = routeProjectId;
      if (!activeProjectId) {
        try { activeProjectId = localStorage.getItem('numination-prod-coder-project:' + activeUserId); } catch (_) {}
      }

      const data = await requestJson('/api/chats');
      const allChats = Array.isArray(data.chats) ? data.chats : [];
      const coderChats = allChats.filter((chat) =>
        chat && chat.mode === 'coder' && chat.isGhost !== true && typeof chat.id === 'string'
      );

      if (!activeProjectId && coderChats.length) {
        activeProjectId = coderChats.find((chat) => chat.projectId)?.projectId || null;
      }
      conversations = activeProjectId
        ? coderChats.filter((chat) => chat.projectId === activeProjectId)
        : coderChats;

      const storageKey = chatStorageKey();
      let savedChatId = null;
      try { savedChatId = storageKey ? localStorage.getItem(storageKey) : null; } catch (_) {}
      const selected = conversations.find((chat) => chat.id === savedChatId)
        || conversations[0]
        || null;
      setConversationOptions(conversations, selected?.id || '');

      if (selected) {
        await loadConversation(selected.id);
      } else {
        activeChatId = null;
        persistActiveChat();
        showEmptyConversation();
      }
    } catch (error) {
      console.error('[agent-chat] error inicializando historial:', error);
      showEmptyConversation();
      if (error?.status !== 401) {
        window.NuminToast?.error?.('No se pudo cargar el historial de Coder. ' + (error.message || ''));
      }
    }
  }

  async function refreshConversationList(preferredId) {
    try {
      const data = await requestJson('/api/chats');
      const chats = (Array.isArray(data.chats) ? data.chats : []).filter((chat) =>
        chat && chat.mode === 'coder' && chat.isGhost !== true &&
        (!activeProjectId || chat.projectId === activeProjectId)
      );
      conversations = chats;
      setConversationOptions(chats, preferredId || activeChatId || '');
    } catch (error) {
      console.warn('[agent-chat] no se pudo actualizar lista de chats:', error);
    }
  }

  function startNewConversation() {
    if (busy || loadingConversation) return;
    activeChatId = null;
    history.length = 0;
    persistActiveChat();
    setConversationOptions(conversations, '');
    showEmptyConversation();
    input?.focus();
  }

  conversationSelect?.addEventListener('change', () => {
    const id = conversationSelect.value;
    if (!id) {
      startNewConversation();
      return;
    }
    if (!busy) loadConversation(id);
  });

  newChatButton?.addEventListener('click', startNewConversation);

  function readEditor() {
    const code = window.EditorState?.getValue?.() ?? '';
    const file = window.EditorState?.getActiveFile?.() ?? null;

    const route = window.location.pathname.match(/^\/c\/([^/]+)\/?$/);
    const projectId = route
      ? decodeURIComponent(route[1])
      : (window.NuminationCoderRoute?.projectId || activeProjectId || null);

    return {
      code: typeof code === 'string' ? code : '',
      filePath: file?.path || 'index.js',
      language: file?.language || window.EditorState?.getLanguage?.() || 'javascript',
      projectId
    };
  }

  function trimHistory() {
    while (history.length > MAX_HISTORY) history.shift();
  }

  function toggleBusy(value) {
    busy = value;

    if (input) input.disabled = value;
    if (sendBtn) {
      sendBtn.disabled = false;
      sendBtn.classList.toggle('is-stop', value);
      sendBtn.setAttribute('aria-label', value ? 'Detener generación' : 'Enviar mensaje');
      sendBtn.title = value ? 'Detener generación' : 'Enviar mensaje';
      sendBtn.innerHTML = value
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    }

    if (toolsToggle) toolsToggle.disabled = value;
  }

  function renderAttachments() {
    if (!attachmentList) return;

    attachmentList.replaceChildren();
    attachmentList.hidden = pendingAttachments.length === 0;

    pendingAttachments.forEach((file, index) => {
      const chip = document.createElement('span');
      chip.className = 'chat-attachment';

      const name = document.createElement('span');
      name.textContent = file.name;

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', 'Quitar ' + file.name);
      remove.addEventListener('click', () => {
        pendingAttachments.splice(index, 1);
        renderAttachments();
      });

      chip.append(name, remove);
      attachmentList.appendChild(chip);
    });
  }

  async function loadAttachments(files) {
    const allowed = /\.(txt|md|json|csv|js|jsx|ts|tsx|py|html|css|scss|svg|xml|yaml|yml|sql|sh|dart|java|kt|go|rs|swift|toml)$/i;

    for (const file of Array.from(files || [])) {
      if (!allowed.test(file.name)) {
        window.NuminToast?.info?.('Tipo de archivo no admitido: ' + file.name);
        continue;
      }

      if (file.size > 1024 * 1024) {
        window.NuminToast?.info?.('El archivo supera 1 MB: ' + file.name);
        continue;
      }

      try {
        const content = await file.text();
        if (content.length > 100000) {
          window.NuminToast?.info?.('El archivo es demasiado grande para adjuntarlo.');
          continue;
        }

        pendingAttachments.push({
          name: file.name,
          content
        });
      } catch (_) {
        window.NuminToast?.error?.('No se pudo leer ' + file.name);
      }
    }

    renderAttachments();
  }

  async function sendMessage(prompt) {
    if (loadingConversation) {
      window.NuminToast?.info?.('Espera a que cargue la conversación.');
      return;
    }
    if (busy) {
      activeStream?.abort();
      return;
    }

    const editor = readEditor();
    const attachments = pendingAttachments.splice(0);
    renderAttachments();

    if (!prompt.trim() && !attachments.length) return;

    const actualPrompt = prompt.trim() ||
      'Revisa los archivos adjuntos y dime qué cambios recomiendas.';

    toggleBusy(true);

    addMessage('user', actualPrompt);
    history.push({ role: 'user', content: actualPrompt });
    trimHistory();

    const aiNode = addMessage('ai', '');
    streamingNode = aiNode.querySelector('.chat-msg__bubble');
    setTyping(aiNode);

    const controller = new AbortController();
    activeStream = controller;

    let raw = '';
    let provider = null;
    let streamFailure = '';

    try {
      await window.NumAPI.stream('/api/coder/chat', {
        body: {
          prompt: actualPrompt,
          code: editor.code,
          filePath: editor.filePath,
          language: editor.language,
          projectId: editor.projectId || activeProjectId,
          chatId: activeChatId,
          overthink: overthinkInput?.checked === true,
          attachments
        },
        signal: controller.signal,
        onEvent: (evt) => {
          if (!evt || typeof evt !== 'object') return;

          switch (evt.type) {
            case 'meta':
              window.eventBus?.emit('chat:meta', evt);
              break;

            case 'token':
              raw += evt.text || '';
              appendToken(evt.text || '');
              window.eventBus?.emit('chat:stream', { text: evt.text || '' });
              break;

            case 'done':
              provider = evt.provider || null;
              if (evt.chatId) {
                activeChatId = String(evt.chatId);
                if (evt.projectId) activeProjectId = String(evt.projectId);
                persistActiveChat();
                refreshConversationList(activeChatId);
              }
              window.eventBus?.emit('chat:done', {
                provider,
                tokens: evt.tokens,
                changedFiles: evt.changedFiles || []
              });
              break;

            case 'error':
              streamFailure = evt.message || 'Error del modelo.';
              window.eventBus?.emit('chat:error', { message: streamFailure });
              window.NuminToast?.error?.(streamFailure);
              break;
          }
        },
        onError: (error) => {
          streamFailure = error?.message || 'Error de conexión.';
          console.error('[agent-chat] stream error:', error);
          window.eventBus?.emit('chat:error', {
            message: streamFailure
          });
        }
      });

    } catch (error) {
      if (error?.name !== 'AbortError') {
        streamFailure = error?.message || 'No se pudo conectar con Numi.';
        console.error('[agent-chat] fallo:', error);
        window.NuminToast?.error?.(streamFailure);
      }
    } finally {
      clearTyping(aiNode);

      const bubble = aiNode.querySelector('.chat-msg__bubble');

      if (!raw.trim()) {
        const emptyMessage = controller.signal.aborted
          ? 'Generación detenida.'
          : streamFailure || 'El modelo terminó sin devolver texto.';
        bubble.textContent = emptyMessage;
        aiNode.dataset.text = bubble.textContent;
      } else {
        aiNode.dataset.text = raw;
        renderMarkdown(bubble, raw);
        history.push({ role: 'assistant', content: raw.slice(0, 3000) });
        trimHistory();
      }

      if (window.DiffViewer?.parseAiResponse) {
        const parsed = window.DiffViewer.parseAiResponse(raw);

        if (parsed?.code?.trim()) {
          if (editor.code.trim() !== parsed.code.trim()) {
            window.DiffViewer.open({
              original: editor.code,
              next: parsed.code,
              filePath: editor.filePath,
              language: parsed.language || editor.language
            });
          } else {
            window.NuminToast?.info?.('La IA devolvió el mismo código.');
          }
        }
      }

      const oldActions = aiNode.querySelector('.chat-msg__actions');
      oldActions?.remove();
      addActions(aiNode, 'ai', aiNode.dataset.text || '');

      streamingNode = null;
      activeStream = null;
      toggleBusy(false);

      window.eventBus?.emit('chat:finished', { provider });
      scrollToBottom();
      input?.focus();
    }
  }

  form?.addEventListener('submit', (event) => {
    event.preventDefault();

    if (busy) {
      activeStream?.abort();
      return;
    }

    const prompt = input?.value || '';
    if (!prompt.trim() && !pendingAttachments.length) return;

    if (input) {
      input.value = '';
      input.style.height = 'auto';
    }

    sendMessage(prompt);
  });

  input?.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 150) + 'px';
  });

  input?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      form?.requestSubmit();
    }
  });

  toolsToggle?.addEventListener('click', () => {
    const open = toolsPanel.hidden;
    toolsPanel.hidden = !open;
    toolsToggle.setAttribute('aria-expanded', String(open));
    toolsToggle.classList.toggle('is-active', open);
  });

  attachBtn?.addEventListener('click', () => fileInput?.click());

  fileInput?.addEventListener('change', async () => {
    await loadAttachments(fileInput.files);
    fileInput.value = '';
  });

  if (sendBtn) {
    sendBtn.addEventListener('click', (event) => {
      if (busy) {
        event.preventDefault();
        event.stopPropagation();
        activeStream?.abort();
      }
    });
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    if (micBtn) micBtn.hidden = true;
  } else {
    recognition = new SpeechRecognition();
    recognition.lang = 'es-CO';
    recognition.interimResults = true;

    recognition.addEventListener('result', (event) => {
      let spoken = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) spoken += event.results[i][0].transcript;
      }

      if (spoken && input) {
        input.value = (input.value.trim() + ' ' + spoken).trim();
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });

    micBtn?.addEventListener('click', () => {
      try {
        recognition.start();
        micBtn.classList.add('is-active');
      } catch (_) {
        recognition.stop();
      }
    });

    recognition.addEventListener('end', () => micBtn?.classList.remove('is-active'));
    recognition.addEventListener('error', () => micBtn?.classList.remove('is-active'));
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activeStream) activeStream.abort();
  });

  initializeConversationHistory();

  window.AgentChat = {
    send: sendMessage,
    readEditor,
    history,
    isBusy: () => busy,
    abort: () => activeStream?.abort(),
    loadConversation,
    newConversation: startNewConversation
  };

  window.agentChat = window.AgentChat;
})();
