"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu,
  Plus,
  Folder,
  Users,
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
  "Busca un libro",
  "Explícame un concepto",
  "Planea mi semana",
  "Mejora este texto",
  "Revisa mi código",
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
    setError("");
    try {
      const list = await listChats();
      setChats(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar los chats");
    } finally {
      setLoadingChats(false);
    }
  }, []);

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
      const msgs = await listMessages(id);
      setMessages(msgs);
    } catch (e) {
      setMessages([]);
      setError(e instanceof Error ? e.message : "No se pudieron cargar mensajes");
    }
  }

  async function onNewChat() {
    setError("");
    try {
      const chat = await createChat();
      setChats((prev) => [chat, ...prev]);
      setActiveId(chat.id);
      setMessages([]);
      setSidebarOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo crear el chat");
    }
  }

  async function onSend(text?: string) {
    const content = (text ?? input).trim();
    if (!content || sending) return;

    setSending(true);
    setError("");
    setInput("");

    try {
      let chatId = activeId;
      if (!chatId) {
        const chat = await createChat(content.slice(0, 60));
        chatId = chat.id;
        setActiveId(chatId);
        setChats((prev) => [chat, ...prev]);
      }

      setMessages((prev) => [
        ...prev,
        { id: `tmp-${Date.now()}`, role: "user", content },
      ]);

      const res = await sendMessage(chatId, content);
      if (res.messages) {
        setMessages(res.messages);
      } else {
        const next: ChatMessage[] = [];
        if (res.user) next.push(res.user);
        if (res.assistant) next.push(res.assistant);
        if (next.length) {
          setMessages((prev) => {
            const withoutTmp = prev.filter((m) => !m.id.startsWith("tmp-"));
            return [...withoutTmp, ...next];
          });
        } else {
          const msgs = await listMessages(chatId);
          setMessages(msgs);
        }
      }
      void refreshChats();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo enviar el mensaje");
    } finally {
      setSending(false);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/auth/login");
  }

  const title = useMemo(() => {
    if (!activeId) return null;
    return chats.find((c) => c.id === activeId)?.title || "Chat";
  }, [activeId, chats]);

  if (!ready) {
    return (
      <div className={styles.page} style={{ alignItems: "center", justifyContent: "center" }}>
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {sidebarOpen && (
        <div className={styles.backdrop} onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ""}`}>
        <div className={styles.sidebarHead}>
          <Link href="/" className={styles.brand}>
            Numination
          </Link>
        </div>

        <button type="button" className={styles.newChat} onClick={onNewChat}>
          <Plus size={16} /> Nuevo chat
        </button>

        <nav className={styles.nav}>
          <Link href="/chat"><Folder size={16} /> Proyectos</Link>
          <Link href="/chat"><Users size={16} /> Chats compartidos</Link>
          <Link href="/chat"><Paperclip size={16} /> Artefactos</Link>
          <Link href="/chat"><Plug size={16} /> Conectores</Link>
          <Link href="/chat"><Bell size={16} /> Notificaciones</Link>
          <Link href="/chat"><Coins size={16} /> Créditos</Link>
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
          <div>{email}</div>
          <button type="button" className={styles.menuBtn} onClick={logout} title="Salir">
            <LogOut size={16} /> Salir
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
          <span style={{ marginRight: "auto", fontWeight: 600 }}>{title}</span>
        </div>

        <div className={styles.content}>
          {error && (
            <p className={styles.emptyHint} style={{ color: "#b91c1c" }}>
              {error}
            </p>
          )}

          {messages.length === 0 && !sending ? (
            <>
              <h1 className={styles.heroTitle}>¿Qué tienes en mente?</h1>
              <p className={styles.heroSub}>
                Pregunta, explora una idea o empieza algo nuevo.
              </p>
              <div className={styles.chips}>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={styles.chip}
                    onClick={() => void onSend(s)}
                  >
                    {s}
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
              placeholder="Escribe un mensaje…"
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
              onClick={() => onSend()}
              aria-label="Enviar"
            >
              {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
