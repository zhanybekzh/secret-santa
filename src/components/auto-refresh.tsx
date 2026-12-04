"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Periodically re-fetches the current Server Component tree so lists (e.g. a
 * room's participants) feel "live" without needing a websocket/pub-sub
 * backend. Pauses while the tab is in the background (no point burning
 * requests on a hidden tab) and refreshes immediately when it regains focus.
 */
export function AutoRefresh({ intervalMs = 3000 }: { intervalMs?: number }) {
  const router = useRouter();

  useEffect(() => {
    let id: ReturnType<typeof setInterval> | null = null;

    function start() {
      if (id) return;
      id = setInterval(() => router.refresh(), intervalMs);
    }
    function stop() {
      if (!id) return;
      clearInterval(id);
      id = null;
    }
    function handleVisibility() {
      if (document.hidden) {
        stop();
      } else {
        router.refresh();
        start();
      }
    }

    if (!document.hidden) start();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [router, intervalMs]);

  return null;
}
