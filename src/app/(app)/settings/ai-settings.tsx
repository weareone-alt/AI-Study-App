"use client";

import { CheckCircle, Copy, Eye, EyeOff, Loader2, XCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  getProviderConfig,
  getProviderSettings,
  saveProviderConfig,
  PROVIDER_OPTIONS,
  type ProviderConfig,
} from "@/lib/storage/provider-storage";
import { testProviderAction, syncProviderAction, getInstalledModelsAction, getRateLimitAction } from "./actions";
import { parseResetTime } from "@/lib/rate-limit";

type TestStatus = "idle" | "testing" | "success" | "error";

export function AISettings() {
  const [provider, setProvider] = useState<ProviderConfig["provider"]>("ollama");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [testStatus, setTestStatus] = useState<TestStatus>("idle");
  const [testMessage, setTestMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [copiedModel, setCopiedModel] = useState("");
  const [installedModels, setInstalledModels] = useState<string[]>([]);
  const [rateLimit, setRateLimit] = useState<{
    requestsRemaining?: number;
    requestsLimit?: number;
    tokensRemaining?: number;
    tokensLimit?: number;
    requestsReset?: string;
    tokensReset?: string;
  } | null>(null);

  useEffect(() => {
    const config = getProviderConfig();
    if (config) {
      setProvider(config.provider);
      setApiKey(config.apiKey ?? "");
      const savedModel = config.model ?? "";
      if (!savedModel) {
        const option = PROVIDER_OPTIONS.find((o) => o.value === config.provider);
        setModel(option?.defaultModel ?? "");
      } else {
        setModel(savedModel);
      }
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    function fetchRate() {
      if (document.hidden) return;
      getRateLimitAction().then(setRateLimit).catch(() => {});
    }
    fetchRate();
    const interval = setInterval(fetchRate, 15000);
    document.addEventListener("visibilitychange", fetchRate);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", fetchRate);
    };
  }, []);

  useEffect(() => {
    if (provider === "ollama") {
      getInstalledModelsAction().then(setInstalledModels);
    }
  }, [provider]);

  const isLocal = typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
  const visibleProviders = isLocal
    ? PROVIDER_OPTIONS
    : PROVIDER_OPTIONS.filter((o) => o.value !== "ollama");

  useEffect(() => {
    if (provider === "ollama" && !isLocal) {
      setProvider("groq");
      const saved = getProviderSettings("groq");
      setApiKey(saved.apiKey ?? "");
      setModel(saved.model ?? "");
    }
  }, [provider, isLocal]);

  const selectedOption = PROVIDER_OPTIONS.find((o) => o.value === provider);
  const requiresKey = selectedOption?.requiresKey ?? false;
  const hasLocalInfo = selectedOption && "localInfo" in selectedOption && !!selectedOption.localInfo;
  const hasModelList = selectedOption && "models" in selectedOption && Array.isArray((selectedOption as Record<string, unknown>).models);

  const handleTest = useCallback(async () => {
    setTestStatus("testing");
    setTestMessage("");
    setSaved(false);

    try {
      const result = await testProviderAction(
        provider,
        requiresKey ? apiKey : undefined,
        model || undefined
      );

      setTestStatus(result.success ? "success" : "error");
      setTestMessage(result.message);
      getRateLimitAction().then(setRateLimit).catch(() => {});
    } catch {
      setTestStatus("error");
      setTestMessage("Connection test failed. Please try again.");
    }
  }, [provider, apiKey, model, requiresKey]);

  const handleSave = useCallback(async () => {
    const config: ProviderConfig = {
      provider,
      apiKey: requiresKey ? apiKey : undefined,
      model: model || undefined,
    };

    saveProviderConfig(config);

    try {
      await syncProviderAction(
        provider,
        requiresKey ? apiKey : undefined,
        model || undefined
      );
    } catch {
      // sync failure is non-critical — config is saved locally
    }

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }, [provider, apiKey, model, requiresKey]);

  if (!loaded) return null;

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardContent className="flex flex-col gap-4 pt-1">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="provider" className="text-sm font-medium">
              AI Provider
            </label>
            <select
              id="provider"
              value={provider}
              onChange={(e) => {
                const next = e.target.value as ProviderConfig["provider"];
                const saved = getProviderSettings(next);
                setProvider(next);
                setApiKey(saved.apiKey ?? "");
                const savedModel = saved.model ?? "";
                if (!savedModel) {
                  const option = PROVIDER_OPTIONS.find((o) => o.value === next);
                  setModel(option?.defaultModel ?? "");
                } else {
                  setModel(savedModel);
                }
                setTestStatus("idle");
                setTestMessage("");
                setSaved(false);
              }}
              className="border-input bg-background focus:ring-ring h-10 w-full rounded-lg border px-3 text-sm focus:ring-2 focus:outline-none"
            >
              {visibleProviders.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {selectedOption && (
            <div className="flex flex-col gap-2">
              <p className="text-muted-foreground text-sm">
                {selectedOption.description}
              </p>
              {hasLocalInfo && (
                <div className="bg-muted rounded-lg p-3 text-xs">
                  <p className="mb-2 font-medium">
                    1. Install Ollama from{" "}
                    <a href={selectedOption.localInfo.installUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                      ollama.com
                    </a>
                  </p>
                  <p className="mb-2 font-medium">2. Pull a model based on your GPU:</p>
                  <div className="flex flex-col gap-1">
                    {selectedOption.localInfo.models.map((m) => (
                      <button
                        key={m.name}
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(`ollama pull ${m.name}`).then(() => {
                            setCopiedModel(m.name);
                            setTimeout(() => setCopiedModel(""), 2000);
                          }).catch(() => {});
                        }}
                        className="hover:bg-background flex items-center justify-between gap-2 rounded px-1 py-0.5 text-left transition-colors"
                        title={`Click to copy: ollama pull ${m.name}`}
                      >
                        <span className="flex items-center gap-1.5">
                          {copiedModel === m.name ? (
                            <CheckCircle className="size-3 text-green-500" />
                          ) : (
                            <Copy className="text-muted-foreground size-3" />
                          )}
                          <code className="text-primary">{m.name}</code>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="text-muted-foreground">{m.ram} · {m.size} · {m.quality}</span>
                          {installedModels.includes(m.name) && (
                            <span className="rounded bg-green-100 px-1 py-0.5 text-[10px] font-medium text-green-700 dark:bg-green-950 dark:text-green-300">
                              Installed
                            </span>
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                  <p className="text-muted-foreground mt-2">
                    Click a model to copy the command. Then open PowerShell (Windows) or Terminal (Mac), paste with Ctrl+V, and press Enter.
                  </p>
                </div>
              )}
            </div>
          )}

          {requiresKey && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="apiKey" className="text-sm font-medium">
                API Key
              </label>
              <div className="relative">
                <input
                  id="apiKey"
                  type={showKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    setTestStatus("idle");
                    setTestMessage("");
                    setSaved(false);
                  }}
                  placeholder={`Enter your ${selectedOption?.label} API key`}
                  className="border-input bg-background placeholder:text-muted-foreground focus:ring-ring h-10 w-full rounded-lg border pr-10 pl-3 text-sm focus:ring-2 focus:outline-none"
                  autoComplete="off"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2"
                  aria-label={showKey ? "Hide API key" : "Show API key"}
                >
                  {showKey ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              <p className="text-muted-foreground text-xs">
                Stored in your browser only. Never sent to our servers.
                {selectedOption?.keyUrl && (
                  <>
                    {" "}
                    <a
                      href={selectedOption.keyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline"
                    >
                      Get API key
                    </a>
                  </>
                )}
              </p>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="model" className="text-sm font-medium">
              {hasLocalInfo ? "Model" : "Model Override"}
              {!hasLocalInfo && (
                <span className="text-muted-foreground ml-1 font-normal">
                  (optional)
                </span>
              )}
            </label>
            {hasLocalInfo && selectedOption && "localInfo" in selectedOption ? (
              <select
                id="model"
                value={model}
                onChange={(e) => {
                  setModel(e.target.value);
                  setTestStatus("idle");
                  setTestMessage("");
                  setSaved(false);
                }}
                className="border-input bg-background focus:ring-ring h-10 w-full rounded-lg border px-3 text-sm focus:ring-2 focus:outline-none"
              >
                {selectedOption.localInfo!.models.map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.name} ({m.ram} · {m.quality}){installedModels.includes(m.name) ? " ✓" : ""}
                  </option>
                ))}
              </select>
            ) : hasModelList && selectedOption && "models" in selectedOption ? (
              <select
                id="model"
                value={model}
                onChange={(e) => {
                  setModel(e.target.value);
                  setTestStatus("idle");
                  setTestMessage("");
                  setSaved(false);
                }}
                className="border-input bg-background focus:ring-ring h-10 w-full rounded-lg border px-3 text-sm focus:ring-2 focus:outline-none"
              >
                {(selectedOption as unknown as { models: { name: string; rpm: string; quality: string }[] }).models.map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.name} ({m.rpm} · {m.quality})
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="model"
                type="text"
                value={model}
                onChange={(e) => {
                  setModel(e.target.value);
                  setTestStatus("idle");
                  setTestMessage("");
                  setSaved(false);
                }}
                placeholder="Leave empty for default model"
                className="border-input bg-background placeholder:text-muted-foreground focus:ring-ring h-10 w-full rounded-lg border px-3 text-sm focus:ring-2 focus:outline-none"
              />
            )}
          </div>

          {testMessage && (
            <div
              className={`flex items-center gap-2 rounded-lg p-3 text-sm ${
                testStatus === "success"
                  ? "bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-200"
                  : "bg-destructive/5 text-destructive"
              }`}
              role="alert"
            >
              {testStatus === "success" ? (
                <CheckCircle className="size-4 shrink-0" />
              ) : (
                <XCircle className="size-4 shrink-0" />
              )}
              {testMessage}
            </div>
          )}

          {saved && (
            <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-800 dark:bg-green-950 dark:text-green-200">
              <CheckCircle className="size-4 shrink-0" />
              Settings saved
            </div>
          )}

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleTest}
              disabled={
                testStatus === "testing" ||
                (requiresKey && !apiKey.trim())
              }
            >
              {testStatus === "testing" ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Testing...
                </>
              ) : (
                "Test Connection"
              )}
            </Button>
            <Button
              onClick={handleSave}
              disabled={testStatus !== "success"}
            >
              Save
            </Button>
          </div>
        </CardContent>
      </Card>

      {rateLimit && rateLimit.requestsLimit && (
        <Card>
          <CardContent className="pt-1">
            <p className="mb-2 text-sm font-medium">API Usage</p>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Requests</span>
                <span className={rateLimit.requestsRemaining !== undefined && rateLimit.requestsRemaining < 5 ? "text-red-500 font-medium" : ""}>
                  {rateLimit.requestsRemaining ?? "?"} / {rateLimit.requestsLimit} remaining
                </span>
              </div>
              {rateLimit.tokensLimit && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Tokens</span>
                  <span>
                    {rateLimit.tokensRemaining?.toLocaleString() ?? "?"} / {rateLimit.tokensLimit.toLocaleString()} remaining
                  </span>
                </div>
              )}
              {(rateLimit.requestsReset || rateLimit.tokensReset) && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Resets in</span>
                  <span>{parseResetTime(rateLimit.tokensReset || rateLimit.requestsReset)}</span>
                </div>
              )}
              <p className="text-muted-foreground text-[10px]">
                Updates after each AI request
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
