"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { fetchWithTimeout } from "@/lib/fetchWithTimeout";

export type UserProfile = {
  id?: string;
  email?: string | null;
  name?: string | null;
  picture?: string | null;
  role?: string;
  plan?: string;
  credits?: number | null;
  balance?: number | null;
};

export type ChatItem = {
  id: string;
  title?: string | null;
  updated_at?: string | null;
};

type ChatContextType = {
  user: UserProfile | null;
  userLoading: boolean;
  userError: boolean;
  credits: number | null;
  creditsLoading: boolean;
  creditsError: boolean;
  chats: ChatItem[];
  chatsLoading: boolean;
  chatsError: boolean;
  refetchChats: () => Promise<void>;
  refetchCredits: () => Promise<void>;
};

const ChatContext = createContext<ChatContextType | null>(null);

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat debe usarse dentro de ChatProvider");
  return ctx;
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [userLoading, setUserLoading] = useState(true);
  const [userError, setUserError] = useState(false);
  const [credits, setCredits] = useState<number | null>(null);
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
      const u = (data.user || data) as UserProfile;
      setUser(u);
      // credits viene dentro de user (publicUser incluye credits/balance)
      if (u.credits !== undefined) setCredits(Number(u.credits ?? 0));
      else if (u.balance !== undefined) setCredits(Number(u.balance ?? 0));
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
      const bal = data.credits ?? data.balance ?? null;
      setCredits(bal !== null ? Number(bal) : null);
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

  useEffect(() => { void loadUser(); }, [loadUser]);
  useEffect(() => { void loadCredits(); }, [loadCredits]);
  useEffect(() => { void loadChats(); }, [loadChats]);

  const value = {
    user, userLoading, userError,
    credits, creditsLoading, creditsError,
    chats, chatsLoading, chatsError,
    refetchChats: loadChats,
    refetchCredits: loadCredits,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}
