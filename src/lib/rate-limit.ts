export type RateStatus = "full" | "good" | "half" | "low" | "critical" | "none";

export interface RateDisplay {
  status: RateStatus;
  detail: string;
  dotColor: string;
  resetIn: string;
}

export function parseResetTime(reset?: string): string {
  if (!reset) return "";
  let totalSeconds = 0;
  const parts = reset.matchAll(/(\d+(?:\.\d+)?)([a-z]+)/g);
  for (const match of parts) {
    const value = parseFloat(match[1]!);
    const unit = match[2];
    if (unit === "ms") totalSeconds += value / 1000;
    else if (unit === "s") totalSeconds += value;
    else if (unit === "m") totalSeconds += value * 60;
    else if (unit === "h") totalSeconds += value * 3600;
  }
  if (totalSeconds === 0) return reset;
  if (totalSeconds < 1) return "<1s";
  if (totalSeconds < 60) return `${Math.ceil(totalSeconds)}s`;
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.ceil(totalSeconds % 60);
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

export function computeRateDisplay(rl: {
  requestsRemaining?: number;
  requestsLimit?: number;
  tokensRemaining?: number;
  tokensLimit?: number;
  requestsReset?: string;
  tokensReset?: string;
} | null): RateDisplay {
  if (!rl || (rl.requestsLimit === undefined && rl.tokensLimit === undefined)) {
    return { status: "none", detail: "", dotColor: "bg-gray-400", resetIn: "" };
  }

  const reqRemaining = rl.requestsRemaining ?? 0;
  const reqLimit = rl.requestsLimit ?? 0;
  const tokRemaining = rl.tokensRemaining ?? 0;
  const tokLimit = rl.tokensLimit ?? 0;

  const reqPct = reqLimit > 0 ? reqRemaining / reqLimit : 1;
  const tokPct = tokLimit > 0 ? tokRemaining / tokLimit : 1;
  const worst = Math.min(reqPct, tokPct);
  const bottleneck = tokPct < reqPct ? "tokens" : "requests";
  const bottleneckVal = tokPct < reqPct ? tokRemaining.toLocaleString() : String(reqRemaining);
  const resetIn = tokPct < reqPct
    ? parseResetTime(rl.tokensReset)
    : parseResetTime(rl.requestsReset);

  if (worst <= 0) {
    return { status: "critical", detail: `${bottleneck} exhausted`, dotColor: "bg-red-600", resetIn };
  }
  if (worst <= 0.25) {
    return { status: "low", detail: `${bottleneckVal} ${bottleneck} left`, dotColor: "bg-orange-500", resetIn };
  }
  if (worst <= 0.5) {
    return { status: "half", detail: `${bottleneckVal} ${bottleneck} left`, dotColor: "bg-amber-400", resetIn };
  }
  if (worst <= 0.75) {
    return { status: "good", detail: `${reqRemaining}/${reqLimit}`, dotColor: "bg-green-400", resetIn: "" };
  }
  return { status: "full", detail: `${reqRemaining}/${reqLimit}`, dotColor: "bg-green-500", resetIn: "" };
}
