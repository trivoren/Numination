"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { Send, Mic, MessageCircle, Code } from "lucide-react";
import { fetchWithTimeout } from "@/lib/fetchWithTimeout";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
};

type ChatData = {
  id: string;
  title?: string | null;
  messages?: Message[];
};

const QUICK_ACTIONS = [
  { label: "Escribir código", icon: Code },
  { label: "Explicar un concepto", icon: MessageCircle },
] as const;

export default function ChatPage() {
  const router = useRouter();
  const pathname = usePathname();
  const chatId = pathname.split("/").pop() || "nuevo";
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [abortController, setAbortController] = useState<AbortController | null>(null);

  useEffect(() => {
    if (chatId === "nuevo" || chatId === "chat") {
      setMessages([]);
      setError(null);
      return;
    }
    (async () => {
      try {
        const res = await fetchWithTimeout(`/api/chats/${encodeURIComponent(chatId)}/messages`, {
          method: "GET",
          headers: { Accept: "application/json" },
        }, 5000);
        if (!res.ok) throw new Error("No se pudieron cargar los mensajes");
        const data = (await res.json().catch(() => ({}))) as ChatData;
        const list = Array.isArray(data.messages) ? data.messages : [];
        setMessages(list);
        setError(null);
      } catch {
        setError("No se pudieron cargar los mensajes de este chat.");
      }
    })();
  }, [chatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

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
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMessage]);
      setInputValue("");
      setIsStreaming(true);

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
          body: JSON.stringify({ prompt: text, mode: "chat", chatId }),
        }, 5000);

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
          { id: assistantId, role: "assistant", content: "" },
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
                      m.id === assistantId
                        ? { ...m, content: assistantContent }
                        : m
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
    [inputValue, isStreaming, chatId, scrollToBottom]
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

  return (
    <div className="flex flex-col h-full w-full bg-[#0f1115] text-gray-200">
      {messages.length === 0 && !isStreaming && !error ? (
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <div className="mb-6 inline-flex items-center justify-center rounded-full border border-[#2a2f38] bg-[#161920] px-4 py-2 text-sm font-medium text-blue-400">
            <MessageCircle className="w-4 h-4 mr-2" /> Nuevo chat
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-4">
            ¿Qué vamos a resolver hoy?
          </h1>
          <p className="text-gray-400 mb-8 max-w-xl text-center text-lg">
            No te límites, crea lo que se te ocurra.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
            {QUICK_ACTIONS.map(({ label, icon: Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => handleQuickAction(label)}
                className="flex-1 flex items-center justify-center gap-2 rounded-md border border-[#2a2f38] bg-[#161920] px-4 py-3 text-sm font-medium text-gray-200 hover:bg-[#1f2430] hover:border-blue-500/50 transition-colors"
              >
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          {error && (
            <div
              className="mb-4 rounded-md border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-400"
              role="alert"
            >
              {error}
              {isStreaming && (
                <button
                  type="button"
                  onClick={handleStop}
                  className="ml-3 text-xs text-red-300 underline underline-offset-2 hover:text-red-200"
                >
                  Detener
                </button>
              )}
            </div>
          )}
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[80%] ${
                  msg.role === "user" ? "ml-auto flex-col-reverse" : "mr-auto"
                }`}
              >
                {msg.role === "assistant" ? (
                  <div className="w-6 h-6 rounded-full bg-[#161920] flex items-center justify-center text-xs font-semibold text-blue-400 shrink-0">
                    N
                  </div>
                ) : null}
                <div className="rounded-lg px-4 py-2 text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {msg.role === "user" ? (
                    msg.content
                  ) : (
                    <div className="prose prose-invert sm:prose-lg max-w-none">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  )}
                  {msg.role === "user" && isStreaming && (
                    <span className="animate-pulse text-blue-400"> ▋</span>
                  )}
                </div>
                {msg.role === "user" ? (
                  <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-xs font-semibold text-white shrink-0">
                    U
                  </div>
                ) : null}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
      )}

      <form onSubmit={handleSend} className="sticky bottom-0 z-20 w-full bg-[#0f1115] border-t border-[#2a2f38] backdrop-blur-md pb-2 pt-1">
        <div className="mx-auto max-w-3xl w-full px-4 md:px-6">
          <div className="flex items-end gap-2">
            <button
              type="button"
              aria-label="Abrir panel de herramientas"
              className="w-9 h-9 rounded-lg border border-[#2a2f38] bg-[#161920] flex items-center justify-center text-gray-300 hover:bg-[#1f2430] hover:text-white transition-colors"
            >
              <span className="text-lg font-bold">+</span>
            </button>
            <textarea
              id="chat-input"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Prepárame preguntas para practicar…"
              suppressHydrationWarning
              className="flex-1 resize-none min-h-[40px] max-h-[120px] overflow-hidden rounded-lg border border-[#2a2f38] bg-[#161920] px-4 py-2.5 text-sm text-gray-200 placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 disabled:opacity-60 disabled:cursor-not-allowed"
              disabled={isStreaming}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  const form = e.currentTarget.form;
                  if (form) form.requestSubmit?.();
                }
              }}
            />
            <button
              type="button"
              aria-label="Micrófono"
              disabled={isStreaming}
              className={`w-9 h-9 rounded-lg flex items-center justify-center text-cyan-400 hover:bg-[#1f2430] disabled:opacity-50 disabled:pointer-events-none transition-colors ${isStreaming ? "bg-[#161920]" : ""}`}
            >
              <Mic className="w-5 h-5" />
            </button>
            <button
              type="submit"
              disabled={!inputValue.trim() || isStreaming}
              className="w-9 h-9 rounded-lg border border-transparent bg-blue-600 flex items-center justify-center text-white hover:bg-blue-700 disabled:opacity-60 disabled:pointer-events-none transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
