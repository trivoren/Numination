import { NextResponse } from "next/server";

export const revalidate = 300;

const REPOS = {
  windows: "kraqinc/Numination-win",
  linux: "kraqinc/Numination-linux",
  android: "kraqinc/Numination",
  ios: "kraqinc/Numination-ios",
} as const;

type Platform = keyof typeof REPOS;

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
  repo: string;
  stars: number;
  html_url: string;
  releases_url: string;
};

const EXT_PRIORITY: Record<Platform, string[]> = {
  windows: [".exe", ".msi", ".zip"],
  linux: [".AppImage", ".appimage", ".deb", ".rpm", ".tar.gz", ".zip"],
  android: [".apk", ".aab"],
  ios: [".ipa", ".zip"],
};

function pickPrimary(platform: Platform, assets: Asset[]): Asset | undefined {
  for (const ext of EXT_PRIORITY[platform]) {
    const found = assets.find((a) => a.name.toLowerCase().endsWith(ext.toLowerCase()));
    if (found) return found;
  }
  return assets[0];
}

async function fetchJson(url: string) {
  const res = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "Numination-Web",
    },
    next: { revalidate: 300 },
  });
  if (!res.ok) return null;
  return res.json();
}

async function fetchPlatform(platform: Platform): Promise<PlatformRelease> {
  const repo = REPOS[platform];
  const base = `https://api.github.com/repos/${repo}`;
  const [repoData, releaseData] = await Promise.all([
    fetchJson(base),
    fetchJson(`${base}/releases/latest`),
  ]);

  const stars = repoData?.stargazers_count ?? 0;
  const html_url = repoData?.html_url ?? `https://github.com/${repo}`;
  const releases_url = `${html_url}/releases`;

  if (!releaseData || !Array.isArray(releaseData.assets) || releaseData.assets.length === 0) {
    return {
      available: false,
      assets: [],
      repo,
      stars,
      html_url,
      releases_url,
    };
  }

  const assets: Asset[] = releaseData.assets.map((a: any) => ({
    name: a.name,
    url: a.browser_download_url,
    size: a.size,
  }));
  const primary = pickPrimary(platform, assets);

  return {
    available: Boolean(primary),
    version: releaseData.tag_name || releaseData.name,
    published_at: releaseData.published_at,
    assets,
    primary,
    repo,
    stars,
    html_url,
    releases_url,
  };
}

export async function GET() {
  const platforms = Object.keys(REPOS) as Platform[];
  const entries = await Promise.all(
    platforms.map(async (p) => [p, await fetchPlatform(p)] as const),
  );
  return NextResponse.json(Object.fromEntries(entries), {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
