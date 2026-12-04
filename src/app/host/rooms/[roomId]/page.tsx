import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getHostId } from "@/lib/session";
import { Button, Card, Eyebrow } from "@/components/ui";
import { AutoRefresh } from "@/components/auto-refresh";
import { CopyLinkButton } from "@/components/copy-link-button";
import { addExclusion, removeExclusion, runDraw, updateRoomDetails } from "../actions";
import { DrawButton } from "./draw-button";
import { EditRoomForm } from "@/components/edit-room-form";
import { formatBudget } from "@/lib/currency";

export default async function RoomLobbyPage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  const { roomId } = await params;
  const hostId = await getHostId();
  if (!hostId) redirect("/host");

  const room = await prisma.room.findUnique({
    where: { id: roomId },
    include: {
      host: true,
      participants: { orderBy: { createdAt: "asc" }, include: { assignedTo: true } },
      exclusions: { include: { participantA: true, participantB: true } },
    },
  });

  if (!room || room.hostId !== hostId) redirect("/host/dashboard");

  const joinLink = `${process.env.NEXT_PUBLIC_APP_URL}/j/${room.code}`;
  const budgetLabel = formatBudget(room.budget, room.budgetCurrency);

  const inviteLines = [
    `🎁 ${room.host.name} приглашает тебя в Тайного Санту «${room.name}»!`,
    "",
    ...(room.location ? [`📍 Место встречи: ${room.location}`] : []),
    ...(room.meetingTime ? [`🕐 Время встречи: ${room.meetingTime}`] : []),
    ...(budgetLabel ? [`🎄 Бюджет подарка: ${budgetLabel}`] : []),
    ...(room.location || room.meetingTime || budgetLabel ? [""] : []),
    "Переходи по ссылке, введи имя и почту — тебе придёт код подтверждения:",
    joinLink,
  ];
  const inviteMessage = inviteLines.join("\n");
  const boundAddExclusion = addExclusion.bind(null, room.id);
  const unverified = room.participants.filter((p) => !p.verifiedAt);
  const drawDisabledReason =
    room.participants.length < 3
      ? "Нужно минимум 3 участника"
      : unverified.length > 0
        ? `Ждём подтверждение почты: ${unverified.map((p) => p.name).join(", ")}`
        : null;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-7 px-6 py-12">
      <AutoRefresh />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Eyebrow>Комната хоста</Eyebrow>
          <h1 className="mt-1 text-2xl font-bold text-ink">{room.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {room.status === "DRAWN" ? "Жеребьёвка проведена" : "Сбор участников"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-accent-light px-4 py-2 text-sm font-bold text-accent">
            Код: {room.code}
          </span>
          <CopyLinkButton link={joinLink} message={inviteMessage} />
        </div>
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <section className="flex min-w-[320px] flex-1 flex-col gap-1 rounded-2xl border border-border bg-card p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold">Участники</h2>
            <span className="rounded-md bg-[#f1f0ec] px-3 py-1 text-sm font-bold">
              {room.participants.length}
            </span>
          </div>

          {room.participants.map((p) => (
            <div key={p.id} className="flex items-center gap-3 border-b border-border py-3 last:border-0">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-accent-light text-sm font-bold text-accent">
                {p.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-ink">{p.name}</div>
                <div className="truncate text-xs text-muted">{p.email}</div>
              </div>
              <span
                className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                  p.verifiedAt
                    ? "bg-[#e4f2e9] text-[#2f5233]"
                    : "bg-[#fbf0dc] text-[#8a6d2f]"
                }`}
              >
                {p.verifiedAt ? "Подтверждён" : "Ждём код"}
              </span>
            </div>
          ))}

          {room.participants.length === 0 && (
            <p className="py-3 text-sm text-muted">
              Пока никого — пришлите друзьям ссылку или код, и они появятся здесь сами.
            </p>
          )}
        </section>

        <aside className="flex w-full max-w-sm flex-col gap-5">
          <Card>
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">
              Бюджет подарка
            </span>
            <div className="mt-1 text-2xl font-bold text-ink">{budgetLabel || "—"}</div>
          </Card>

          {(room.location || room.meetingTime) && (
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
            </Card>
          )}

          <EditRoomForm
            action={updateRoomDetails.bind(null, room.id)}
            name={room.name}
            budget={room.budget}
            budgetCurrency={room.budgetCurrency}
            revealDate={room.revealDate ? room.revealDate.toISOString().slice(0, 10) : null}
            location={room.location}
            meetingTime={room.meetingTime}
          />

          <Card className="flex flex-col gap-1">
            <h3 className="text-base font-bold">Исключения жеребьёвки</h3>
            <p className="mb-3 text-sm text-muted">Эти пары точно не встретятся</p>

            {room.exclusions.map((ex) => (
              <div key={ex.id} className="flex items-center justify-between border-b border-border py-2 text-sm last:border-0">
                <span>
                  {ex.participantA.name} ↔ {ex.participantB.name}
                </span>
                <form action={removeExclusion.bind(null, room.id, ex.id)}>
                  <button type="submit" aria-label="Удалить исключение" className="text-muted hover:text-ink">
                    ✕
                  </button>
                </form>
              </div>
            ))}

            {room.participants.length >= 2 && (
              <form action={boundAddExclusion} className="mt-3 flex flex-col gap-2">
                <select name="participantA" className="rounded-lg border border-border px-3 py-2 text-sm" required>
                  <option value="">Участник А</option>
                  {room.participants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <select name="participantB" className="rounded-lg border border-border px-3 py-2 text-sm" required>
                  <option value="">Участник Б</option>
                  {room.participants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <Button type="submit" variant="secondary" className="text-xs">
                  + Добавить исключение
                </Button>
              </form>
            )}
          </Card>

          <Card className="flex flex-col gap-2 bg-ink text-white">
            <h3 className="text-base font-bold">
              {room.status === "DRAWN" ? "Жеребьёвка проведена" : "Готовы к жеребьёвке?"}
            </h3>
            <p className="text-sm text-white/60">
              Участников: {room.participants.length} (подтвердили почту: {room.participants.length - unverified.length})
            </p>
            {room.status !== "DRAWN" && (
              <DrawButton roomId={room.id} action={runDraw} disabledReason={drawDisabledReason} />
            )}
          </Card>

          {room.status === "DRAWN" && (
            <Card className="flex flex-col gap-2">
              <h3 className="text-base font-bold">Пары (видно только хосту)</h3>
              {room.participants.map((p) => (
                <div key={p.id} className="text-sm">
                  {p.name} → <strong>{p.assignedTo?.name ?? "—"}</strong>
                </div>
              ))}
            </Card>
          )}
        </aside>
      </div>
    </main>
  );
}
