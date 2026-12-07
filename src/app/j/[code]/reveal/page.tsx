import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getParticipantId } from "@/lib/session";
import { Card, Eyebrow } from "@/components/ui";
import { suggestGiftIdeas } from "@/lib/ai-suggestion";
import { formatBudget } from "@/lib/currency";
import { RevealConfetti } from "@/components/reveal-confetti";
import { AutoRefresh } from "@/components/auto-refresh";
import { ChatThread } from "./chat-thread";

export default async function RevealPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const room = await prisma.room.findUnique({ where: { code: code.toUpperCase() }, include: { host: true } });
  if (!room) redirect("/");

  const session = await getParticipantId(room.code);
  if (!session) redirect(`/j/${room.code}`);

  if (room.status !== "DRAWN") redirect(`/j/${room.code}/profile`);

  const me = await prisma.participant.findUnique({
    where: { id: session.participantId },
    include: { assignedTo: true, assignedFrom: true },
  });

  if (!me || !me.assignedTo) redirect(`/j/${room.code}/profile`);

  const recipient = me.assignedTo;
  const budgetLabel = formatBudget(room.budget, room.budgetCurrency);
  // Normally computed once right after the draw and cached on `me`; fall back
  // to computing it on the fly if it's missing for any reason (e.g. the draw
  // ran before this field existed, or before AI ideas were regenerated) —
  // and persist the result so the auto-refreshing page doesn't call the AI
  // again on every poll.
  let suggestions = me.aiGiftSuggestions;
  if (suggestions.length === 0) {
    suggestions = await suggestGiftIdeas(recipient.hobbies, recipient.wishlist, budgetLabel);
    await prisma.participant
      .update({ where: { id: me.id }, data: { aiGiftSuggestions: suggestions } })
      .catch((err) => console.error("Failed to cache AI gift suggestions:", err));
  }

  const [outgoingMessages, incomingMessages] = await Promise.all([
    prisma.message.findMany({ where: { giverId: me.id }, orderBy: { createdAt: "asc" } }),
    me.assignedFrom
      ? prisma.message.findMany({ where: { giverId: me.assignedFrom.id }, orderBy: { createdAt: "asc" } })
      : Promise.resolve([]),
  ]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-16">
      <RevealConfetti />
      <AutoRefresh />
      <Card className="flex max-w-md flex-col items-center gap-1 text-center">
        <Eyebrow>Личное письмо</Eyebrow>
        <p className="mt-3 text-sm text-muted">Ты даришь подарок:</p>
        <h1 className="text-3xl font-bold text-ink">{recipient.name}</h1>

        {recipient.hobbies.length > 0 && (
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {recipient.hobbies.map((h) => (
              <span key={h} className="rounded-md bg-accent-light px-3 py-1 text-sm font-semibold text-accent">
                {h}
              </span>
            ))}
          </div>
        )}

        <div className="my-5 h-px w-full bg-border" />

        <div className="w-full text-left">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">
            Пожелания от {recipient.name}
          </span>
          <ul className="mt-2 flex flex-col gap-2">
            {recipient.wishlist.length > 0 ? (
              recipient.wishlist.map((w) => (
                <li key={w} className="flex items-center gap-2 text-sm text-ink">
                  <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
                  {w}
                </li>
              ))
            ) : (
              <li className="text-sm text-muted">Пожеланий пока нет.</li>
            )}
          </ul>
        </div>

        {suggestions.length > 0 && (
          <div className="mt-5 w-full rounded-lg bg-bg p-4 text-left">
            <span className="text-xs font-bold text-accent">Топ-{suggestions.length} идей от ИИ</span>
            <ol className="mt-2 flex flex-col gap-2">
              {suggestions.map((idea, i) => (
                <li key={i} className="flex gap-2 text-sm text-ink">
                  <span className="flex-shrink-0 font-bold text-accent">{i + 1}.</span>
                  {idea}
                </li>
              ))}
            </ol>
          </div>
        )}

        {budgetLabel && (
          <span className="mt-5 rounded-lg bg-ink px-4 py-2 text-sm font-bold text-white">
            Бюджет: {budgetLabel}
          </span>
        )}

        {(room.location || room.meetingTime || room.host?.name) && (
          <div className="mt-5 w-full rounded-lg border border-border p-4 text-left text-sm">
            {room.host?.name && (
              <div>
                <span className="font-semibold text-muted">Организатор: </span>
                <span className="text-ink">{room.host.name}</span>
              </div>
            )}
            {room.location && (
              <div className="mt-1">
                <span className="font-semibold text-muted">Место встречи: </span>
                <span className="text-ink">{room.location}</span>
              </div>
            )}
            {room.meetingTime && (
              <div className="mt-1">
                <span className="font-semibold text-muted">Время встречи: </span>
                <span className="text-ink">{room.meetingTime}</span>
              </div>
            )}
          </div>
        )}

        <p className="mt-4 text-xs text-muted">Это письмо видно только тебе</p>
      </Card>

      <Card className="flex max-w-md flex-col gap-3">
        <h2 className="text-base font-bold text-ink">Написать {recipient.name}</h2>
        <p className="text-xs text-muted">
          Получатель не узнает, что это ты — сообщение переписывается нейтральным тоном, чтобы скрыть твой стиль речи.
        </p>
        <ChatThread
          code={room.code}
          giverId={me.id}
          viewerRole="GIVER"
          otherLabel={`от ${recipient.name}`}
          placeholder={`Написать ${recipient.name}…`}
          messages={outgoingMessages}
        />
      </Card>

      {me.assignedFrom && (
        <Card className="flex max-w-md flex-col gap-3">
          <h2 className="text-base font-bold text-ink">Сообщения от твоего Тайного Санты</h2>
          <p className="text-xs text-muted">Ты не узнаешь, кто это, пока не наступит день подарков 🎁</p>
          <ChatThread
            code={room.code}
            giverId={me.assignedFrom.id}
            viewerRole="RECIPIENT"
            otherLabel="от твоего Тайного Санты"
            placeholder="Ответить Тайному Санте…"
            messages={incomingMessages}
          />
        </Card>
      )}
    </main>
  );
}
