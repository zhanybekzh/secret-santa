"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { sendChatMessage } from "../actions";
import { Button, FieldError } from "@/components/ui";

type ChatMessage = {
  id: string;
  senderRole: "GIVER" | "RECIPIENT";
  text: string;
};

const BATCH_DELAY_MS = 2000;

export function ChatThread({
  code,
  giverId,
  viewerRole,
  otherLabel,
  placeholder,
  messages,
}: {
  code: string;
  giverId: string;
  viewerRole: "GIVER" | "RECIPIENT";
  otherLabel: string;
  placeholder: string;
  messages: ChatMessage[];
}) {
  const action = sendChatMessage.bind(null, code, giverId);
  const [state, formAction, pending] = useActionState(action, undefined as { error?: string } | undefined);

  const [draft, setDraft] = useState("");
  // Refs, not the `draft` state value, back the actual send logic: a timer
  // callback scheduled during one render must still see whatever was typed
  // by the time it fires, not a stale value closed over at schedule time.
  const draftRef = useRef("");
  const pendingLines = useRef<string[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hasQueued, setHasQueued] = useState(false);

  function updateDraft(value: string) {
    draftRef.current = value;
    setDraft(value);
  }

  function flush() {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    const lines = [...pendingLines.current, draftRef.current.trim()].filter(Boolean);
    pendingLines.current = [];
    setHasQueued(false);
    updateDraft("");
    if (lines.length === 0) return;

    const formData = new FormData();
    formData.set("text", lines.join("\n"));
    startTransition(() => {
      formAction(formData);
    });
  }

  function scheduleFlush() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, BATCH_DELAY_MS);
  }

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Enter" || e.shiftKey) return;
    e.preventDefault();
    // Several quick Enters just queue up lines instead of sending each one —
    // they're merged into a single message (and a single AI anonymize call)
    // once typing pauses, or immediately via the button.
    if (draftRef.current.trim()) {
      pendingLines.current.push(draftRef.current.trim());
      setHasQueued(true);
    }
    updateDraft("");
    scheduleFlush();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex max-h-64 flex-col gap-2 overflow-y-auto">
        {messages.length === 0 && <p className="text-sm text-muted">Пока нет сообщений.</p>}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-[85%] whitespace-pre-line rounded-lg px-3 py-2 text-sm ${
              m.senderRole === viewerRole ? "self-end bg-accent text-white" : "self-start bg-bg text-ink"
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <textarea
          value={draft}
          onChange={(e) => updateDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={1}
          className="w-full flex-1 resize-none rounded-lg border border-border bg-white px-3.5 py-3 text-[15px] text-ink placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <Button type="button" variant="secondary" disabled={pending} onClick={flush}>
          {pending ? "…" : "→"}
        </Button>
      </div>
      {hasQueued && (
        <p className="text-xs text-muted">Собираю твои сообщения — отправлю одним через пару секунд…</p>
      )}
      <FieldError>{state?.error}</FieldError>
      <p className="text-xs text-muted">Сообщения {otherLabel}</p>
    </div>
  );
}
