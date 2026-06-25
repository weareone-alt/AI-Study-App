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
  if (!rl || rl.requestsLimit === undefined || rl.requestsLimit === null) {
    return { status: "none", detail: "", dotColor: "bg-gray-400" };
  }

  const remaining = rl.requestsRemaining ?? 0;
  const limit = rl.requestsLimit;

  if (remaining <= 0) {
    return { status: "critical", detail: "Rate limit reached", dotColor: "bg-red-500" };
  }

  const pct = remaining / limit;
  if (pct <= 0.2) {
    return { status: "warning", detail: `${remaining} requests left`, dotColor: "bg-amber-500" };
  }

  return { status: "ok", detail: `${remaining}/${limit}`, dotColor: "bg-green-500" };
}
