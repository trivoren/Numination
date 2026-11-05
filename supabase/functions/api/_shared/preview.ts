import { admin } from "./auth.ts";
const PREVIEW_TTL_SECONDS = 2 * 60 * 60;
const MAX_FILE_SIZE = 120000;
const MAX_TOTAL_SIZE = 1200000;
function toB64(bytes: Uint8Array): string {
  let binary = ""; for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function fromB64(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(normalized); const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i); return bytes;
}
function getSecret(): string {
  const value = Deno.env.get("PREVIEW_SIGNING_SECRET") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!value) throw new Error("PREVIEW_SIGNING_SECRET no configurado"); return value;
}
async function hmac(value: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(getSecret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const result = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)); return toB64(new Uint8Array(result));
}
function pack(value: unknown): string { return toB64(new TextEncoder().encode(JSON.stringify(value))); }
function unpack<T>(value: string): T { return JSON.parse(new TextDecoder().decode(fromB64(value))) as T; }
export async function createPreviewToken(userId: string, projectId: string): Promise<string> {
  const payload = pack({ sub: userId, pid: projectId, exp: Math.floor(Date.now() / 1000) + PREVIEW_TTL_SECONDS });
  return payload + "." + await hmac(payload);
}
async function previewTokenUserId(token: string, projectId: string): Promise<string | null> {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  if ((await hmac(parts[0])) !== parts[1]) return null;
  try {
    const data = unpack<{ sub?: string; pid?: string; exp?: number }>(parts[0]);
    if (
      data.pid !== projectId ||
      typeof data.sub !== "string" ||
      !data.sub ||
      typeof data.exp !== "number" ||
      data.exp <= Math.floor(Date.now() / 1000)
    ) return null;
    return data.sub;
  } catch {
    return null;
  }
}
type PreviewKind = "vite-react" | "html" | "python" | "markdown" | "unsupported";

type PreviewInputFile = {
  path?: unknown;
  name?: unknown;
  content?: unknown;
  isDirectory?: unknown;
};

function normalizedProjectFiles(files: PreviewInputFile[]) {
  return files
    .filter((file) => file.isDirectory !== true)
    .map((file) => ({
      path: String(file.path ?? file.name ?? "").replace(/^\/+/, "").replace(/\\/g, "/"),
      content: String(file.content ?? ""),
    }))
    .filter((file) => file.path.length > 0);
}

function hasViteReactProject(list: Array<{ path: string; content: string }>): boolean {
  const pkg = list.find((file) => file.path === "package.json");
  if (!pkg) return false;

  try {
    const data = JSON.parse(pkg.content) as Record<string, any>;
    const deps = { ...(data.dependencies ?? {}), ...(data.devDependencies ?? {}) };
    const hasReact = typeof deps.react === "string" && typeof deps["react-dom"] === "string";
    const hasVite = typeof deps.vite === "string";
    const hasMain = list.some((file) => /^src\/main\.(js|jsx|ts|tsx)$/.test(file.path));
    const hasApp = list.some((file) => /^src\/App\.(js|jsx|ts|tsx)$/.test(file.path));
    const hasConfig = list.some((file) => /^vite\.config\.(js|jsx|ts|tsx|mjs|cjs)$/.test(file.path));
    return hasReact && hasVite && hasApp && (hasMain || hasConfig);
  } catch {
    return false;
  }
}

export function getPreviewKind(files: PreviewInputFile[]): PreviewKind {
  const list = normalizedProjectFiles(files);

  if (hasViteReactProject(list)) return "vite-react";

  if (list.some((file) => file.path.toLowerCase() === "index.html") ||
      list.some((file) => file.path.toLowerCase().endsWith(".html"))) {
    return "html";
  }

  // Python projects commonly contain README.md; prefer showing executable
  // source over rendering the README as if it were the application.
  if (list.some((file) => file.path.toLowerCase().endsWith(".py"))) {
    return "python";
  }

  if (list.some((file) => /\.(md|markdown)$/i.test(file.path))) {
    return "markdown";
  }

  return "unsupported";
}

export function isPreviewableProject(files: PreviewInputFile[]): boolean {
  return getPreviewKind(files) !== "unsupported";
}

