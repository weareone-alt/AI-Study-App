export type RateStatus = "ok" | "warning" | "critical" | "none";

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

  if (worst <= 0) {
    const reason = tokPct <= 0 ? "Token limit reached" : "Request limit reached";
    return { status: "critical", detail: reason, dotColor: "bg-red-500" };
  }

  if (worst <= 0.5) {
    const reason = tokPct < reqPct
      ? `${tokRemaining.toLocaleString()} tokens left`
      : `${reqRemaining} requests left`;
    return { status: "warning", detail: reason, dotColor: "bg-amber-500" };
  }

  return { status: "ok", detail: `${reqRemaining}/${reqLimit}`, dotColor: "bg-green-500" };
}
