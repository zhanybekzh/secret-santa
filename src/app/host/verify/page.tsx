"use client";

import { Suspense, useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { verifyHostCode } from "../actions";
import { Button, Card, Eyebrow, FieldError, Input, Label } from "@/components/ui";

function VerifyForm() {
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const name = params.get("name") ?? "";
  const [state, formAction, pending] = useActionState(verifyHostCode, undefined as { error?: string } | undefined);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-16">
      <div className="flex max-w-md flex-col items-center gap-2 text-center">
        <Eyebrow>Шаг 2 из 2</Eyebrow>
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

export default function HostVerifyPage() {
  return (
    <Suspense>
      <VerifyForm />
    </Suspense>
  );
}
