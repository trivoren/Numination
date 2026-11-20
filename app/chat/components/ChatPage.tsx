"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import ReactMarkdown from "react-markdown";
import {
  Lightbulb,
  Rocket,
  ArrowUp,
  Plus,
  StopCircle,
} from "lucide-react";
import Image from "next/image";
import { fetchWithTimeout } from "@/lib/fetchWithTimeout";
import { useChat } from "@/app/chat/components/ChatContext";
import BrandLogo from "./BrandLogo";

type Message = {
  id: string;
  chat_id?: string;
  role: "user" | "assistant" | "ai";
  content: string;
  created_at?: string;
};

type ChatData = {
  id: string;
  title?: string | null;
  messages?: Message[];
};

const QUICK_ACTIONS = [
  { label: "Explicar un concepto", icon: Lightbulb },
  { label: "Planificar un proyecto", icon: Rocket },
] as const;

function initialsOf(name?: string | null): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function ChatPage() {
  const router = useRouter();
  const pathname = usePathname();
  const chatId = pathname.split("/").pop() || "nuevo";
  const isNewChat = chatId === "nuevo" || chatId === "chat";
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [abortController, setAbortController] = useState<AbortController | null>(null);
  const { user } = useChat();

  /* ─── Cargar chat existente ─── */
  useEffect(() => {
    if (isNewChat) {
      setMessages([]);
      setError(null);
      return;
    }
    (async () => {
      try {
        const res = await fetchWithTimeout(
          `/api/chats/${encodeURIComponent(chatId)}`,
          { method: "GET", headers: { Accept: "application/json" } },
          5000
        );
        if (!res.ok) throw new Error("No se pudo cargar el chat");
        const data = (await res.json().catch(() => ({}))) as ChatData;
        const list = Array.isArray(data.messages) ? data.messages : [];
        setMessages(list);
        setError(null);
      } catch {
        setError("No se pudieron cargar los mensajes de este chat.");
      }
    })();
  }, [chatId, isNewChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  /* ─── Enviar mensaje (SSE) ─── */
  const handleSend = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const text = inputValue.trim();
      if (!text || isStreaming) return;

      setError(null);
      const userMessage: Message = {
        id: `msg-${Date.now()}`,
        role: "user",
        content: text,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMessage]);
      setInputValue("");
      setIsStreaming(true);

      /* Si es un chat nuevo, crearlo primero en la base de datos */
      let targetChatId = isNewChat ? null : chatId;
      if (isNewChat) {
        try {
          const res = await fetchWithTimeout("/api/chats", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({ title: "Nuevo chat" }),
          }, 5000);
          if (!res.ok) throw new Error("No se pudo crear el chat");
          const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
          const chat = (data.chat || data) as { id?: string } | undefined;
          const id = chat?.id;
          if (id) {
            targetChatId = id;
            router.push(`/chat/${id}`);
          }
        } catch {
          // Si falla la creación, se sigue con chatId null (modo sin persistencia)
        }
      }

      const controller = new AbortController();
      setAbortController(controller);

      let assistantId = `msg-${Date.now()}-a`;
      let assistantContent = "";

      try {
        const res = await fetchWithTimeout("/api/chat/stream", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "text/event-stream",
          },
          body: JSON.stringify({
            prompt: text,
            message: text,
            role: "general",
            chatId: targetChatId,
            history: messages
              .slice(-10)
              .map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content })),
          }),
        }, 10000);

        if (!res.ok || !res.body) {
          const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
          throw new Error(
            (data.error || data.message || "Error en el streaming") as string
          );
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        setMessages((prev) => [
          ...prev,
          { id: assistantId, role: "assistant", content: "", created_at: new Date().toISOString() },
        ]);

        while (true) {
          if (controller.signal.aborted) {
            reader.cancel();
            break;
          }
          const result = await reader.read();
          if (result.done) break;
          buffer += decoder.decode(result.value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const payload = line.slice(6).trim();
              if (payload === "[DONE]") continue;
              try {
                const parsed = JSON.parse(payload);
                const delta =
                  typeof parsed === "string"
                    ? parsed
                    : parsed.delta ?? parsed.content ?? parsed.text ?? "";
                if (typeof delta === "string" && delta) {
                  assistantContent += delta;
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantId ? { ...m, content: assistantContent } : m
                    )
                  );
                }
              } catch {
                // Ignora fragmentos que no sean JSON válido.
              }
            }
          }
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: assistantContent || "(sin respuesta)" }
              : m
          )
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Error de conexión al enviar el mensaje."
        );
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
      } finally {
        setIsStreaming(false);
        setAbortController(null);
        scrollToBottom();
      }
    },
    [inputValue, isStreaming, chatId, isNewChat, messages, router, scrollToBottom]
  );

  const handleStop = useCallback(() => {
    if (abortController) {
      abortController.abort();
      setAbortController(null);
      setIsStreaming(false);
    }
  }, [abortController]);

  const handleQuickAction = (label: string) => {
    setInputValue(label);
  };

  /* ─── Estado vacío ─── */
  const renderEmptyState = () => (
    <div className="flex-1 flex flex-col items-center justify-center px-8">
      <div className="mb-8">
        <BrandLogo size={96} className="drop-shadow-sm" />
      </div>
      <h1 className="text-3xl font-bold text-gray-900 mb-3 tracking-tight">
        ¿Qué vamos a resolver hoy?
      </h1>
      <p className="text-gray-500 mb-10 text-center max-w-lg text-lg leading-relaxed">
        Escribe una pregunta o empieza con una idea.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
        {QUICK_ACTIONS.map(({ label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            onClick={() => handleQuickAction(label)}
            className="flex-1 flex items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-5 py-3 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 hover:border-gray-300 hover:text-gray-900 transition-all active:scale-[0.98]"
          >
            <Icon className="w-4 h-4 text-[#8b5cf6]" /> {label}
          </button>
        ))}
      </div>
    </div>
  );

  /* ─── Área de mensajes ─── */
  const renderMessages = () => (
    <div className="flex-1 overflow-y-auto p-6 md:p-8">
      {error && (
        <div
          className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {error}
          {isStreaming && (
            <button
              type="button"
              onClick={handleStop}
              className="ml-3 text-xs text-red-600 underline underline-offset-2 hover:text-red-800"
            >
              Detener
            </button>
          )}
        </div>
      )}
      <div className="space-y-5">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          const isAssistant = msg.role === "assistant" || msg.role === "ai";
          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-[80%] ${isUser ? "ml-auto flex-col-reverse" : "mr-auto"}`}
            >
              {isAssistant && (
                <Image
                  src="/logo.png"
                  alt="Numination"
                  width={24}
                  height={24}
                  className="w-6 h-6 rounded-full shrink-0"
                />
              )}
              <div className="rounded-2xl px-4 py-3 text-sm leading-relaxed break-words shadow-sm">
                {isUser ? (
                  <>
                    {msg.content}
                    {isStreaming && (
                      <span className="animate-pulse text-blue-600 font-mono"> ▋</span>
                    )}
                  </>
                ) : (
                  <div className="!text-gray-700">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                )}
              </div>
              {isUser && (
                <AvatarInitial name={user?.name ?? null} size={24} />
              )}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );

  /* ─── Barra de entrada (fija abajo) ─── */
  const renderInput = () => (
    <form onSubmit={handleSend} className="sticky bottom-0 z-50 w-full bg-[#f8fafc]/80 backdrop-blur-sm border-t border-gray-200 pt-3 pb-6">
      <div className="mx-auto max-w-3xl w-full px-4">
        <div className="flex items-end gap-2 rounded-full border border-gray-300 bg-white shadow-sm p-2">
          <button
            type="button"
            aria-label="Abrir panel de herramientas"
            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
          <textarea
            id="chat-input"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Escribe tu mensaje…"
            rows={1}
            suppressHydrationWarning
            style={{ maxHeight: "96px" }}
            className="flex-1 resize-none border-none bg-transparent focus:ring-0 focus-visible:outline-none px-2 py-1.5 text-sm text-gray-800 placeholder:text-gray-400 min-h-[20px] max-h-[96px] overflow-y-auto"
            disabled={isStreaming}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                const form = e.currentTarget.form;
                if (form) form.requestSubmit?.();
              }
            }}
          />
          {isStreaming ? (
            <button
              type="button"
              onClick={handleStop}
              aria-label="Detener"
              disabled={isStreaming}
              className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 hover:bg-red-200 disabled:opacity-50 transition-colors"
            >
              <StopCircle className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!inputValue.trim() || isStreaming}
              className="w-8 h-8 rounded-full bg-[#1e293b] flex items-center justify-center text-[#ffffff] disabled:opacity-40 disabled:pointer-events-none hover:bg-[#0f172a] transition-colors active:scale-95"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </form>
  );

  return (
    <div className="flex flex-col h-full w-full bg-[#f8fafc] relative">
      <button
        type="button"
        aria-label="Privacidad / bloquear pantalla"
        className="absolute top-4 right-4 w-9 h-9 rounded-xl border border-gray-200 bg-white shadow-sm flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-colors"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="10" height="8" rx="2" />
          <path d="M8 3v2" />
        </svg>
      </button>
      {messages.length === 0 && !isStreaming && !error ? renderEmptyState() : renderMessages()}
      {renderInput()}
    </div>
  );
}

function AvatarInitial({ name, size = 24 }: { name?: string | null; size?: number }) {
  const initial = name ? initialsOf(name) : "N";
  return (
    <div
      className={`w-${Math.floor(size / 4)} h-${Math.floor(size / 4)} rounded-full flex items-center justify-center shrink-0 text-[#ffffff] font-medium`}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.5),
        background:
          "linear-gradient(135deg, #8b5cf6 0%, #2563eb 60%, #1e293b 100%)",
      }}
    >
      {initial}
    </div>
  );
}
