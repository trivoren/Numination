"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { FileText, Folder, Terminal, Code, LogOut, RefreshCw } from "lucide-react";
import { fetchWithTimeout } from "@/lib/fetchWithTimeout";

type ProjectFile = {
  name: string;
  path: string;
  type: "file" | "folder";
  children?: ProjectFile[];
};

type CoderFile = {
  path: string;
  content: string;
  language?: string | null;
};

function FileIcon({ type, className }: { type: "file" | "folder"; className?: string }) {
  return type === "folder" ? (
    <Folder className={`w-4 h-4 ${className ?? ""}`} />
  ) : (
    <FileText className={`w-4 h-4 ${className ?? ""}`} />
  );
}

function terminalLineClass(line: string): string {
  if (line.startsWith("> ")) return "text-blue-400";
  if (/error/i.test(line)) return "text-red-400";
  if (/guardado|creado/i.test(line)) return "text-green-400";
  return "text-gray-300";
}

export default function CoderPage() {
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [filesLoading, setFilesLoading] = useState(true);
  const [filesError, setFilesError] = useState(false);
  const [openFile, setOpenFile] = useState<ProjectFile | null>(null);
  const [fileContent, setFileContent] = useState("");
  const [isDirty, setIsDirty] = useState(false);
  const [terminalLines, setTerminalLines] = useState<string[]>([]);
  const [terminalInput, setTerminalInput] = useState("");
  const terminalRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);

  const loadFiles = useCallback(async () => {
    setFilesLoading(true);
    setFilesError(false);
    try {
      const res = await fetchWithTimeout("/api/projects", {
        method: "GET",
        headers: { Accept: "application/json" },
      }, 5000);
      if (!res.ok) throw new Error("No se pudieron cargar los archivos");
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      const list = Array.isArray(data.projects) ? data.projects : [];
      setFiles(
        list.map((p: Record<string, unknown>) => ({
          name: String(p.name || "Proyecto"),
          path: String(p.id || p.path || ""),
          type: "folder",
          children: Array.isArray(p.files)
            ? (p.files as Record<string, unknown>[]).map((f) => ({
                name: String(f.name || f.path || "archivo"),
                path: String(f.path || f.name || ""),
                type: "file",
              }))
            : [],
        }))
      );
    } catch {
      setFilesError(true);
    } finally {
      setFilesLoading(false);
    }
  }, []);

  const loadFile = useCallback(async (path: string) => {
    try {
      const res = await fetchWithTimeout(`/api/projects/${encodeURIComponent(path)}/files`, {
        method: "GET",
        headers: { Accept: "application/json" },
      }, 5000);
      if (!res.ok) throw new Error("No se pudo cargar el archivo");
      const data = (await res.json().catch(() => ({}))) as CoderFile & Record<string, unknown>;
      setFileContent(data.content || "");
      setIsDirty(false);
    } catch {
      setFileContent("Error al cargar el archivo.");
    }
  }, []);

  const saveFile = useCallback(async () => {
    if (!openFile) return;
    try {
      const res = await fetchWithTimeout(`/api/projects/${encodeURIComponent(openFile.path)}/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: fileContent }),
      }, 5000);
      if (!res.ok) throw new Error("No se pudo guardar");
      setIsDirty(false);
      addTerminalLine("Archivo guardado correctamente.", "success");
    } catch {
      addTerminalLine("Error al guardar el archivo.", "error");
    }
  }, [openFile, fileContent]);

  const addTerminalLine = useCallback(
    (text: string, kind: "info" | "success" | "error" | "cmd" = "info") => {
      setTerminalLines((prev) => [...prev, text]);
      if (terminalRef.current) {
        terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
      }
    },
    []
  );

  useEffect(() => {
    void loadFiles();
  }, [loadFiles]);

  const handleFileClick = (file: ProjectFile) => {
    if (file.type === "file") {
      setOpenFile(file);
      void loadFile(file.path);
      addTerminalLine(`> open ${file.name}`, "cmd");
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    void saveFile();
  };

  const handleEditorChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFileContent(e.target.value);
    setIsDirty(true);
  };

  const handleTerminalSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cmd = terminalInput.trim();
    if (!cmd) return;
    addTerminalLine(`> ${cmd}`, "cmd");
    setTerminalInput("");
    // Simula respuesta de terminal
    setTimeout(() => {
      addTerminalLine(`Comando '${cmd}' ejecutado (simulado).`, "info");
    }, 600);
  };

  const handleNewFile = () => {
    const name = prompt("Nombre del nuevo archivo:");
    if (!name) return;
    addTerminalLine(`> crear archivo ${name}`, "cmd");
    setTimeout(() => {
      addTerminalLine(`Archivo '${name}' creado (simulado).`, "success");
    }, 500);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#0f1115] text-gray-200">
      {/* Sidebar de archivos */}
      <aside className="w-[280px] h-full flex flex-col border-r border-gray-800 bg-[#0f1115]">
        <div className="p-3 border-b border-gray-800 flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
            C
          </div>
          <div>
            <div className="text-sm font-semibold text-white">Numination Coder</div>
            <div className="text-[10px] text-gray-500 uppercase tracking-wider">IDE web</div>
          </div>
        </div>

        <div className="p-2">
          <div className="flex items-center gap-2 mb-2">
            <button
              type="button"
              onClick={loadFiles}
              className="w-auto flex items-center gap-1.5 rounded-md border border-[#2a2f38] bg-transparent px-2 py-1.5 text-xs text-gray-300 hover:bg-[#161920] transition-colors"
              title="Recargar árbol de archivos"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={handleNewFile}
              className="ml-auto w-auto flex items-center gap-1.5 rounded-md border border-[#2a2f38] bg-transparent px-2 py-1.5 text-xs text-gray-300 hover:bg-[#161920] transition-colors"
              title="Nuevo archivo"
            >
              <Code className="w-3 h-3" /> Nuevo
            </button>
          </div>

          {filesLoading ? (
            <div className="space-y-1.5 px-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-8 rounded-md bg-[#161920] animate-pulse" />
              ))}
            </div>
          ) : filesError ? (
            <div className="px-2 py-2 text-center text-xs text-red-400">
              <button
                type="button"
                onClick={loadFiles}
                className="text-blue-400 underline underline-offset-2 hover:text-blue-300"
              >
                Reintentar
              </button>
            </div>
          ) : (
            <nav className="space-y-0.5 px-1">
              {files.map((folder) => (
                <div key={folder.path} className="mb-2">
                  <div className="flex items-center gap-1.5 mb-1 px-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <Folder className="w-3 h-3" /> {folder.name}
                  </div>
                  <div className="space-y-0.5 ml-2">
                    {folder.children?.map((file) => (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => handleFileClick(file)}
                        className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs text-left transition-colors ${
                          openFile?.path === file.path
                            ? "bg-blue-600/20 text-blue-300 border border-blue-500/40"
                            : "text-gray-300 hover:bg-[#161920] hover:text-white"
                        }`}
                      >
                        <FileIcon type="file" className="text-gray-500 shrink-0" />
                        <span className="truncate">{file.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </nav>
          )}
        </div>

        <div className="mt-auto p-3 border-t border-gray-800">
          <button
            type="button"
            onClick={() => {
              // logout
            }}
            className="w-full flex items-center gap-2 rounded-md border border-transparent px-2 py-1.5 text-xs text-gray-400 hover:bg-[#161920] hover:text-white transition-colors"
          >
            <LogOut className="w-3 h-3" /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Editor + terminal */}
      <div className="flex-1 h-full flex flex-col bg-[#0f1115] relative">
        <div className="flex-1 flex flex-col min-w-0">
          {/* Barra superior del editor */}
          <div className="flex items-center gap-2 border-b border-gray-800 bg-[#161920]/50 px-3 py-2">
            {openFile ? (
              <div className="flex items-center gap-2 overflow-hidden">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-medium text-gray-200 truncate max-w-[200px]">
                  {openFile.name}
                </span>
                {isDirty && (
                  <span className="text-[10px] text-yellow-400">· sin guardar</span>
                )}
              </div>
            ) : (
              <span className="text-xs text-gray-500">Selecciona un archivo del explorador</span>
            )}
            <div className="ml-auto flex gap-1">
              <button
                type="button"
                disabled={!openFile || !isDirty}
                onClick={handleSave}
                className="disabled:opacity-50 disabled:pointer-events-none px-2 py-1 rounded-md text-xs text-gray-400 hover:text-white transition-colors"
              >
                Guardar
              </button>
            </div>
          </div>

          {/* Editor */}
          <div className="flex-1 overflow-hidden relative">
            <textarea
              ref={editorRef}
              value={openFile ? fileContent : ""}
              onChange={handleEditorChange}
              placeholder="Selecciona un archivo para editar…"
              disabled={!openFile}
              spellCheck={false}
              className="w-full h-full p-4 font-mono text-sm text-gray-200 bg-transparent outline-none resize-none disabled:bg-transparent disabled:text-gray-600 disabled:cursor-not-allowed"
            />
            {!openFile && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-600">
                <Code className="w-16 h-16 mb-2 opacity-20" />
                <p className="text-sm">Abre un archivo desde el explorador de la izquierda</p>
              </div>
            )}
          </div>
        </div>

        {/* Terminal */}
        <div className="h-[35%] border-t border-gray-800 bg-[#07070a] flex flex-col">
          <div className="flex items-center justify-between border-b border-gray-800 bg-[#161920] px-3 py-1.5">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-green-400">
              <Terminal className="w-3 h-3" /> Terminal
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                className="w-6 h-6 rounded-md border border-[#2a2f38] bg-[#161920] text-xs text-gray-300 hover:bg-[#1f2430] transition-colors"
                title="Limpiar terminal"
              >
                <span className="text-[10px]">□</span>
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 font-mono text-xs space-y-1" ref={terminalRef}>
            {terminalLines.length === 0 && (
              <div className="text-gray-600">Terminal lista. Escribe un comando abajo.</div>
            )}
            {terminalLines.map((line, i) => (
              <div key={i} className={`font-mono text-xs ${terminalLineClass(line)}`}>
                {line}
              </div>
            ))}
          </div>
          <form onSubmit={handleTerminalSubmit} className="border-t border-gray-800 bg-[#07070a] px-3 py-2">
            <input
              autoFocus
              value={terminalInput}
              onChange={(e) => setTerminalInput(e.target.value)}
              placeholder="Escribe un comando…"
              className="w-full bg-transparent border-none outline-none text-xs text-gray-200 placeholder-gray-600"
            />
          </form>
        </div>
      </div>
    </div>
  );
}