export function buildPreviewHtml(projectName: string, sourceFiles: Array<{ path: string; content: string }>): string {
  const map: Record<string,string> = {}; let total = 0;
  for (const file of sourceFiles) {
    const ext = file.path.toLowerCase().split(".").pop() ?? "";
    if (!["js","jsx","ts","tsx","css","json"].includes(ext)) continue;
    const content = file.content.slice(0, MAX_FILE_SIZE); if (total + content.length > MAX_TOTAL_SIZE) continue;
    map[file.path] = content; total += content.length;
  }
  const entries = ["src/main.tsx","src/main.jsx","src/main.ts","src/main.js","src/index.tsx","src/index.jsx","src/index.ts","src/index.js"];
  const entry = entries.find((x) => x in map) ?? ["src/App.tsx","src/App.jsx","src/App.ts","src/App.js"].find((x) => x in map) ?? "";
  const script = "window.__NUMI_FILES__ = __FILES__;\nwindow.__NUMI_ENTRY__ = __ENTRY__;\n(function(){\nconst files=window.__NUMI_FILES__,entry=window.__NUMI_ENTRY__,cache=new Map();\nconst boot=document.getElementById('numi-boot'),err=document.getElementById('numi-error');\nfunction normalize(p){const out=[];for(const x of p.split('/')){if(!x||x=='.')continue;if(x=='..')out.pop();else out.push(x)}return out.join('/')}\nfunction resolve(spec,from){if(spec.startsWith('@/'))return resolve('./'+spec.slice(2),'src/__alias__.tsx');if(!spec.startsWith('.'))return spec;const base=normalize(from.split('/').slice(0,-1).concat(spec).join('/'));if(files[base]!==undefined)return base;for(const ext of ['.tsx','.ts','.jsx','.js','.mjs']){if(files[base+ext]!==undefined)return base+ext;const idx=base+'/index'+ext;if(files[idx]!==undefined)return idx}if(files[base+'.css']!==undefined)return base+'.css';if(files[base+'.json']!==undefined)return base+'.json';if(/\\.css$/i.test(spec)){const rootCss=normalize(spec.replace(/^\\.\\//,''));if(files[rootCss]!==undefined)return rootCss}throw new Error('No se pudo resolver '+spec+' desde '+from)}\nfunction external(name){if(name==='react')return React;if(name==='react-dom'||name==='react-dom/client')return ReactDOM;throw new Error('Dependencia externa no disponible en preview: '+name)}\nfunction load(path){if(cache.has(path))return cache.get(path).exports;if(path.endsWith('.css')){const s=document.createElement('style');s.textContent=files[path]||'';document.head.appendChild(s);return {}}if(path.endsWith('.json')){const v=JSON.parse(files[path]||'{}');const m={exports:v};cache.set(path,m);return v}if(files[path]===undefined)return external(path);const m={exports:{}};cache.set(path,m);const source=String(files[path]).replace(/import\\.meta\\.env/g,'__VITE_ENV__');const code=Babel.transform(source,{filename:path,presets:[['react',{runtime:'classic'}],'typescript'],plugins:['transform-modules-commonjs']}).code;const req=(s)=>s.startsWith('.')?load(resolve(s,path)):external(s);new Function('require','module','exports','React','ReactDOM','__VITE_ENV__',code)(req,m,m.exports,React,ReactDOM,{MODE:'production',DEV:false,BASE_URL:'/'});return m.exports}\ntry{if(!entry)throw new Error('No se encontró src/main o src/App.');load(entry);boot.style.display='none'}catch(e){console.error(e);err.style.display='block';err.textContent='Numination Preview\\n\\n'+(e&&e.stack?e.stack:String(e));boot.style.display='none'}\n})();".replace("__FILES__", JSON.stringify(map).replace(/</g, "\\u003c")).replace("__ENTRY__", JSON.stringify(entry));
  return "<!doctype html><html lang=\"es\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\"><meta name=\"theme-color\" content=\"#080a0c\"><title>Numination Preview</title><style>html,body,#root{width:100%;height:100%;margin:0;padding:0}body{background:#080a0c;color:#f6f8f9;font-family:Inter,system-ui,sans-serif;overflow:hidden}#numi-boot{position:fixed;inset:0;display:grid;place-items:center;background:radial-gradient(circle at 50% 20%,rgba(85,230,255,.14),transparent 34%),#080a0c;z-index:9999}.numi-spinner{width:48px;height:48px;border:3px solid rgba(255,255,255,.12);border-top-color:#55e6ff;border-radius:50%;animation:numi-spin .8s linear infinite}@keyframes numi-spin{to{transform:rotate(360deg)}}#numi-error{display:none;position:fixed;inset:16px;padding:16px;box-sizing:border-box;border:1px solid rgba(255,90,90,.28);border-radius:18px;background:#111418;color:#ffb0b0;white-space:pre-wrap;overflow:auto;font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;z-index:9998}</style></head><body><div id=\"numi-boot\"><div class=\"numi-spinner\"></div></div><div id=\"numi-error\"></div><div id=\"root\"></div><script src=\"https://unpkg.com/react@18/umd/react.production.min.js\"></script><script src=\"https://unpkg.com/react-dom@18/umd/react-dom.production.min.js\"></script><script src=\"https://unpkg.com/@babel/standalone@7/babel.min.js\"></script>" + "<script>" + script + "</script></body></html>";
}
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function previewDocument(title: string, body: string): string {
  return "<!doctype html><html lang=\"es\"><head><meta charset=\"utf-8\">" +
    "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">" +
    "<meta name=\"color-scheme\" content=\"dark\">" +
    "<title>" + escapeHtml(title) + "</title>" +
    "<style>" +
    ":root{color-scheme:dark;--bg:#0b0d12;--panel:#141821;--text:#eef2f7;--muted:#a6afbf;--accent:#8b9cff}" +
    "*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:15px/1.65 system-ui,sans-serif}" +
    "header{position:sticky;top:0;padding:12px 18px;background:#0b0d12ed;border-bottom:1px solid #ffffff18;backdrop-filter:blur(12px)}" +
    "header strong{font-size:13px;color:var(--accent);letter-spacing:.08em}main{max-width:980px;margin:auto;padding:24px}" +
    ".notice{border:1px solid #8b9cff55;background:#8b9cff12;padding:12px 14px;border-radius:12px;color:var(--muted);margin-bottom:20px}" +
    "h1,h2,h3{line-height:1.25}pre{white-space:pre;overflow:auto;padding:18px;background:var(--panel);border:1px solid #ffffff18;border-radius:14px;font:13px/1.6 ui-monospace,monospace;color:#dbe4ff}" +
    "code{font-family:ui-monospace,monospace;background:#ffffff0d;border-radius:4px;padding:1px 4px}pre code{padding:0;background:none}" +
    "hr{border:0;border-top:1px solid #ffffff22}a{color:#9db6ff}blockquote{margin-left:0;padding-left:16px;border-left:3px solid var(--accent);color:var(--muted)}" +
    "img{max-width:100%;height:auto}" +
    "</style></head><body><header><strong>NUMINATION PREVIEW</strong></header><main>" +
    body +
    "</main></body></html>";
}

