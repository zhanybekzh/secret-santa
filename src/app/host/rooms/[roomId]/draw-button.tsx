"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui";

export function DrawButton({
  roomId,
  action,
}: {
  roomId: string;
  action: (roomId: string) => Promise<{ error: string | null } | undefined>;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        disabled={pending}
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
      {error && <p className="text-sm text-red-300">{error}</p>}
      <p className="text-xs text-white/50">Каждый получит пару на почту сразу после запуска.</p>
    </div>
  );
}
