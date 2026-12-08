"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getHostId } from "@/lib/session";
import { generateRoomCode } from "@/lib/codes";
import { computeDraw } from "@/lib/draw";
import { sendRevealEmail } from "@/lib/email";
import { formatBudget } from "@/lib/currency";
import { suggestGiftIdeas } from "@/lib/ai-suggestion";

async function requireHostId() {
  const hostId = await getHostId();
  if (!hostId) redirect("/host");
  return hostId;
}

export async function createRoom(_prevState: unknown, formData: FormData) {
  const hostId = await requireHostId();

  const name = String(formData.get("name") ?? "").trim();
  const budget = String(formData.get("budget") ?? "").trim();
  const budgetCurrency = String(formData.get("budgetCurrency") ?? "USD").trim() === "KZT" ? "KZT" : "USD";
  const revealDateRaw = String(formData.get("revealDate") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const meetingTime = String(formData.get("meetingTime") ?? "").trim();

  if (!name) return { error: "Введите название обмена" };

  let code = generateRoomCode();
  for (let i = 0; i < 5; i++) {
    const existing = await prisma.room.findUnique({ where: { code } });
    if (!existing) break;
    code = generateRoomCode();
  }

  const room = await prisma.room.create({
    data: {
      name,
      code,
      hostId,
      budget: budget || null,
      budgetCurrency,
      revealDate: revealDateRaw ? new Date(revealDateRaw) : null,
      location: location || null,
      meetingTime: meetingTime || null,
    },
  });

  // The host is also a participant in their own exchange — their email was
  // already confirmed when they logged in, so they don't need to verify it again.
  const host = await prisma.host.findUnique({ where: { id: hostId } });
  if (host) {
    await prisma.participant.create({
      data: { roomId: room.id, name: host.name, email: host.email, verifiedAt: new Date() },
    });
  }

  redirect(`/host/rooms/${room.id}`);
}

async function assertRoomOwnership(roomId: string) {
  const hostId = await requireHostId();
  const room = await prisma.room.findUnique({ where: { id: roomId } });
  if (!room || room.hostId !== hostId) redirect("/host/dashboard");
  return room;
}

export async function updateRoomDetails(roomId: string, _prevState: unknown, formData: FormData) {
  await assertRoomOwnership(roomId);

  const name = String(formData.get("name") ?? "").trim();
  const budget = String(formData.get("budget") ?? "").trim();
  const budgetCurrency = String(formData.get("budgetCurrency") ?? "USD").trim() === "KZT" ? "KZT" : "USD";
  const revealDateRaw = String(formData.get("revealDate") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const meetingTime = String(formData.get("meetingTime") ?? "").trim();

  if (!name) return { error: "Введите название обмена" };

  await prisma.room.update({
    where: { id: roomId },
    data: {
      name,
      budget: budget || null,
      budgetCurrency,
      revealDate: revealDateRaw ? new Date(revealDateRaw) : null,
      location: location || null,
      meetingTime: meetingTime || null,
    },
  });

  revalidatePath(`/host/rooms/${roomId}`);
  return { saved: true };
}

export async function addExclusion(roomId: string, formData: FormData) {
  const room = await assertRoomOwnership(roomId);
  const a = String(formData.get("participantA") ?? "");
  const b = String(formData.get("participantB") ?? "");
  if (!a || !b || a === b) return;

  await prisma.exclusion.create({
    data: { roomId: room.id, participantAId: a, participantBId: b },
  }).catch(() => {});

  revalidatePath(`/host/rooms/${roomId}`);
}

export async function removeExclusion(roomId: string, exclusionId: string) {
  await assertRoomOwnership(roomId);
  await prisma.exclusion.delete({ where: { id: exclusionId } }).catch(() => {});
  revalidatePath(`/host/rooms/${roomId}`);
}

export async function runDraw(roomId: string) {
  const room = await assertRoomOwnership(roomId);
  if (room.status === "DRAWN") return { error: "Жеребьёвка уже проведена" };

  const [participants, exclusions] = await Promise.all([
    prisma.participant.findMany({ where: { roomId: room.id } }),
    prisma.exclusion.findMany({ where: { roomId: room.id } }),
  ]);

  if (participants.length < 3) return { error: "Нужно минимум 3 участника" };

  const unverified = participants.filter((p) => !p.verifiedAt);
  if (unverified.length > 0) {
    return { error: `Не все участники подтвердили почту: ${unverified.map((p) => p.name).join(", ")}` };
  }

  const assignment = computeDraw(
    participants.map((p) => p.id),
    exclusions.map((e) => [e.participantAId, e.participantBId])
  );

  if (!assignment) return { error: "Не удалось составить пары — слишком много исключений для такой группы" };

  await prisma.$transaction([
    ...Array.from(assignment.entries()).map(([giverId, recipientId]) =>
      prisma.participant.update({ where: { id: giverId }, data: { assignedToId: recipientId } })
    ),
    prisma.room.update({ where: { id: room.id }, data: { status: "DRAWN", drawnAt: new Date() } }),
  ]);

  const host = await prisma.host.findUnique({ where: { id: room.hostId } });
  const budgetLabel = formatBudget(room.budget, room.budgetCurrency);

  const byId = new Map(participants.map((p) => [p.id, p]));
  await Promise.all(
    Array.from(assignment.entries()).map(async ([giverId, recipientId]) => {
      const giver = byId.get(giverId)!;
      const recipient = byId.get(recipientId)!;

      const aiGiftSuggestions = await suggestGiftIdeas(recipient.hobbies, recipient.wishlist, budgetLabel);
      await prisma.participant.update({ where: { id: giverId }, data: { aiGiftSuggestions } }).catch((err) =>
        console.error("Failed to save AI gift suggestions:", err)
      );

      await sendRevealEmail({
        to: giver.email,
        participantName: giver.name,
        recipientName: recipient.name,
        roomName: room.name,
        hostName: host?.name ?? null,
        budget: budgetLabel,
        location: room.location,
        meetingTime: room.meetingTime,
        hobbies: recipient.hobbies,
        wishlist: recipient.wishlist,
        aiGiftSuggestions,
        revealUrl: `${process.env.NEXT_PUBLIC_APP_URL}/j/${room.code}/reveal`,
      }).catch((err) => console.error("Failed to send reveal email:", err));
    })
  );

  revalidatePath(`/host/rooms/${roomId}`);
  return { error: null };
}
