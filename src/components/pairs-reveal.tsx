"use client";

import { useState } from "react";
import { Button } from "@/components/ui";

export function PairsReveal({ pairs }: { pairs: Array<{ giver: string; recipient: string }> }) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <Button type="button" variant="ghost" onClick={() => setOpen(true)}>
        Показать пары
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-1 rounded-lg border border-border p-3 text-sm">
      {pairs.map(({ giver, recipient }) => (
        <div key={giver}>
          {giver} → <strong>{recipient}</strong>
        </div>
      ))}
      <button type="button" className="mt-1 w-fit text-xs text-muted hover:text-ink" onClick={() => setOpen(false)}>
        Скрыть
      </button>
    </div>
  );
}
