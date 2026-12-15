import { supabase } from "../../shared/lib/supabase";

export type ChatSummary = {
  id: string;
  title?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at?: string;
};

function apiBase(): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) throw new Error("Falta NEXT_PUBLIC_SUPABASE_URL");
  return `${base.replace(/\/+$/, "")}/functions/v1/api`;
}

async function token(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const access = await token();
  if (!access) throw new Error("UNAUTHENTICATED");

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  headers.set("Authorization", `Bearer ${access}`);
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (key) headers.set("apikey", key);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${apiBase()}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(String(json.error || json.message || res.statusText));
  }
  return json as T;
}

export async function listChats(): Promise<ChatSummary[]> {
  const data = await apiFetch<{ chats?: ChatSummary[] } | ChatSummary[]>(
    "/chats",
  );
  if (Array.isArray(data)) return data;
  return data.chats ?? [];
}

export async function createChat(title?: string): Promise<ChatSummary> {
  return apiFetch<ChatSummary>("/chats", {
    method: "POST",
    body: JSON.stringify({ title: title || "Nuevo chat" }),
  });
}

export async function listMessages(chatId: string): Promise<ChatMessage[]> {
  const data = await apiFetch<
    { messages?: ChatMessage[] } | ChatMessage[]
  >(`/chats/${chatId}/messages`);
  if (Array.isArray(data)) return data;
  return data.messages ?? [];
}

export async function sendMessage(
  chatId: string,
  content: string,
): Promise<{ user?: ChatMessage; assistant?: ChatMessage; messages?: ChatMessage[] }> {
  return apiFetch(`/chats/${chatId}/messages`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}
