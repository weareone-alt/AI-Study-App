export function emitUsageChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("usage-changed"));
  }
}

export function onUsageChanged(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("usage-changed", callback);
  return () => window.removeEventListener("usage-changed", callback);
}
