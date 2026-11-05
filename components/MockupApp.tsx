"use client";

import { motion } from "framer-motion";

type Variant = "compact" | "full";

export function MockupApp({
  variant = "full",
  className = "",
}: {
  variant?: Variant;
  className?: string;
}) {
  return (
    <div
      className={`nm-mockup relative w-full overflow-hidden rounded-2xl glass-strong ${className}`}
    >
      {/* Top bar */}
      <div className="flex items-center gap-1.5 border-b border-white/6 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
        <span className="ml-3 text-[11px] tracking-wide text-white/35">
          numination · workspace
        </span>
      </div>

      <div className="flex min-h-[420px] text-[12.5px] sm:min-h-[480px]">
        {/* Sidebar */}
        <aside className="hidden w-[210px] shrink-0 flex-col border-r border-white/6 bg-black/20 p-3 sm:flex">
          <div className="mb-3 flex items-center gap-2 px-1">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-white/8 ring-1 ring-white/10">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            <span className="text-[12px] font-semibold text-white/90">
              Numination
            </span>
          </div>

          <button className="mb-3 flex items-center justify-between rounded-lg border border-white/8 bg-white/[0.03] px-2.5 py-2 text-[12px] text-white/70">
            Nuevo chat
            <span className="text-white/30">⌘K</span>
          </button>

          <SideSection title="Chats">
            <SideItem active label="Informe Q3 · análisis" />
            <SideItem label="Refactor auth Supabase" />
            <SideItem label="Ideas para landing" />
            <SideItem label="Notas de memoria" />
          </SideSection>

          <SideSection title="Proyectos">
            <SideItem label="Numination AI" dot />
            <SideItem label="I+D · Numi-OT" dot />
          </SideSection>

          <div className="mt-auto flex items-center gap-2 rounded-lg border border-white/6 bg-white/[0.02] px-2.5 py-2">
            <span className="h-5 w-5 rounded-full bg-gradient-to-br from-white/20 to-white/5 ring-1 ring-white/10" />
            <div className="flex flex-col leading-tight">
              <span className="text-[11.5px] text-white/80">Wren</span>
              <span className="text-[10px] text-white/35">50 créditos</span>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between border-b border-white/6 px-4 py-3">
            <div className="min-w-0">
              <div className="truncate text-[12.5px] font-medium text-white/90">
                Informe Q3 · análisis
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-white/40">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/70" />
                Proyecto · Numination AI
              </div>
            </div>
            <div className="hidden items-center gap-1.5 sm:flex">
              <Pill>Modo · Analista</Pill>
              <Pill>Memoria on</Pill>
            </div>
          </div>

          <div className="flex-1 space-y-4 px-4 py-5">
            <Message
              role="user"
              text="Necesito convertir las notas sueltas del Q3 en un informe con hallazgos y próximos pasos."
            />
            <Message
              role="assistant"
              text="Voy a organizarlas por tema, extraer hallazgos y cerrar con próximos pasos. Guardo esto en el proyecto Numination AI para que quede en contexto."
              chips={["Estructura", "Hallazgos", "Próximos pasos"]}
            />
            <Message
              role="user"
              text="Perfecto. Prioriza lo relacionado a backend y persistencia."
              compact
            />
            <Typing />
          </div>

          {/* Composer */}
          <div className="border-t border-white/6 px-4 py-3">
            <div className="flex items-center gap-2 rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2.5">
              <span className="text-[12px] text-white/35">
                Escribe a Numi…
              </span>
              <span className="ml-auto inline-flex h-6 w-6 items-center justify-center rounded-md bg-white/8 text-white/60">
                ↑
              </span>
            </div>
          </div>
        </main>

        {/* Right context panel */}
        {variant === "full" && (
          <aside className="hidden w-[210px] shrink-0 flex-col gap-3 border-l border-white/6 bg-black/20 p-3 lg:flex">
            <div>
              <div className="mb-1.5 text-[10.5px] uppercase tracking-wider text-white/35">
                Proyecto
              </div>
              <div className="rounded-lg border border-white/6 bg-white/[0.02] p-2.5">
                <div className="text-[12px] text-white/85">
                  Numination AI
                </div>
                <div className="mt-0.5 text-[10.5px] text-white/40">
                  12 chats · 4 archivos
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[10.5px] uppercase tracking-wider text-white/35">
                Contexto
              </div>
              <div className="space-y-1.5">
                <CtxItem label="notas-q3.md" />
                <CtxItem label="backend-pendientes.md" />
                <CtxItem label="memory-snapshot" muted />
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[10.5px] uppercase tracking-wider text-white/35">
                Etiquetas
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Tag>backend</Tag>
                <Tag>supabase</Tag>
                <Tag>informe</Tag>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* subtle glow overlay */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -bottom-24 h-40 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(59,130,246,0.18),transparent_70%)]"
      />
    </div>
  );
}

function SideSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-3">
      <div className="mb-1.5 px-1 text-[10px] uppercase tracking-wider text-white/30">
        {title}
      </div>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function SideItem({
  label,
  active,
  dot,
}: {
  label: string;
  active?: boolean;
  dot?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 truncate rounded-md px-2 py-1.5 text-[12px] ${
        active
          ? "bg-white/[0.06] text-white"
          : "text-white/55 hover:bg-white/[0.03]"
      }`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-accent/70" />}
      <span className="truncate">{label}</span>
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md border border-white/8 bg-white/[0.03] px-2 py-1 text-[10.5px] text-white/55">
      {children}
    </span>
  );
}

function Message({
  role,
  text,
  chips,
  compact,
}: {
  role: "user" | "assistant";
  text: string;
  chips?: string[];
  compact?: boolean;
}) {
  const isUser = role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`flex gap-2.5 ${isUser ? "justify-end" : ""}`}
    >
      {!isUser && <Avatar />}
      <div
        className={`max-w-[520px] rounded-xl px-3.5 py-2.5 leading-relaxed ${
          isUser
            ? "bg-white/[0.06] text-white/85"
            : "border border-white/6 bg-white/[0.02] text-white/75"
        } ${compact ? "text-[12px]" : "text-[12.5px]"}`}
      >
        {text}
        {chips && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {chips.map((c) => (
              <span
                key={c}
                className="rounded-md border border-white/8 bg-black/20 px-1.5 py-0.5 text-[10.5px] text-white/55"
              >
                {c}
              </span>
            ))}
          </div>
        )}
      </div>
      {isUser && (
        <span className="mt-0.5 h-6 w-6 shrink-0 rounded-full bg-gradient-to-br from-white/25 to-white/5 ring-1 ring-white/10" />
      )}
    </motion.div>
  );
}

function Avatar() {
  return (
    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-white/15 to-white/5 ring-1 ring-white/10">
      <span className="h-1.5 w-1.5 rounded-full bg-accent glow-accent" />
    </span>
  );
}

function Typing() {
  return (
    <div className="flex items-center gap-2.5">
      <Avatar />
      <div className="flex items-center gap-1 rounded-xl border border-white/6 bg-white/[0.02] px-3 py-2.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-white/40"
            animate={{ opacity: [0.25, 1, 0.25] }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              delay: i * 0.15,
            }}
          />
        ))}
      </div>
    </div>
  );
}

function CtxItem({ label, muted }: { label: string; muted?: boolean }) {
  return (
    <div
      className={`flex items-center gap-2 rounded-md border border-white/6 bg-white/[0.02] px-2 py-1.5 text-[11px] ${
        muted ? "text-white/40" : "text-white/70"
      }`}
    >
      <span className="h-3.5 w-3.5 rounded-sm border border-white/10 bg-white/[0.03]" />
      {label}
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md border border-white/8 bg-white/[0.02] px-1.5 py-0.5 text-[10.5px] text-white/55">
      {children}
    </span>
  );
}
