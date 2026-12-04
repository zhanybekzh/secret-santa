"use client";

import { useState } from "react";
import { Button } from "@/components/ui";

export function CopyLinkButton({ link, message }: { link: string; message?: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <Button
      type="button"
      variant="secondary"
      onClick={async () => {
        await navigator.clipboard.writeText(message ?? link);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? "Скопировано" : message ? "Скопировать приглашение" : "Скопировать ссылку"}
    </Button>
  );
}
