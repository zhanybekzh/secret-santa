import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getHostId } from "@/lib/session";
import { Button, Card, Eyebrow } from "@/components/ui";
import { logoutHost } from "../actions";

export default async function HostDashboardPage() {
  const hostId = await getHostId();
  if (!hostId) redirect("/host");

  const [host, rooms] = await Promise.all([
    prisma.host.findUnique({ where: { id: hostId } }),
    prisma.room.findMany({
      where: { hostId },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { participants: true } } },
    }),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-14">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Eyebrow>Хост</Eyebrow>
          <h1 className="mt-1 text-2xl font-bold text-ink">Привет, {host?.name}</h1>
        </div>
        <form action={logoutHost}>
          <Button variant="secondary" type="submit">
            Выйти
          </Button>
        </form>
      </div>

      <Link href="/host/rooms/new">
        <Button className="w-fit">+ Новая комната</Button>
      </Link>

      <div className="flex flex-col gap-3">
        {rooms.length === 0 && (
          <p className="text-sm text-muted">У вас пока нет комнат.</p>
        )}
        {rooms.map((room) => (
          <Link key={room.id} href={`/host/rooms/${room.id}`}>
            <Card className="flex items-center justify-between gap-4 hover:border-accent">
              <div>
                <div className="font-bold text-ink">{room.name}</div>
                <div className="text-sm text-muted">
                  Код: {room.code} · {room._count.participants} участников ·{" "}
                  {room.status === "DRAWN" ? "жеребьёвка пройдена" : "сбор участников"}
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  );
}
