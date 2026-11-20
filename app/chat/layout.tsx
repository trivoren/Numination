"use client";

import { useEffect, useState, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { User, LogOut, Mail, MessageCircle, Plus } from "lucide-react";
import { fetchWithTimeout } from "@/lib/fetchWithTimeout";

type UserProfile = {
  name?: string | null;
  email?: string | null;
  user_metadata?: Record<string, unknown>;
};

type ChatItem = {
  id: string;
  title?: string | null;
  updated_at?: string | null;
};

type CreditBalance = {
  balance?: number | null;
  credits?: number | null;
};

function initialsOf(name?: string | null): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function LogoutIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" x2="9" y1="12" y2="12" />
    </svg>
  );
}

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [userLoading, setUserLoading] = useState(true);
  const [userError, setUserError] = useState(false);
  const [credits, setCredits] = useState<CreditBalance | null>(null);
  const [creditsLoading, setCreditsLoading] = useState(true);
  const [creditsError, setCreditsError] = useState(false);
  const [chats, setChats] = useState<ChatItem[]>([]);
  const [chatsLoading, setChatsLoading] = useState(true);
  const [chatsError, setChatsError] = useState(false);

  const loadUser = useCallback(async () => {
    setUserLoading(true);
    setUserError(false);
    try {
      const res = await fetchWithTimeout("/api/auth/me", {
        method: "GET",
        headers: { Accept: "application/json" },
      }, 5000);
      if (!res.ok) throw new Error("Sin sesión");
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      setUser((data.user || data) as UserProfile);
    } catch {
      setUserError(true);
    } finally {
      setUserLoading(false);
    }
  }, []);

  const loadCredits = useCallback(async () => {
    setCreditsLoading(true);
    setCreditsError(false);
    try {
      const res = await fetchWithTimeout("/api/credits/balance", {
        method: "GET",
        headers: { Accept: "application/json" },
      }, 5000);
      if (!res.ok) throw new Error("No disponible");
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      setCredits(data);
    } catch {
      setCreditsError(true);
    } finally {
      setCreditsLoading(false);
    }
  }, []);

  const loadChats = useCallback(async () => {
    setChatsLoading(true);
    setChatsError(false);
    try {
      const res = await fetchWithTimeout("/api/chats", {
        method: "GET",
        headers: { Accept: "application/json" },
      }, 5000);
      if (!res.ok) throw new Error("Error cargando chats");
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      const list = Array.isArray(data.chats) ? data.chats : Array.isArray(data) ? data : [];
      setChats(
        list
          .filter((c: unknown) => c && typeof c === "object")
          .map((c: Record<string, unknown>) => ({
            id: String(c.id || ""),
            title: (c.title as string | undefined) ?? null,
            updated_at: (c.updated_at as string | undefined) ?? null,
          }))
      );
    } catch {
      setChatsError(true);
    } finally {
      setChatsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUser();
  }, [loadUser]);

  useEffect(() => {
    void loadCredits();
  }, [loadCredits]);

  useEffect(() => {
    void loadChats();
  }, [loadChats]);

  const handleLogout = () => {
    router.push("/login");
  };

  const handleSelectChat = (id: string) => {
    router.push(`/chat/${id}`);
  };

  const isChatActive = (id: string) =>
    pathname === `/chat/${id}` || pathname === `/chat`;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#0f1115]">
      {/* Sidebar */}
      <aside className="w-[280px] h-full flex flex-col border-r border-gray-800 bg-[#0f1115] text-gray-200">
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold text-sm">
              {user ? initialsOf(user.name) : "N"}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-gray-100 truncate">
                {userLoading ? "Cargando…" : user?.name || "Usuario"}
              </div>
              <div className="text-xs text-gray-500 truncate">
                {user?.email || ""}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 w-full flex items-center gap-2 rounded-md border border-transparent px-3 py-2 text-xs text-gray-400 hover:bg-[#161920] hover:text-white transition-colors"
          >
            <LogoutIcon className="w-4 h-4" /> Cerrar sesión
          </button>
        </div>

        {/* Créditos */}
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-gray-400">Créditos</span>
            {creditsLoading ? (
              <span className="text-xs animate-pulse text-gray-500">—</span>
            ) : creditsError ? (
              <span className="text-xs text-red-400">No disponible</span>
            ) : (
              <span className="text-xs font-semibold text-emerald-400">
                {credits?.balance ?? credits?.credits ?? 0}
              </span>
            )}
          </div>
          <div className="w-full bg-[#161920] rounded-full h-2">
            <div
              className="bg-emerald-500 h-full rounded-full"
              style={{
                width:
                  creditsLoading || creditsError
                    ? 0
                    : Math.min(100, Math.max(0, Number(credits?.balance ?? credits?.credits ?? 0) / 1000) * 100),
              }}
            />
          </div>
        </div>

        {/* Nuevo chat */}
        <button
          type="button"
          onClick={() => router.push("/chat/nuevo")}
          className="mx-4 mb-3 w-auto flex items-center gap-2 rounded-md border border-blue-500/30 bg-blue-600/10 px-3 py-2 text-sm font-medium text-blue-300 hover:bg-blue-600/20 transition-colors"
        >
          <Plus className="w-4 h-4" /> Nuevo chat
        </button>

        {/* Lista de chats */}
        <nav className="flex-1 overflow-y-auto p-2 space-y-1">
          <div className="px-3 pb-1">
            <span className="px-2 text-[10px] uppercase tracking-wider text-gray-500">
              Chats recientes
            </span>
          </div>
          {chatsLoading ? (
            <div className="space-y-2 px-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-10 rounded-md bg-[#161920] animate-pulse" />
              ))}
            </div>
          ) : chatsError ? (
            <div className="px-4 py-3 text-center">
              <button
                type="button"
                onClick={loadChats}
                className="text-xs text-blue-400 underline underline-offset-4 hover:text-blue-300"
              >
                Reintentar
              </button>
            </div>
          ) : chats.length === 0 ? (
            <div className="px-4 py-3 text-center text-xs text-gray-500">
              Sin chats todavía
            </div>
          ) : (
            <div className="space-y-1 px-2">
              {chats.map((chat) => (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => handleSelectChat(chat.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-left transition-colors ${
                    isChatActive(chat.id)
                      ? "bg-blue-600/20 text-blue-300 border border-blue-500/40"
                      : "text-gray-300 hover:bg-[#161920] hover:text-white"
                  }`}
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    {chat.title || "Sin título"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </nav>
      </aside>

      {/* Área derecha (contenido del chat) */}
      <div className="flex-1 h-full bg-[#0f1115] relative">
        {children}
      </div>
    </div>
  );
}
