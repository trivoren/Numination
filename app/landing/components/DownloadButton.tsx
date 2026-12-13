"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download, Loader2, Star } from "lucide-react";
import s from "../landing.module.css";

type Platform = "windows" | "linux" | "android" | "ios";

type Asset = { name: string; url: string; size: number };

type PlatformRelease = {
  available: boolean;
  version?: string;
  assets: Asset[];
  primary?: Asset;
  repo: string;
  stars: number;
  html_url: string;
  releases_url: string;
};

type Releases = Record<Platform, PlatformRelease>;

const PLATFORM_LABELS: Record<Platform, string> = {
  windows: "Windows",
  linux: "Linux",
  android: "Android",
  ios: "iOS",
};

const PLATFORM_ORDER: Platform[] = ["windows", "linux", "android", "ios"];

const REPO_BY_PLATFORM: Record<Platform, string> = {
  windows: "kraqinc/Numination-win",
  linux: "kraqinc/Numination-linux",
  android: "kraqinc/Numination",
  ios: "kraqinc/Numination-ios",
};

function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "linux";
  const ua = navigator.userAgent.toLowerCase();
  const platform = (navigator.platform || "").toLowerCase();
  if (/android/.test(ua)) return "android";
  if (/iphone|ipad|ipod/.test(ua)) return "ios";
  if (platform.includes("win") || /windows/.test(ua)) return "windows";
  if (platform.includes("linux") || /linux/.test(ua) || /x11/.test(ua)) return "linux";
  if (platform.includes("mac")) return "linux";
  return "linux";
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatStars(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

export function DownloadButton() {
  const [releases, setReleases] = useState<Releases | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [detected, setDetected] = useState<Platform>("linux");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDetected(detectPlatform());
    fetch("/api/releases")
      .then((r) => r.json())
      .then((data) => setReleases(data))
      .catch(() => setReleases(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = releases?.[detected];
  const repo = current?.repo || REPO_BY_PLATFORM[detected];
  const githubUrl = current?.html_url || `https://github.com/${repo}`;
  const releasesUrl = current?.releases_url || `https://github.com/${repo}/releases`;
  const stars = current?.stars ?? 0;
  const available = Boolean(current?.available && current?.primary);

  const label = available
    ? `Descargar para ${PLATFORM_LABELS[detected]}`
    : loading
      ? "Cargando…"
      : `Descargar para ${PLATFORM_LABELS[detected]}`;

  const primaryHref = available ? current!.primary!.url : releasesUrl;

  return (
    <div className={s.downloadRow}>
      <div className={s.downloadWrap} ref={ref}>
        <div className={s.downloadGroup}>
          <a
            href={primaryHref}
            className={s.btn}
            {...(available
              ? { download: true }
              : { target: "_blank", rel: "noreferrer" })}
          >
            {loading ? (
              <Loader2 size={18} className={s.spin} style={{ marginRight: 8 }} />
            ) : (
              <Download size={18} style={{ marginRight: 8, verticalAlign: -3 }} />
            )}
            {label}
          </a>
          <button
            type="button"
            className={s.downloadArrow}
            aria-expanded={open}
            aria-label="Elegir plataforma"
            onClick={() => setOpen((v) => !v)}
          >
            <ChevronDown size={18} />
          </button>
        </div>

        {open && (
          <ul className={s.downloadMenu} role="listbox">
            {PLATFORM_ORDER.map((p) => {
              const rel = releases?.[p];
              const ok = Boolean(rel?.available && rel?.primary);
              const r = rel?.repo || REPO_BY_PLATFORM[p];
              const href = ok
                ? rel!.primary!.url
                : rel?.releases_url || `https://github.com/${r}/releases`;
              const ver = rel?.version ? ` ${rel.version}` : "";
              const size =
                ok && rel!.primary ? ` · ${formatSize(rel!.primary.size)}` : "";
              return (
                <li key={p} role="option" aria-selected={p === detected}>
                  <a
                    href={href}
                    className={s.downloadItem}
                    {...(ok
                      ? { download: true }
                      : { target: "_blank", rel: "noreferrer" })}
                    onClick={() => setOpen(false)}
                  >
                    <span>
                      {PLATFORM_LABELS[p]}
                      <small>
                        {ok ? `${ver}${size}` : " · Ver releases"}
                      </small>
                    </span>
                    {p === detected && <span className={s.check}>✓</span>}
                  </a>
                </li>
              );
            })}
            <li>
              <a
                href="/downloads"
                className={s.downloadItem}
                onClick={() => setOpen(false)}
              >
                <span>Todas las descargas →</span>
              </a>
            </li>
          </ul>
        )}
      </div>

      <a
        href={githubUrl}
        target="_blank"
        rel="noreferrer"
        className={s.githubBtn}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.387.6.113.82-.26.82-.577 0-.285-.01-1.04-.015-2.04-3.338.726-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.73.083-.73 1.205.085 1.84 1.237 1.84 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.775.418-1.305.762-1.606-2.665-.304-5.466-1.332-5.466-5.93 0-1.31.468-2.38 1.236-3.22-.124-.303-.536-1.523.117-3.176 0 0 1.008-.322 3.3 1.23a11.5 11.5 0 0 1 3.003-.404c1.02.005 2.047.138 3.003.404 2.29-1.552 3.297-1.23 3.297-1.23.655 1.653.243 2.873.12 3.176.77.84 1.235 1.91 1.235 3.22 0 4.61-2.807 5.624-5.48 5.921.43.372.823 1.102.823 2.222 0 1.606-.015 2.898-.015 3.293 0 .32.216.694.825.576C20.565 21.796 24 17.297 24 12 24 5.37 18.63 0 12 0z" />
        </svg>
        <span>GitHub</span>
        <span className={s.stars}>
          <Star size={13} fill="currentColor" />
          {loading ? "…" : formatStars(stars)}
        </span>
      </a>
    </div>
  );
}
