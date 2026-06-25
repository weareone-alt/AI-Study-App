export type RateStatus = "full" | "good" | "half" | "low" | "critical" | "none";

export interface RateDisplay {
  status: RateStatus;
  detail: string;
  dotColor: string;
}

export function computeRateDisplay(rl: {
  requestsRemaining?: number;
  requestsLimit?: number;
  tokensRemaining?: number;
  tokensLimit?: number;
} | null): RateDisplay {
  if (!rl || (rl.requestsLimit === undefined && rl.tokensLimit === undefined)) {
    return { status: "none", detail: "", dotColor: "bg-gray-400" };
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

  if (worst <= 0) {
    return { status: "critical", detail: `${bottleneck} exhausted`, dotColor: "bg-red-600" };
  }
  if (worst <= 0.25) {
    return { status: "low", detail: `${bottleneckVal} ${bottleneck} left`, dotColor: "bg-orange-500" };
  }
  if (worst <= 0.5) {
    return { status: "half", detail: `${bottleneckVal} ${bottleneck} left`, dotColor: "bg-amber-400" };
  }
  if (worst <= 0.75) {
    return { status: "good", detail: `${reqRemaining}/${reqLimit}`, dotColor: "bg-green-400" };
  }
  return { status: "full", detail: `${reqRemaining}/${reqLimit}`, dotColor: "bg-green-500" };
}
