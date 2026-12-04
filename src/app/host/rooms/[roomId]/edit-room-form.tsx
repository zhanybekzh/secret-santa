"use client";

import { useActionState, useState } from "react";
import { updateRoomDetails } from "../actions";
import { Button, FieldError, Input, Label, Select } from "@/components/ui";

export function EditRoomForm({
  roomId,
  name,
  budget,
  budgetCurrency,
  revealDate,
  location,
  meetingTime,
}: {
  roomId: string;
  name: string;
  budget: string | null;
  budgetCurrency: string;
  revealDate: string | null;
  location: string | null;
  meetingTime: string | null;
}) {
  const [open, setOpen] = useState(false);
  const action = updateRoomDetails.bind(null, roomId);
  const [state, formAction, pending] = useActionState(
    action,
    undefined as { error?: string; saved?: boolean } | undefined
  );

  if (!open) {
    return (
      <Button type="button" variant="ghost" onClick={() => setOpen(true)}>
        Изменить детали комнаты
      </Button>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="edit-name">Название обмена</Label>
        <Input id="edit-name" name="name" defaultValue={name} required />
      </div>
      <div className="flex gap-4">
        <div className="flex flex-1 flex-col gap-1.5">
          <Label htmlFor="edit-revealDate">Дата вскрытия</Label>
          <Input id="edit-revealDate" name="revealDate" type="date" defaultValue={revealDate ?? ""} />
        </div>
        <div className="flex flex-1 flex-col gap-1.5">
          <Label htmlFor="edit-budget">Бюджет подарка</Label>
          <div className="grid grid-cols-[1fr_7rem] gap-2">
            <Input id="edit-budget" name="budget" defaultValue={budget ?? ""} className="min-w-0" />
            <Select name="budgetCurrency" defaultValue={budgetCurrency} className="min-w-0">
              <option value="USD">USD $</option>
              <option value="KZT">KZT ₸</option>
            </Select>
          </div>
        </div>
      </div>
      <div className="flex gap-4">
        <div className="flex flex-1 flex-col gap-1.5">
          <Label htmlFor="edit-location">Место встречи</Label>
          <Input id="edit-location" name="location" defaultValue={location ?? ""} />
        </div>
        <div className="flex flex-1 flex-col gap-1.5">
          <Label htmlFor="edit-meetingTime">Время встречи</Label>
          <Input id="edit-meetingTime" name="meetingTime" defaultValue={meetingTime ?? ""} />
        </div>
      </div>
      <FieldError>{state?.error}</FieldError>
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Сохраняем…" : "Сохранить"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
          Отмена
        </Button>
        {!pending && state?.saved && <span className="self-center text-sm font-semibold text-accent">Сохранено ✓</span>}
      </div>
    </form>
  );
}
