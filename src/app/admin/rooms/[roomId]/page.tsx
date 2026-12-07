import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/session";
import { Card, Eyebrow } from "@/components/ui";
import { PairsReveal } from "@/components/pairs-reveal";
import { formatBudget } from "@/lib/currency";

export default async function AdminRoomDetailPage({ params }: { params: Promise<{ roomId: string }> }) {
  if (!(await isAdmin())) redirect("/admin");

  const { roomId } = await params;
  const room = await prisma.room.findUnique({
    where: { id: roomId },
    include: {
      host: true,
      participants: { orderBy: { createdAt: "asc" }, include: { assignedTo: true } },
      exclusions: { include: { participantA: true, participantB: true } },
    },
  });

  if (!room) redirect("/admin/dashboard");

  const budgetLabel = formatBudget(room.budget, room.budgetCurrency);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-7 px-6 py-12">
      <div>
        <Link href="/admin/dashboard" className="text-sm text-muted hover:text-ink">
          ← Все комнаты
        </Link>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
          <div>
            <Eyebrow>Админ-панель</Eyebrow>
            <h1 className="mt-1 text-2xl font-bold text-ink">{room.name}</h1>
            <p className="mt-1 text-sm text-muted">
              Хост: {room.host.name} ({room.host.email}) · Код: {room.code} ·{" "}
              {room.status === "DRAWN" ? "жеребьёвка пройдена" : "сбор участников"}
            </p>
          </div>
          {room.status === "DRAWN" && (
            <PairsReveal
              pairs={room.participants
                .filter((p) => p.assignedTo)
                .map((p) => ({ giver: p.name, recipient: p.assignedTo!.name }))}
            />
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <section className="flex min-w-[320px] flex-1 flex-col gap-1 rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-3 text-base font-bold">Участники и анкеты</h2>

          {room.participants.map((p) => (
            <div key={p.id} className="flex flex-col gap-1.5 border-b border-border py-4 last:border-0">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-ink">{p.name}</div>
                  <div className="text-xs text-muted">{p.email}</div>
                </div>
                <span
                  className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                    p.verifiedAt ? "bg-[#e4f2e9] text-[#2f5233]" : "bg-[#fbf0dc] text-[#8a6d2f]"
                  }`}
                >
                  {p.verifiedAt ? "Подтверждён" : "Ждём код"}
                </span>
              </div>
              <div className="text-xs text-muted">
                <span className="font-semibold">Хобби: </span>
                {p.hobbies.length > 0 ? p.hobbies.join(", ") : "—"}
              </div>
              <div className="text-xs text-muted">
                <span className="font-semibold">Пожелания: </span>
                {p.wishlist.length > 0 ? p.wishlist.join(", ") : "—"}
              </div>
            </div>
          ))}

          {room.participants.length === 0 && <p className="py-3 text-sm text-muted">Участников пока нет.</p>}
        </section>

        <aside className="flex w-full max-w-sm flex-col gap-5">
          <Card>
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Бюджет подарка</span>
            <div className="mt-1 text-2xl font-bold text-ink">{budgetLabel || "—"}</div>
          </Card>

          {(room.location || room.meetingTime || room.revealDate) && (
            <Card className="flex flex-col gap-3">
              {room.location && (
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted">Место встречи</span>
                  <div className="mt-1 text-sm font-semibold text-ink">{room.location}</div>
                </div>
              )}
              {room.meetingTime && (
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted">Время встречи</span>
                  <div className="mt-1 text-sm font-semibold text-ink">{room.meetingTime}</div>
                </div>
              )}
              {room.revealDate && (
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted">Дата вскрытия</span>
                  <div className="mt-1 text-sm font-semibold text-ink">
                    {room.revealDate.toLocaleDateString("ru-RU")}
                  </div>
                </div>
              )}
            </Card>
          )}

          <Card className="flex flex-col gap-1">
            <h3 className="text-base font-bold">Исключения жеребьёвки</h3>
            {room.exclusions.length === 0 && <p className="text-sm text-muted">Исключений нет</p>}
            {room.exclusions.map((ex) => (
              <div key={ex.id} className="border-b border-border py-2 text-sm last:border-0">
                {ex.participantA.name} ↔ {ex.participantB.name}
              </div>
            ))}
          </Card>
        </aside>
      </div>
    </main>
  );
}
