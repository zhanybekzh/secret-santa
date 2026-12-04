"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getHostId } from "@/lib/session";
import { generateRoomCode } from "@/lib/codes";
import { computeDraw } from "@/lib/draw";
import { sendRevealEmail } from "@/lib/email";

async function requireHostId() {
  const hostId = await getHostId();
  if (!hostId) redirect("/host");
  return hostId;
}

export async function createRoom(_prevState: unknown, formData: FormData) {
  const hostId = await requireHostId();

  const name = String(formData.get("name") ?? "").trim();
  const budget = String(formData.get("budget") ?? "").trim();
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
      revealDate: revealDateRaw ? new Date(revealDateRaw) : null,
      location: location || null,
      meetingTime: meetingTime || null,
    },
  });

  redirect(`/host/rooms/${room.id}`);
}

async function assertRoomOwnership(roomId: string) {
  const hostId = await requireHostId();
  const room = await prisma.room.findUnique({ where: { id: roomId } });
  if (!room || room.hostId !== hostId) redirect("/host/dashboard");
  return room;
}

export async function addParticipantManually(roomId: string, formData: FormData) {
  const room = await assertRoomOwnership(roomId);
  const nameOrEmail = String(formData.get("nameOrEmail") ?? "").trim();
  if (!nameOrEmail) return;

  const isEmail = nameOrEmail.includes("@");
  await prisma.participant.upsert({
    where: { roomId_email: { roomId: room.id, email: isEmail ? nameOrEmail.toLowerCase() : `${nameOrEmail.toLowerCase().replace(/\s+/g, ".")}@invite.local` } },
    update: {},
    create: {
      roomId: room.id,
      name: isEmail ? nameOrEmail.split("@")[0] : nameOrEmail,
      email: isEmail ? nameOrEmail.toLowerCase() : `${nameOrEmail.toLowerCase().replace(/\s+/g, ".")}@invite.local`,
    },
  });

  revalidatePath(`/host/rooms/${roomId}`);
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

  const byId = new Map(participants.map((p) => [p.id, p]));
  await Promise.all(
    Array.from(assignment.entries()).map(async ([giverId, recipientId]) => {
      const giver = byId.get(giverId)!;
      const recipient = byId.get(recipientId)!;
      if (giver.email.endsWith("@invite.local")) return; // manually-added, unverified placeholder
      await sendRevealEmail({
        to: giver.email,
        participantName: giver.name,
        recipientName: recipient.name,
        roomName: room.name,
        hostName: host?.name ?? null,
        budget: room.budget,
        location: room.location,
        meetingTime: room.meetingTime,
        wishlist: recipient.wishlist,
        revealUrl: `${process.env.NEXT_PUBLIC_APP_URL}/j/${room.code}/reveal`,
      }).catch((err) => console.error("Failed to send reveal email:", err));
    })
  );

  revalidatePath(`/host/rooms/${roomId}`);
  return { error: null };
}
