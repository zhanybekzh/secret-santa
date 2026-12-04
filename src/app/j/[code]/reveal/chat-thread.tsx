"use client";

import { useActionState } from "react";
import { sendChatMessage } from "../actions";
import { Button, FieldError, Input } from "@/components/ui";

type ChatMessage = {
  id: string;
  senderRole: "GIVER" | "RECIPIENT";
  text: string;
};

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

  return (
    <div className="flex flex-col gap-3">
      <div className="flex max-h-64 flex-col gap-2 overflow-y-auto">
        {messages.length === 0 && <p className="text-sm text-muted">Пока нет сообщений.</p>}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
              m.senderRole === viewerRole ? "self-end bg-accent text-white" : "self-start bg-bg text-ink"
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>

      {/* key forces the input to remount (and clear) once a new message lands */}
      <form key={messages.length} action={formAction} className="flex gap-2">
        <Input name="text" placeholder={placeholder} className="flex-1" required />
        <Button type="submit" variant="secondary" disabled={pending}>
          {pending ? "…" : "→"}
        </Button>
      </form>
      <FieldError>{state?.error}</FieldError>
      <p className="text-xs text-muted">Сообщения {otherLabel}</p>
    </div>
  );
}
