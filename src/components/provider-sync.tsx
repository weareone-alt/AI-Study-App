"use client";

import { useEffect, useRef } from "react";

import { getProviderConfig } from "@/lib/storage/provider-storage";
import { syncProviderAction } from "@/app/(app)/settings/actions";

export function ProviderSync() {
  const synced = useRef(false);

  useEffect(() => {
    if (synced.current) return;
    synced.current = true;

    const config = getProviderConfig();
    if (config) {
      syncProviderAction(config.provider, config.apiKey, config.model).catch(() => {});
    }
  }, []);

  return null;
}
