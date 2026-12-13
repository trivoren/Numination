"use client";

import { useEffect, useState } from "react";
import {
  Monitor,
  Terminal,
  Smartphone,
  TabletSmartphone,
  Loader2,
} from "lucide-react";
import s from "./downloads.module.css";

type Platform = "windows" | "linux" | "android" | "ios";

type Asset = {
  name: string;
  url: string;
  size: number;
};

type PlatformRelease = {
  available: boolean;
  version?: string;
  published_at?: string;
  assets: Asset[];
  primary?: Asset;
};

type Releases = Record<Platform, PlatformRelease>;

const META: Record<
  Platform,
  {
    name: string;
    subtitle: string;
    icon: typeof Monitor;
    description: string;
    requirements: string;
  }
> = {
  windows: {
    name: "Windows",
    subtitle: "Windows 10 / 11",
    icon: Monitor,
    description: "Instalador nativo optimizado para Windows. Incluye actualizaciones automáticas.",
    requirements: "Windows 10 o superior",
  },
  linux: {
    name: "Linux",
    subtitle: "AppImage · .deb · .rpm",
    icon: Terminal,
    description: "Compatible con la mayoría de distros. Elige el formato que prefieras.",
    requirements: "Ubuntu 22.04+, Fedora 38+, Arch…",
  },
  android: {
    name: "Android",
    subtitle: "Android 10+",
    icon: Smartphone,
    description: "Aplicación nativa con sincronización completa de cuenta y proyectos.",
    requirements: "Android 10 o superior",
  },
  ios: {
    name: "iOS",
    subtitle: "iPhone & iPad",
    icon: TabletSmartphone,
    description: "Experiencia nativa en iPhone y iPad. Disponible cuando haya release.",
    requirements: "iOS 16 o superior",
  },
};

const ORDER: Platform[] = ["windows", "linux", "android", "ios"];

function formatSize(bytes?: number): string {
  if (!bytes) return "—";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DownloadsClient() {
  const [releases, setReleases] = useState<Releases | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/releases")
      .then((r) => r.json())
      .then((data) => setReleases(data))
      .catch(() => setReleases(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className={s.platforms}>
      {ORDER.map((id) => {
        const meta = META[id];
        const Icon = meta.icon;
        const rel = releases?.[id];
        const available = rel?.available && rel.primary;
        const version = rel?.version || (loading ? "…" : "—");
        const size = available ? formatSize(rel!.primary!.size) : "—";

        return (
          <article key={id} className={s.card}>
            <div className={s.cardHeader}>
              <div className={s.icon}>
                <Icon size={24} strokeWidth={1.75} />
              </div>
              <div>
                <div className={s.cardTitle}>{meta.name}</div>
                <div className={s.cardSubtitle}>{meta.subtitle}</div>
              </div>
            </div>

            <p className={s.cardDesc}>{meta.description}</p>

            <div className={s.meta}>
              <span>{version}</span>
              <span>{size}</span>
              <span>{meta.requirements}</span>
            </div>

            <div className={s.actions}>
              {loading ? (
                <span className={s.btn} style={{ opacity: 0.6 }}>
                  <Loader2 size={16} className={s.spin} /> Cargando…
                </span>
              ) : available ? (
                <>
                  <a href={rel!.primary!.url} className={s.btn} download>
                    Descargar {meta.name}
                  </a>
                  {rel!.assets.length > 1 && (
                    <details className={s.moreAssets}>
                      <summary>Otros formatos</summary>
                      <ul>
                        {rel!.assets.map((a) => (
                          <li key={a.name}>
                            <a href={a.url} download>
                              {a.name} ({formatSize(a.size)})
                            </a>
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </>
              ) : (
                <span className={`${s.btn} ${s.btnDisabled}`}>
                  No disponible aún
                </span>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
