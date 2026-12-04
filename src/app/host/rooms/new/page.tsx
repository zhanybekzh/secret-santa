"use client";

import { useActionState } from "react";
import { createRoom } from "../actions";
import { Button, Card, Eyebrow, FieldError, Input, Label, Select } from "@/components/ui";

export default function NewRoomPage() {
  const [state, formAction, pending] = useActionState(createRoom, undefined as { error?: string } | undefined);

  return (
    <main className="flex flex-1 flex-col items-center gap-8 px-6 py-16">
      <div className="flex max-w-xl flex-col items-center gap-2 text-center">
        <Eyebrow>Тайный Санта</Eyebrow>
        <h1 className="text-3xl font-bold text-ink">Создайте комнату для обмена подарками</h1>
        <p className="text-muted">
          Добавить друзей и исключения можно будет на следующем шаге, в лобби комнаты.
        </p>
      </div>

      <Card className="flex max-w-lg flex-col gap-5">
        <form action={formAction} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Название обмена</Label>
            <Input id="name" name="name" placeholder="Новогодняя почта 2027" required />
          </div>
          <div className="flex gap-4">
            <div className="flex flex-1 flex-col gap-1.5">
              <Label htmlFor="revealDate">Дата вскрытия</Label>
              <Input id="revealDate" name="revealDate" type="date" />
            </div>
            <div className="flex flex-1 flex-col gap-1.5">
              <Label htmlFor="budget">Бюджет подарка</Label>
              <div className="grid grid-cols-[1fr_7rem] gap-2">
                <Input id="budget" name="budget" placeholder="25" className="min-w-0" />
                <Select name="budgetCurrency" defaultValue="USD" className="min-w-0">
                  <option value="USD">USD $</option>
                  <option value="KZT">KZT ₸</option>
                </Select>
              </div>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex flex-1 flex-col gap-1.5">
              <Label htmlFor="location">Место встречи</Label>
              <Input id="location" name="location" placeholder="Квартира Ани, ул. Пушкина 10" />
            </div>
            <div className="flex flex-1 flex-col gap-1.5">
              <Label htmlFor="meetingTime">Время встречи</Label>
              <Input id="meetingTime" name="meetingTime" placeholder="31 декабря, 19:00" />
            </div>
          </div>
          <FieldError>{state?.error}</FieldError>
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Создаём…" : "Создать комнату"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