function resolveProjectAsset(ref: string, htmlPath: string): string | null {
  const clean = ref.split(/[?#]/, 1)[0].trim();
  if (!clean || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(clean)) return null;
  const base = htmlPath.includes("/") ? htmlPath.slice(0, htmlPath.lastIndexOf("/") + 1) : "";
  const source = clean.startsWith("/") ? clean.slice(1) : base + clean;
  const parts: string[] = [];
  for (const part of source.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }
  return parts.join("/");
}

function buildStaticHtmlPreview(files: Array<{ path: string; content: string }>): string {
  const htmlFile =
    files.find((file) => file.path.toLowerCase() === "index.html") ??
    files.find((file) => file.path.toLowerCase().endsWith(".html"));
  if (!htmlFile) throw new Error("No se encontró un archivo HTML.");

  let html = htmlFile.content;
  const cssByPath = new Map(
    files.filter((file) => file.path.toLowerCase().endsWith(".css"))
      .map((file) => [file.path, file.content]),
  );
  const jsByPath = new Map(
    files.filter((file) => file.path.toLowerCase().endsWith(".js"))
      .map((file) => [file.path, file.content]),
  );

  html = html.replace(
    /<link\b([^>]*?)href=(["'])([^"']+\.css(?:[?#][^"']*)?)\2([^>]*)>/gi,
    (tag, before: string, _quote: string, ref: string, after: string) => {
      const path = resolveProjectAsset(ref, htmlFile.path);
      const css = path ? cssByPath.get(path) : undefined;
      if (css === undefined) return tag;
      const escaped = css.replace(/<\/style/gi, "<\\/style");
      return "<style>" + escaped + "</style>";
    },
  );

  html = html.replace(
    /<script\b([^>]*?)\bsrc=(["'])([^"']+\.js(?:[?#][^"']*)?)\2([^>]*)>\s*<\/script\s*>/gi,
    (tag, before: string, _quote: string, ref: string, after: string) => {
      const path = resolveProjectAsset(ref, htmlFile.path);
      const js = path ? jsByPath.get(path) : undefined;
      if (js === undefined) return tag;
      const attrs = (before + " " + after)
        .replace(/\bsrc\s*=\s*(["']).*?\1/i, "")
        .replace(/\s+/g, " ")
        .trim();
      const safeJs = js.replace(/<\/script/gi, "<\\/script");
      return "<script" + (attrs ? " " + attrs : "") + ">" + safeJs + "</script>";
    },
  );

  return html;
}

function buildPythonPreview(files: Array<{ path: string; content: string }>): string {
  const pythonFiles = files
    .filter((file) => file.path.toLowerCase().endsWith(".py"))
    .sort((a, b) => {
      const priority = (path: string) =>
        /(^|\/)(main|app|run)\.py$/i.test(path) ? 0 : 1;
      return priority(a.path) - priority(b.path) || a.path.localeCompare(b.path);
    });

  const sections = pythonFiles.map((file) =>
    "<h2>" + escapeHtml(file.path) + "</h2><pre><code>" +
    escapeHtml(file.content) + "</code></pre>"
  ).join("");

  return previewDocument(
    "Python · Numination",
    "<div class=\"notice\"><strong>Vista de código Python.</strong> " +
      "Puedes inspeccionar los archivos aquí; ejecutar Python requiere un runtime de servidor o contenedor.</div>" +
      sections,
  );
}

function inlineMarkdown(value: string): string {
  return escapeHtml(value)
    .replace(/\x60([^\x60]+)\x60/g, "<code>$1</code>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function buildMarkdownPreview(files: Array<{ path: string; content: string }>): string {
  const markdown =
    files.find((file) => /^readme\.(md|markdown)$/i.test(file.path)) ??
    files.find((file) => /\.(md|markdown)$/i.test(file.path));
  if (!markdown) throw new Error("No se encontró un archivo Markdown.");

  const lines = markdown.content.split(/\r?\n/);
  const out: string[] = [];
  let codeLines: string[] | null = null;
  let inList = false;

  const closeList = () => {
    if (inList) out.push("</ul>");
    inList = false;
  };

  for (const line of lines) {
    if (/^\s*\x60\x60\x60/.test(line)) {
      closeList();
      if (codeLines === null) codeLines = [];
      else {
        out.push("<pre><code>" + escapeHtml(codeLines.join("\n")) + "</code></pre>");
        codeLines = null;
      }
      continue;
    }
    if (codeLines !== null) {
      codeLines.push(line);
      continue;
    }

    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) {
      closeList();
      const level = heading[1].length;
      out.push("<h" + level + ">" + inlineMarkdown(heading[2]) + "</h" + level + ">");
      continue;
    }

    const item = /^\s*[-*+]\s+(.+)$/.exec(line);
    if (item) {
      if (!inList) out.push("<ul>");
      inList = true;
      out.push("<li>" + inlineMarkdown(item[1]) + "</li>");
      continue;
    }

    closeList();
    if (/^\s*---+\s*$/.test(line)) {
      out.push("<hr>");
    } else if (line.trim()) {
      out.push("<p>" + inlineMarkdown(line) + "</p>");
    }
  }

  closeList();
  if (codeLines !== null) {
    out.push("<pre><code>" + escapeHtml(codeLines.join("\n")) + "</code></pre>");
  }

  return previewDocument(
    markdown.path + " · Numination",
    "<div class=\"notice\">Documento Markdown · " + escapeHtml(markdown.path) + "</div>" +
      out.join("\n"),
  );
}

function previewResponse(html: string, kind: PreviewKind): Response {
  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy":
        "sandbox allow-scripts allow-forms; default-src 'self' https: data: blob:; " +
        "img-src 'self' https: data: blob:; " +
        "style-src 'self' 'unsafe-inline' https: data:; " +
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https: data: blob:; " +
        "connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'",
      "X-Numination-Preview-Mode": kind,
    },
  });
}

