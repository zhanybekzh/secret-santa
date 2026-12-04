"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui";

export function DrawButton({
  roomId,
  action,
  disabledReason,
}: {
  roomId: string;
  action: (roomId: string) => Promise<{ error: string | null } | undefined>;
  disabledReason?: string | null;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        disabled={pending || !!disabledReason}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const result = await action(roomId);
            if (result?.error) setError(result.error);
          });
        }}
      >
        {pending ? "Жеребьёвка…" : "Начать жеребьёвку"}
      </Button>
      {disabledReason && <p className="text-sm text-white/70">{disabledReason}</p>}
      {error && <p className="text-sm text-red-300">{error}</p>}
      <p className="text-xs text-white/50">Каждый получит пару на почту сразу после запуска.</p>
    </div>
  );
}
