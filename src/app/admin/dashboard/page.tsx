import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/session";
import { Button, Card, Eyebrow } from "@/components/ui";
import { CopyLinkButton } from "@/components/copy-link-button";
import { EditRoomForm } from "@/components/edit-room-form";
import { PairsReveal } from "@/components/pairs-reveal";
import { formatBudget } from "@/lib/currency";
import { adminUpdateRoom, logoutAdmin } from "../actions";

export default async function AdminDashboardPage() {
  if (!(await isAdmin())) redirect("/admin");

  const rooms = await prisma.room.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      host: true,
      _count: { select: { participants: true } },
      participants: { include: { assignedTo: true } },
    },
  });

  const hostCount = new Set(rooms.map((r) => r.hostId)).size;
  const verifiedTotal = await prisma.participant.count({ where: { verifiedAt: { not: null } } });
  const participantTotal = await prisma.participant.count();

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-14">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Eyebrow>Админ-панель</Eyebrow>
          <h1 className="mt-1 text-2xl font-bold text-ink">Все комнаты</h1>
        </div>
        <form action={logoutAdmin}>
          <Button variant="secondary" type="submit">
            Выйти
          </Button>
        </form>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">Комнат</span>
          <div className="mt-1 text-2xl font-bold text-ink">{rooms.length}</div>
        </Card>
        <Card>
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">Хостов</span>
          <div className="mt-1 text-2xl font-bold text-ink">{hostCount}</div>
        </Card>
        <Card>
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">Участников</span>
          <div className="mt-1 text-2xl font-bold text-ink">
            {verifiedTotal} <span className="text-base font-normal text-muted">из {participantTotal} подтвердили</span>
          </div>
        </Card>
      </div>

      <div className="flex flex-col gap-3">
        {rooms.length === 0 && <p className="text-sm text-muted">Комнат пока нет.</p>}
        {rooms.map((room) => {
          const joinLink = `${process.env.NEXT_PUBLIC_APP_URL}/j/${room.code}`;
          return (
            <Card key={room.id} className="flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="font-bold text-ink">{room.name}</div>
                  <div className="text-sm text-muted">
                    Хост: {room.host.name} ({room.host.email})
                  </div>
                  <div className="mt-1 text-sm text-muted">
                    Код: {room.code} · {room._count.participants} участников ·{" "}
                    {room.status === "DRAWN" ? "жеребьёвка пройдена" : "сбор участников"}
                    {room.budget ? ` · бюджет ${formatBudget(room.budget, room.budgetCurrency)}` : ""}
                  </div>
                </div>
                <div className="text-xs text-muted">{room.createdAt.toLocaleDateString("ru-RU")}</div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/admin/rooms/${room.id}`}>
                  <Button type="button" variant="secondary">
                    Подробнее
                  </Button>
                </Link>
                <CopyLinkButton link={joinLink} />
                <EditRoomForm
                  action={adminUpdateRoom.bind(null, room.id)}
                  name={room.name}
                  budget={room.budget}
                  budgetCurrency={room.budgetCurrency}
                  revealDate={room.revealDate ? room.revealDate.toISOString().slice(0, 10) : null}
                  location={room.location}
                  meetingTime={room.meetingTime}
                />
                {room.status === "DRAWN" && (
                  <PairsReveal
                    pairs={room.participants
                      .filter((p) => p.assignedTo)
                      .map((p) => ({ giver: p.name, recipient: p.assignedTo!.name }))}
                  />
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </main>
  );
}
