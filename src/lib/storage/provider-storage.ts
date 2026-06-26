const PROVIDER_KEY = "ai-study-app:provider-config";
const PROVIDER_SETTINGS_KEY = "ai-study-app:provider-settings";

export interface ProviderConfig {
  provider: "ollama" | "groq" | "gemini" | "openai" | "anthropic";
  apiKey?: string;
  model?: string;
}

type ProviderSettings = Partial<Record<ProviderConfig["provider"], { apiKey?: string; model?: string }>>;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function getProviderSettings(provider: ProviderConfig["provider"]): { apiKey?: string; model?: string } {
  const settings = readPerProviderSettings();
  return settings[provider] ?? {};
}

function readPerProviderSettings(): ProviderSettings {
  if (!isBrowser()) return {};
  try {
    const raw = localStorage.getItem(PROVIDER_SETTINGS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
    return parsed as ProviderSettings;
  } catch {
    return {};
  }
}

function writePerProviderSettings(settings: ProviderSettings): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(PROVIDER_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // fail silently
  }
}

export function saveProviderConfig(config: ProviderConfig): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(PROVIDER_KEY, JSON.stringify({ provider: config.provider }));

    const settings = readPerProviderSettings();
    settings[config.provider] = {
      apiKey: config.apiKey,
      model: config.model,
    };
    writePerProviderSettings(settings);
  } catch {
    // fail silently
  }
}

export function getProviderConfig(): ProviderConfig | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(PROVIDER_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    const validProviders = ["ollama", "groq", "gemini", "openai", "anthropic"];
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "provider" in parsed &&
      typeof (parsed as Record<string, unknown>).provider === "string" &&
      validProviders.includes((parsed as Record<string, unknown>).provider as string)
    ) {
      const provider = (parsed as Record<string, unknown>).provider as ProviderConfig["provider"];
      const obj = parsed as Record<string, unknown>;
      const settings = readPerProviderSettings();
      let saved = settings[provider];
      if (!saved) {
        const legacyApiKey = obj.apiKey;
        if (typeof legacyApiKey === "string" && legacyApiKey.length > 0) {
          saved = { apiKey: legacyApiKey };
          settings[provider] = saved;
          writePerProviderSettings(settings);
        }
      }
      if (obj.model || obj.apiKey) {
        try {
          localStorage.setItem(PROVIDER_KEY, JSON.stringify({ provider }));
        } catch { /* ignore */ }
      }
      return {
        provider,
        apiKey: saved?.apiKey,
        model: saved?.model,
      };
    }
    return null;
  } catch {
    return null;
  }
}


export const PROVIDER_OPTIONS = [
  {
    value: "ollama",
    label: "Ollama (Local)",
    requiresKey: false,
    description: "Run AI locally on your computer. No internet needed. Free forever. Requires Ollama installed from ollama.com.",
    keyUrl: "https://ollama.com",
    defaultModel: "qwen2.5:32b",
    localInfo: {
      installUrl: "https://ollama.com",
      models: [
        { name: "qwen2.5:32b", ram: "24GB+ VRAM", speed: "Medium", quality: "Best local", size: "19GB" },
        { name: "qwen2.5:14b", ram: "12GB+ VRAM", speed: "Fast", quality: "Good", size: "9GB" },
        { name: "qwen2.5:7b", ram: "6GB+ VRAM", speed: "Very fast", quality: "OK", size: "4.7GB" },
        { name: "phi4:14b", ram: "12GB+ VRAM", speed: "Fast", quality: "Good", size: "9GB" },
        { name: "gemma3:4b", ram: "4GB+ VRAM", speed: "Very fast", quality: "Basic", size: "3GB" },
      ],
    },
  },
  {
    value: "groq",
    label: "Groq (Free)",
    requiresKey: true,
    description: "Fast cloud AI with free tier. Best free option for quality.",
    keyUrl: "https://console.groq.com/keys",
    defaultModel: "llama-3.3-70b-versatile",
  },
  {
    value: "gemini",
    label: "Google Gemini (Free)",
    requiresKey: true,
    description: "Google's AI with generous free tier (1500 req/day). Get a free key at aistudio.google.com.",
    keyUrl: "https://aistudio.google.com/apikey",
    defaultModel: "gemini-2.0-flash-lite",
    models: [
      { name: "gemini-2.0-flash-lite", rpm: "30 RPM", quality: "Fast, good for study content" },
      { name: "gemini-2.0-flash", rpm: "15 RPM", quality: "Better quality, slower limit" },
      { name: "gemini-1.5-flash-latest", rpm: "15 RPM", quality: "Stable, good structured output" },
    ],
  },
  {
    value: "openai",
    label: "OpenAI",
    requiresKey: true,
    description: "GPT models. Paid — requires billing account.",
    keyUrl: "https://platform.openai.com/api-keys",
    defaultModel: "gpt-4.1-mini",
  },
  {
    value: "anthropic",
    label: "Anthropic",
    requiresKey: true,
    description: "Claude models. Paid — requires billing account.",
    keyUrl: "https://console.anthropic.com/settings/keys",
    defaultModel: "claude-haiku-4-5-latest",
  },
] as const;
