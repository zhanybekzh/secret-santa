"use client";

import { useActionState } from "react";
import { saveProfile } from "../actions";
import { Button, Input, Label } from "@/components/ui";

export function ProfileForm({
  code,
  hobbies,
  wishlist,
}: {
  code: string;
  hobbies: string[];
  wishlist: string[];
}) {
  const action = saveProfile.bind(null, code);
  const [state, formAction, pending] = useActionState(action, undefined as { saved?: boolean } | undefined);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="hobbies">Хобби (через запятую)</Label>
        <Input
          id="hobbies"
          name="hobbies"
          placeholder="Настолки, кофе, чтение"
          defaultValue={hobbies.join(", ")}
        />
      </div>

      <div className="flex flex-col gap-3">
        <Label>3 идеи подарка (необязательно)</Label>
        <Input name="wish1" placeholder="Идея 1" defaultValue={wishlist[0] ?? ""} />
        <Input name="wish2" placeholder="Идея 2" defaultValue={wishlist[1] ?? ""} />
        <Input name="wish3" placeholder="Идея 3" defaultValue={wishlist[2] ?? ""} />
      </div>

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Сохраняем…" : "Сохранить"}
      </Button>

      {!pending && state?.saved && (
        <p className="text-center text-sm font-semibold text-accent">Сохранено ✓</p>
      )}
    </form>
  );
}
