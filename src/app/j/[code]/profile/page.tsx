import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getParticipantId } from "@/lib/session";
import { Card, Eyebrow } from "@/components/ui";
import { ProfileForm } from "./profile-form";
import { formatBudget } from "@/lib/currency";

export default async function ProfilePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const room = await prisma.room.findUnique({ where: { code: code.toUpperCase() } });
  if (!room) redirect("/");

  const session = await getParticipantId(room.code);
  if (!session) redirect(`/j/${room.code}`);

  if (room.status === "DRAWN") redirect(`/j/${room.code}/reveal`);

  const participant = await prisma.participant.findUnique({ where: { id: session.participantId } });
  if (!participant) redirect(`/j/${room.code}`);

  const budgetLabel = formatBudget(room.budget, room.budgetCurrency);

  return (
    <main className="flex flex-1 flex-col items-center gap-8 px-6 py-16">
      <div className="flex max-w-md flex-col items-center gap-2 text-center">
        <Eyebrow>Шаг 3 из 3</Eyebrow>
        <h1 className="text-3xl font-bold text-ink">Расскажите Санте о себе</h1>
        <p className="text-sm text-muted">Это увидит только тот, кто вам достанется</p>
        {budgetLabel && (
          <span className="mt-1 rounded-md bg-accent-light px-3 py-1.5 text-xs font-bold text-accent">
            Бюджет от хоста: {budgetLabel}
          </span>
        )}
      </div>

      <Card className="flex max-w-xl flex-col gap-6">
        <ProfileForm code={room.code} hobbies={participant.hobbies} wishlist={participant.wishlist} />
      </Card>

      <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        Ждём начала жеребьёвки от хоста
      </div>
    </main>
  );
}
