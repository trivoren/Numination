"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu,
  Plus,
  Folder,
  Paperclip,
  Plug,
  Bell,
  Coins,
  Send,
  LogOut,
  Loader2,
} from "lucide-react";
import { supabase } from "../shared/lib/supabase";
import {
  createChat,
  listChats,
  listMessages,
  sendMessage,
  type ChatMessage,
  type ChatSummary,
} from "./lib/api";
import styles from "./chat.module.css";

const SUGGESTIONS = [
  {
    title: "Explicar un concepto",
    desc: "Desglosa temas complejos de forma clara",
  },
  {
    title: "Planificar un proyecto",
    desc: "Estructura fases, metas y entregables",
  },
  {
    title: "Redactar un correo",
    desc: "Crea mensajes profesionales al instante",
  },
  {
    title: "Resumir un texto",
    desc: "Extrae las ideas clave en segundos",
  },
];

export function ChatApp() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loadingChats, setLoadingChats] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.replace("/auth/login?next=/chat");
        return;
      }
      setEmail(data.session.user.email ?? null);
      setReady(true);
    });
  }, [router]);

  const refreshChats = useCallback(async () => {
    setLoadingChats(true);
    try {
      const list = await listChats();
      setChats(list);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Error cargando chats";
      if (msg === "UNAUTHENTICATED") {
        router.replace("/auth/login?next=/chat");
        return;
      }
      setError(msg);
    } finally {
      setLoadingChats(false);
    }
  }, [router]);

  useEffect(() => {
    if (ready) void refreshChats();
  }, [ready, refreshChats]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  async function openChat(id: string) {
    setActiveId(id);
    setSidebarOpen(false);
    setError("");
    try {
      setMessages(await listMessages(id));
    } catch (e) {
      setMessages([]);
      setError(e instanceof Error ? e.message : "No se pudieron cargar mensajes");
    }
  }

  async function onNewChat() {
    setActiveId(null);
    setMessages([]);
    setError("");
    setSidebarOpen(false);
  }

  async function onSend(text?: string) {
    const content = (text ?? input).trim();
    if (!content || sending) return;

    setSending(true);
    setError("");
    setInput("");

    // Optimistic UI: no salir de la pantalla
    setMessages((prev) => [
      ...prev,
      { id: `tmp-user-${Date.now()}`, role: "user", content },
    ]);

    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        setError("Tu sesión expiró. Vuelve a iniciar sesión.");
        setSending(false);
        return;
      }

      let chatId = activeId;
      if (!chatId) {
        const chat = await createChat(content.slice(0, 60));
        chatId = chat.id;
        setActiveId(chatId);
        setChats((prev) => [chat, ...prev]);
      }

      const res = await sendMessage(chatId, content);
      if (res.messages) {
        setMessages(res.messages);
      } else {
        const msgs = await listMessages(chatId);
        setMessages(msgs);
      }
      void refreshChats();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "No se pudo enviar";
      if (msg === "UNAUTHENTICATED") {
        setError("Tu sesión expiró. Vuelve a iniciar sesión.");
      } else {
        setError(msg);
      }
    } finally {
      setSending(false);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/auth/login");
  }

  if (!ready) {
    return (
      <div className={styles.page} style={{ alignItems: "center", justifyContent: "center" }}>
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  const showHero = messages.length === 0 && !sending;

  return (
    <div className={styles.page}>
      {sidebarOpen && (
        <div className={styles.backdrop} onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ""}`}>
        <div className={styles.sidebarHead}>
          <Link href="/" className={styles.brand}>
            Numination.
          </Link>
        </div>

        <button type="button" className={styles.newChat} onClick={onNewChat}>
          <Plus size={16} /> Nuevo chat
        </button>

        <nav className={styles.nav}>
          <Link href="/chat"><Folder size={16} /> Proyectos</Link>
          <Link href="/chat"><Paperclip size={16} /> Artefactos</Link>
          <Link href="/chat"><Plug size={16} /> Conectores</Link>
          <Link href="/chat"><Bell size={16} /> Notificaciones</Link>
          <Link href="/chat">
            <Coins size={16} /> Créditos
            <span className={styles.credits}>—</span>
          </Link>
        </nav>

        <div className={styles.sectionLabel}>Chats</div>
        <div className={styles.chatList}>
          {loadingChats && <p className={styles.emptyHint}>Cargando…</p>}
          {!loadingChats && chats.length === 0 && (
            <p className={styles.emptyHint}>Aún no hay conversaciones</p>
          )}
          {chats.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`${styles.chatItem} ${c.id === activeId ? styles.chatItemActive : ""}`}
              onClick={() => openChat(c.id)}
            >
              {c.title || "Sin título"}
            </button>
          ))}
        </div>

        <div className={styles.userBox}>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{email}</span>
          <button type="button" className={styles.menuBtn} onClick={logout} title="Salir">
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <section className={styles.main}>
        <div className={styles.topbar}>
          <button
            type="button"
            className={`${styles.menuBtn} ${styles.desktopHide}`}
            onClick={() => setSidebarOpen(true)}
            aria-label="Menú"
          >
            <Menu size={20} />
          </button>
        </div>

        <div className={styles.content}>
          {error && (
            <p className={styles.emptyHint} style={{ color: "#b91c1c" }}>
              {error}{" "}
              {error.includes("sesión") && (
                <Link href="/auth/login?next=/chat" style={{ color: "var(--accent)" }}>
                  Iniciar sesión
                </Link>
              )}
            </p>
          )}

          {showHero ? (
            <>
              <div className={styles.logoMark}>N</div>
              <h1 className={styles.heroTitle}>¿Qué vamos a resolver hoy?</h1>
              <p className={styles.heroSub}>
                Escribe una pregunta o empieza con una de estas ideas rápidas.
              </p>
              <div className={styles.chips}>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.title}
                    type="button"
                    className={styles.chip}
                    onClick={() => void onSend(s.title)}
                  >
                    <strong>{s.title}</strong>
                    <span>{s.desc}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className={styles.messages}>
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={m.role === "user" ? styles.msgUser : styles.msgAi}
                >
                  {m.content}
                </div>
              ))}
              {sending && <div className={styles.msgAi}>Pensando…</div>}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <div className={styles.composerWrap}>
          <div className={styles.composer}>
            <textarea
              rows={1}
              placeholder="Escribe tu mensaje…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void onSend();
                }
              }}
            />
            <button
              type="button"
              className={styles.send}
              disabled={sending || !input.trim()}
              onClick={() => void onSend()}
              aria-label="Enviar"
            >
              {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
          </div>
          <p className={styles.hint}>Enter para enviar · Shift + Enter salto de línea</p>
        </div>
      </section>
    </div>
  );
}
