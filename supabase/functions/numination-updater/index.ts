const OWNER = "kraqinc";
const REPO = "Numination";
const GITHUB_API = `https://api.github.com/repos/${OWNER}/${REPO}`;
const API_VERSION = "2026-03-10";
const APK_NAME = "Numination.apk";
const MAX_APK_BYTES = 250 * 1024 * 1024;

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "X-Content-Type-Options": "nosniff",
};

type ReleaseAsset = {
  id: number;
  name: string;
  url: string;
  size: number;
  state?: string;
  digest?: string | null;
};

type Release = {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  assets: ReleaseAsset[];
  html_url?: string;
  published_at?: string | null;
};

function jsonResponse(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

function githubHeaders(accept = "application/vnd.github+json"): HeadersInit {
  const token = Deno.env.get("GITHUB_RELEASES_TOKEN")?.trim();
  if (!token) throw new Error("Updater is missing GITHUB_RELEASES_TOKEN secret.");
  return {
    Accept: accept,
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": API_VERSION,
    "User-Agent": "Numination-Android-Updater",
  };
}

async function fetchRelease(url: string): Promise<Release> {
  const response = await fetch(url, { headers: githubHeaders() });
  if (!response.ok) {
    throw new Error(`GitHub Releases API returned ${response.status}.`);
  }
  const release = await response.json() as Release;
  if (!release || typeof release.tag_name !== "string" || !Array.isArray(release.assets)) {
    throw new Error("GitHub returned invalid release metadata.");
  }
  return release;
}

function getApkAsset(release: Release): ReleaseAsset {
  const asset = release.assets.find((item) => item?.name === APK_NAME);
  if (!asset || !Number.isSafeInteger(asset.id) || !asset.url) {
    throw new Error("The release does not contain Numination.apk.");
  }
  if (!Number.isSafeInteger(asset.size) || asset.size < 1 || asset.size > MAX_APK_BYTES) {
    throw new Error("The release APK size is invalid.");
  }
  if (asset.state && asset.state !== "uploaded") {
    throw new Error("The release APK asset is not uploaded yet.");
  }
  return asset;
}

function releaseVersion(tag: string): string {
  const match = /^v?(\d+\.\d+\.\d+)$/.exec(tag);
  if (!match) throw new Error("Release tag must use vMAJOR.MINOR.PATCH format.");
  return match[1];
}

function sha256For(asset: ReleaseAsset): string {
  const match = /^sha256:([a-f0-9]{64})$/.exec(asset.digest?.toLowerCase() ?? "");
  if (!match) throw new Error("GitHub did not provide a valid SHA-256 for the APK.");
  return match[1];
}

async function handleLatest(): Promise<Response> {
  const release = await fetchRelease(`${GITHUB_API}/releases/latest`);
  if (release.draft || release.prerelease) {
    return jsonResponse({ error: "No stable release is available." }, 404);
  }
  const asset = getApkAsset(release);
  const version = releaseVersion(release.tag_name);
  const sha256 = sha256For(asset);
  return jsonResponse({
    version,
    tag: release.tag_name,
    sha256,
    sizeBytes: asset.size,
    releaseUrl: release.html_url ?? null,
    publishedAt: release.published_at ?? null,
  }, 200, {
    "Cache-Control": "private, max-age=60, stale-while-revalidate=60",
  });
}

async function handleDownload(tag: string, headOnly = false): Promise<Response> {
  if (!/^v?\d+\.\d+\.\d+$/.test(tag)) {
    return jsonResponse({ error: "Invalid release tag." }, 400);
  }
  const release = await fetchRelease(
    `${GITHUB_API}/releases/tags/${encodeURIComponent(tag)}`,
  );
  if (release.draft || release.prerelease || release.tag_name !== tag) {
    return jsonResponse({ error: "Requested stable release was not found." }, 404);
  }

  const asset = getApkAsset(release);
  const sha256 = sha256For(asset);
  const assetUrl = new URL(asset.url);
  const expectedPrefix = `/repos/${OWNER}/${REPO}/releases/assets/`;
  if (
    assetUrl.origin !== "https://api.github.com" ||
    !assetUrl.pathname.startsWith(expectedPrefix)
  ) {
    throw new Error("GitHub returned an unexpected release asset URL.");
  }

  const headers: Record<string, string> = {
    ...CORS_HEADERS,
    "Content-Type": "application/vnd.android.package-archive",
    "Content-Disposition": 'attachment; filename="Numination.apk"',
    "Content-Length": String(asset.size),
    "X-Numination-Tag": release.tag_name,
    "X-Numination-SHA256": sha256,
    "Cache-Control": "private, no-store",
  };
  if (headOnly) return new Response(null, { status: 200, headers });

  const assetResponse = await fetch(assetUrl, {
    headers: githubHeaders("application/octet-stream"),
  });
  if (!assetResponse.ok || !assetResponse.body) {
    throw new Error(`GitHub release asset download returned ${assetResponse.status}.`);
  }
  const contentType = assetResponse.headers.get("content-type")?.toLowerCase() ?? "";
  if (contentType.includes("application/json") || contentType.includes("text/html")) {
    await assetResponse.body.cancel();
    throw new Error("GitHub returned metadata instead of the APK binary.");
  }
  return new Response(assetResponse.body, { status: 200, headers });
}

Deno.serve(async (request: Request): Promise<Response> => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    return jsonResponse({ error: "Method not allowed." }, 405, {
      Allow: "GET, HEAD, OPTIONS",
    });
  }

  try {
    const url = new URL(request.url);
    const action = url.searchParams.get("action") ?? "latest";

    if (action === "latest") return await handleLatest();
    if (action === "download") {
      const tag = url.searchParams.get("tag") ?? "";
      if (!tag) return jsonResponse({ error: "Missing release tag." }, 400);
      return await handleDownload(tag, request.method === "HEAD");
    }
    return jsonResponse({ error: "Unknown updater action." }, 400);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Updater request failed.";
    const missingSecret = message.includes("GITHUB_RELEASES_TOKEN");
    console.error("[numination-updater]", message);
    return jsonResponse({
      error: missingSecret ? "Updater is not configured." : "Unable to retrieve the release.",
    }, missingSecret ? 503 : 502);
  }
});