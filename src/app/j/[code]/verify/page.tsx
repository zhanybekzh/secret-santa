"use client";

import { Suspense, use, useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { verifyParticipantCode } from "../actions";
import { Button, Card, Eyebrow, FieldError, Input } from "@/components/ui";

function VerifyForm({ code }: { code: string }) {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const name = searchParams.get("name") ?? "";

  const action = verifyParticipantCode.bind(null, code);
  const [state, formAction, pending] = useActionState(action, undefined as { error?: string } | undefined);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-16">
      <div className="flex max-w-md flex-col items-center gap-2 text-center">
        <Eyebrow>Шаг 2 из 3</Eyebrow>
        <h1 className="text-3xl font-bold text-ink">Проверим почту</h1>
        <p className="text-sm text-muted">Мы отправили 6-значный код на {email}</p>
      </div>

      <Card className="flex max-w-sm flex-col items-center gap-4">
        <form action={formAction} className="flex w-full flex-col items-center gap-4">
          <input type="hidden" name="email" value={email} />
          <input type="hidden" name="name" value={name} />
          <Input
            name="code"
            inputMode="numeric"
            maxLength={6}
            placeholder="123456"
            required
            className="text-center text-xl font-bold tracking-[0.3em]"
          />
          <FieldError>{state?.error}</FieldError>
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Проверяем…" : "Подтвердить →"}
          </Button>
        </form>
      </Card>
    </main>
  );
}

export default function VerifyPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  return (
    <Suspense>
      <VerifyForm code={code} />
    </Suspense>
  );
}
