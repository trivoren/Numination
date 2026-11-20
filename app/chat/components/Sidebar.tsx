"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Folder,
  FileText,
  Link,
  Bell,
  MessageCircle,
  Search,
  ChevronDown,
  Plus,
  CreditCard,
} from "lucide-react";
import Image from "next/image";
import { fetchWithTimeout } from "@/lib/fetchWithTimeout";
import { useChat } from "./ChatContext";
import BrandLogo from "./BrandLogo";

function initialsOf(name?: string | null): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function relativeDate(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Hoy";
  if (diffDays === 1) return "Ayer";
  const dias = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  return dias[d.getDay()] || "";
}

function AvatarInitial({ name, size = 32 }: { name?: string | null; size?: number }) {
  const initial = name ? initialsOf(name) : "N";
  return (
    <div
      className={`w-${Math.floor(size / 4)} h-${Math.floor(size / 4)} rounded-full flex items-center justify-center shrink-0 text-[#ffffff] font-medium shadow-sm`}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.45),
        background:
          "linear-gradient(135deg, #8b5cf6 0%, #2563eb 60%, #1e293b 100%)",
      }}
    >
      {initial}
    </div>
  );
}

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const {
    user,
    credits,
    chats,
    chatsLoading,
    chatsError,
    creditsLoading,
    creditsError,
    userLoading,
    refetchChats,
  } = useChat();
  const [searchQuery, setSearchQuery] = useState("");

  const handleNewChat = async () => {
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
        await refetchChats();
        router.push(`/chat/${id}`);
      } else {
        router.push("/chat/nuevo");
      }
    } catch {
      router.push("/chat/nuevo");
    }
  };

  const handleSelectChat = (id: string) => {
    router.push(`/chat/${id}`);
  };

  const isChatActive = (id: string) => pathname === `/chat/${id}`;

  const filteredChats = chats.filter((c) =>
    c.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <aside className="w-[260px] h-full flex flex-col border-r border-gray-200 bg-white text-gray-900">
      {/* Header: Logo + Nuevo chat */}
      <div className="p-5 border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center gap-3 mb-4">
          <BrandLogo size={40} />
          <span className="text-sm font-bold text-gray-900 leading-none">Numination.</span>
        </div>

        <button
          type="button"
          onClick={handleNewChat}
          className="w-full flex items-center justify-center gap-2 rounded-full bg-[#1e293b] px-4 py-2.5 text-[#ffffff] font-medium text-sm shadow-sm hover:bg-[#0f172a] transition-colors active:scale-95"
        >
          <Plus className="w-4 h-4" /> Nuevo chat
        </button>
      </div>

      {/* Navegación */}
      <nav className="flex-1 overflow-y-auto px-4 py-3 space-y-1">
        <div className="px-2 mb-1">
          <span className="px-2 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
            NAVEGACIÓN
          </span>
        </div>
        <div className="space-y-0.5">
          <a
            href="/proyectos"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <Folder className="w-4 h-4 shrink-0" />
            <span>Proyectos</span>
          </a>
          <a
            href="/artefactos"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>Artefactos</span>
          </a>
          <a
            href="/conectores"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <Link className="w-4 h-4 shrink-0" />
            <span>Conectores</span>
          </a>
          <a
            href="/notificaciones"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <Bell className="w-4 h-4 shrink-0" />
            <span>Notificaciones</span>
          </a>
        </div>
      </nav>

      {/* Créditos */}
      <div className="px-4 py-3 border-b border-gray-200 flex-shrink-0">
        <a
          href="/creditos"
          className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-100 transition-colors group"
        >
          <span className="flex items-center gap-2 text-gray-600">
            <CreditCard className="w-4 h-4 shrink-0" /> Créditos
          </span>
          <span className="inline-flex items-center rounded-full bg-purple-100 px-2 py-0.5 text-[11px] font-bold text-purple-700">
            {creditsLoading ? (
              <span className="animate-pulse">—</span>
            ) : creditsError ? (
              <span className="text-red-500">—</span>
            ) : (
              credits !== null ? credits : 0
            )}
          </span>
        </a>
      </div>

      {/* Lista de Chats */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Chats
          </span>
          <div className="flex-1 relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar chats…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-300"
            />
          </div>
          <select
            className="pl-2 pr-8 py-1.5 rounded-lg bg-white border border-gray-200 text-xs text-gray-600 focus:outline-none focus:border-gray-300 appearance-none cursor-pointer"
            onChange={() => {}}
          >
            <option>Recientes</option>
            <option>Antiguos</option>
          </select>
        </div>

        {chatsLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 rounded-lg bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : chatsError ? (
          <div className="px-4 py-4 text-center">
            <p className="text-xs text-red-600 mb-2">Error cargando conversaciones</p>
            <button
              type="button"
              onClick={refetchChats}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700 font-medium hover:bg-red-100 transition-colors"
            >
              <ArrowIcon className="w-3 h-3" /> Reintentar
            </button>
          </div>
        ) : filteredChats.length === 0 ? (
          <div className="px-4 py-4 text-center text-xs text-gray-400">
            No hay conversaciones recientes
          </div>
        ) : (
          <div className="space-y-1">
            {filteredChats.map((chat) => (
              <button
                key={chat.id}
                type="button"
                onClick={() => handleSelectChat(chat.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-colors ${
                  isChatActive(chat.id)
                    ? "bg-purple-50 text-gray-900"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <MessageCircle className="w-4 h-4 shrink-0 text-gray-500" />
                <span className="truncate font-medium">{chat.title || "Sin título"}</span>
                <span className="text-[11px] text-gray-400 shrink-0 whitespace-nowrap">
                  {relativeDate(chat.updated_at)}
                </span>
                <span className="ml-auto text-[10px] text-gray-300">›</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Perfil de usuario (abajo) */}
      <div className="px-4 py-4 border-t border-gray-200 bg-white flex-shrink-0">
        <button
          type="button"
          className="w-full flex items-center gap-3 rounded-lg bg-transparent px-3 py-2 hover:bg-gray-50 transition-colors group"
        >
          <div className="relative shrink-0">
            {userLoading ? (
              <AvatarInitial name={null} size={32} />
            ) : (
              <AvatarInitial name={user?.name ?? null} size={32} />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-gray-900 truncate group-hover:text-gray-900">
              {userLoading ? "Cargando…" : user?.name || "Trivoren"}
            </div>
            <div className="text-[11px] text-gray-500 truncate">
              {user?.email || "trivoren@gmail.com"}
            </div>
          </div>
          <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 group-hover:text-gray-600" />
        </button>
      </div>
    </aside>
  );
}

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 3l-3 3 3 3" />
    </svg>
  );
}
