"use client";

import { useEffect, useState } from "react";

type ReleaseInfo = {
  tag_name: string;
  download_url: string | null;
  asset_name: string | null;
};

export function DownloadButton({ className = "" }: { className?: string }) {
  const [info, setInfo] = useState<ReleaseInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetch("/release/latest")
      .then((r) => r.json())
      .then((data) => {
        if (mounted) setInfo(data);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const href =
    info?.download_url ??
    "https://github.com/kraqinc/Numination/releases/latest";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm text-white/80 transition-colors hover:border-white/20 hover:text-white ${className}`}
    >
      <span className="text-[13px] leading-none">↓</span>
      {loading
        ? "Descargar"
        : info?.tag_name
          ? `Descargar ${info.tag_name}`
          : "Descargar"}
    </a>
  );
}