export async function serveProjectPreview(req: Request, projectId: string, token: string | null): Promise<Response> {
  const previewUserId = token ? await previewTokenUserId(token, projectId) : null;
  if (!previewUserId) {
    return new Response("Preview no autorizado o expirado.", {
      status: 401,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }

  const { data: project, error: projectError } = await admin
    .from("Project")
    .select("id,name,userId")
    .eq("id", projectId)
    .maybeSingle();
  if (projectError) throw projectError;
  if (!project) return new Response("Proyecto no encontrado", { status: 404 });
  if (String((project as any).userId ?? "") !== previewUserId) {
    return new Response("No autorizado para este proyecto.", {
      status: 403,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  const { data: rows, error: filesError } = await admin
    .from("ProjectFile")
    .select("path,name,isDirectory,content")
    .eq("projectId", projectId)
    .eq("isDirectory", false)
    .order("path", { ascending: true });
  if (filesError) throw filesError;

  const sourceFiles = (rows ?? []).map((row: any) => ({
    path: String(row.path ?? row.name ?? ""),
    content: String(row.content ?? ""),
  }));
  const kind = getPreviewKind(sourceFiles);

  if (kind === "unsupported") {
    return new Response(
      "Proyecto sin archivos compatibles. Se admite Vite + React, HTML, Python y Markdown.",
      {
        status: 409,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Numination-Preview-Mode": "unsupported",
        },
      },
    );
  }

  if (kind === "html") return previewResponse(buildStaticHtmlPreview(sourceFiles), kind);
  if (kind === "python") return previewResponse(buildPythonPreview(sourceFiles), kind);
  if (kind === "markdown") return previewResponse(buildMarkdownPreview(sourceFiles), kind);

  return previewResponse(
    buildPreviewHtml(String(project.name ?? "Numination"), sourceFiles),
    kind,
  );
}
