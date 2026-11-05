export type AiMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type ChatProvider =
  | "deepseek"
  | "gemini"
  | "openrouter"
  | "pollinations"
  | "mistral";

export type CoderProvider =
  | "codestral"
  | "pollinations-coder"
  | "openrouter-coder";

export type AiRequest = {
  systemInstruction: string;
  messages: AiMessage[];
};

export type AiResult<P extends string> = {
  text: string;
  provider: P;
};

export type AiFailureKind =
  | "timeout"
  | "http"
  | "empty"
  | "invalid_json"
  | "network"
  | "config";

export class AiProviderError extends Error {
  constructor(
    message: string,
    public readonly provider: string,
    public readonly kind: AiFailureKind,
    public readonly status?: number,
    public readonly retryable = true,
  ) {
    super(message);
    this.name = "AiProviderError";
  }
}
