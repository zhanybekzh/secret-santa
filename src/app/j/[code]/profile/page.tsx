import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getParticipantId } from "@/lib/session";
import { Button, Card, Eyebrow, Input, Label } from "@/components/ui";
import { saveProfile } from "../actions";

export default async function ProfilePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const room = await prisma.room.findUnique({ where: { code: code.toUpperCase() } });
  if (!room) redirect("/");

  const session = await getParticipantId(room.code);
  if (!session) redirect(`/j/${room.code}`);

  if (room.status === "DRAWN") redirect(`/j/${room.code}/reveal`);

  const participant = await prisma.participant.findUnique({ where: { id: session.participantId } });
  if (!participant) redirect(`/j/${room.code}`);

  const boundSave = saveProfile.bind(null, room.code);

  return (
    <main className="flex flex-1 flex-col items-center gap-8 px-6 py-16">
      <div className="flex max-w-md flex-col items-center gap-2 text-center">
        <Eyebrow>Шаг 3 из 3</Eyebrow>
        <h1 className="text-3xl font-bold text-ink">Расскажите Санте о себе</h1>
        <p className="text-sm text-muted">Это увидит только тот, кто вам достанется</p>
        {room.budget && (
          <span className="mt-1 rounded-md bg-accent-light px-3 py-1.5 text-xs font-bold text-accent">
            Бюджет от хоста: {room.budget}
          </span>
        )}
      </div>

      <Card className="flex max-w-xl flex-col gap-6">
        <form action={boundSave} className="flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="hobbies">Хобби (через запятую)</Label>
            <Input
              id="hobbies"
              name="hobbies"
              placeholder="Настолки, кофе, чтение"
              defaultValue={participant.hobbies.join(", ")}
            />
          </div>

          <div className="flex flex-col gap-3">
            <Label>3 идеи подарка (необязательно)</Label>
            <Input name="wish1" placeholder="Идея 1" defaultValue={participant.wishlist[0] ?? ""} />
            <Input name="wish2" placeholder="Идея 2" defaultValue={participant.wishlist[1] ?? ""} />
            <Input name="wish3" placeholder="Идея 3" defaultValue={participant.wishlist[2] ?? ""} />
          </div>

          <Button type="submit" className="w-full">
            Сохранить
          </Button>
        </form>
      </Card>

      <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        Ждём начала жеребьёвки от хоста
      </div>
    </main>
  );
}
