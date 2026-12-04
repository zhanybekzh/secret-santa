"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { issueOtp, verifyOtp } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/email";
import { createParticipantSession, getParticipantId } from "@/lib/session";

async function getRoomByCode(code: string) {
  const room = await prisma.room.findUnique({ where: { code: code.toUpperCase() }, include: { host: true } });
  if (!room) redirect("/");
  return room;
}

export async function requestParticipantCode(code: string, _prevState: unknown, formData: FormData) {
  const room = await getRoomByCode(code);
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!name) return { error: "Введите имя" };
  if (!email || !email.includes("@")) return { error: "Введите корректный email" };

  const otp = await issueOtp({ email, purpose: "PARTICIPANT_JOIN", roomId: room.id, name });
  await sendOtpEmail(email, otp, "participant", {
    roomName: room.name,
    hostName: room.host.name,
    location: room.location,
    meetingTime: room.meetingTime,
  });

  redirect(`/j/${room.code}/verify?email=${encodeURIComponent(email)}&name=${encodeURIComponent(name)}`);
}

export async function verifyParticipantCode(code: string, _prevState: unknown, formData: FormData) {
  const room = await getRoomByCode(code);
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const name = String(formData.get("name") ?? "").trim();
  const otpCode = String(formData.get("code") ?? "").trim();

  const result = await verifyOtp({ email, code: otpCode, purpose: "PARTICIPANT_JOIN", roomId: room.id });
  if (!result.ok) return { error: result.error };

  const participant = await prisma.participant.upsert({
    where: { roomId_email: { roomId: room.id, email } },
    update: { verifiedAt: new Date(), name: name || undefined },
    create: { roomId: room.id, email, name: name || result.name || "Гость", verifiedAt: new Date() },
  });

  await createParticipantSession(room.code, participant.id, room.id);
  redirect(`/j/${room.code}/profile`);
}

export async function saveProfile(code: string, _prevState: unknown, formData: FormData) {
  const room = await getRoomByCode(code);
  const session = await getParticipantId(room.code);
  if (!session) redirect(`/j/${room.code}`);

  const hobbies = String(formData.get("hobbies") ?? "")
    .split(",")
    .map((h) => h.trim())
    .filter(Boolean);
  const wishlist = [
    String(formData.get("wish1") ?? "").trim(),
    String(formData.get("wish2") ?? "").trim(),
    String(formData.get("wish3") ?? "").trim(),
  ].filter(Boolean);

  await prisma.participant.update({
    where: { id: session.participantId },
    data: { hobbies, wishlist },
  });

  revalidatePath(`/j/${room.code}/profile`);
  return { saved: true };
}
