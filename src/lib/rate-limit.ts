export type RateStatus = "full" | "good" | "half" | "low" | "critical" | "none";

export interface RateDisplay {
  status: RateStatus;
  detail: string;
  dotColor: string;
  resetIn: string;
}

function parseResetTime(reset?: string): string {
  if (!reset) return "";
  const match = reset.match(/(\d+(\.\d+)?)([a-z]+)/);
  if (!match) return reset;
  const value = parseFloat(match[1]!);
  const unit = match[3];
  if (unit === "ms") return value > 1000 ? `${Math.ceil(value / 1000)}s` : "<1s";
  if (unit === "s") return `${Math.ceil(value)}s`;
  if (unit === "m") return `${Math.ceil(value)}m`;
  return reset;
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
