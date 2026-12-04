"use client";

import { use, useActionState } from "react";
import { requestParticipantCode } from "./actions";
import { Button, Card, Eyebrow, FieldError, Input, Label } from "@/components/ui";

export default function JoinPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const action = requestParticipantCode.bind(null, code);
  const [state, formAction, pending] = useActionState(action, undefined as { error?: string } | undefined);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-16">
      <div className="flex max-w-md flex-col items-center gap-2 text-center">
        <Eyebrow>Шаг 1 из 3</Eyebrow>
        <h1 className="text-3xl font-bold text-ink">Вы в деле?</h1>
        <p className="text-sm text-muted">Присоединяйтесь к обмену подарками — код комнаты: {code}</p>
      </div>

      <Card className="flex max-w-sm flex-col gap-4">
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Ваше имя</Label>
            <Input id="name" name="name" placeholder="Например, Аня Смирнова" required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" placeholder="anya@gmail.com" required />
          </div>
          <FieldError>{state?.error}</FieldError>
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Отправляем код…" : "Получить код →"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
