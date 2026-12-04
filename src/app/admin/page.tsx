"use client";

import { useActionState } from "react";
import { loginAdmin } from "./actions";
import { Button, Card, Eyebrow, FieldError, Input, Label } from "@/components/ui";

export default function AdminLoginPage() {
  const [state, formAction, pending] = useActionState(loginAdmin, undefined as { error?: string } | undefined);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-16">
      <div className="flex max-w-sm flex-col items-center gap-2 text-center">
        <Eyebrow>Админ-панель</Eyebrow>
        <h1 className="text-2xl font-bold text-ink">Вход для администратора</h1>
      </div>

      <Card className="flex max-w-sm flex-col gap-4">
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Пароль</Label>
            <Input id="password" name="password" type="password" required autoFocus />
          </div>
          <FieldError>{state?.error}</FieldError>
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Входим…" : "Войти"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
