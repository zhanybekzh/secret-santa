import { prisma } from "@/lib/db";
import type { OtpPurpose } from "@/generated/prisma/client";

const CODE_TTL_MINUTES = 10;

function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function issueOtp(params: {
  email: string;
  purpose: OtpPurpose;
  roomId?: string;
  name?: string;
}) {
  const code = generateCode();
  const expiresAt = new Date(Date.now() + CODE_TTL_MINUTES * 60 * 1000);

  await prisma.otpCode.create({
    data: {
      email: params.email.toLowerCase().trim(),
      purpose: params.purpose,
      roomId: params.roomId,
      name: params.name,
      code,
      expiresAt,
    },
  });

  return code;
}

export async function verifyOtp(params: {
  email: string;
  code: string;
  purpose: OtpPurpose;
  roomId?: string;
}) {
  const record = await prisma.otpCode.findFirst({
    where: {
      email: params.email.toLowerCase().trim(),
      purpose: params.purpose,
      roomId: params.roomId,
      consumedAt: null,
    },
    orderBy: { createdAt: "desc" },
  });

  if (!record) return { ok: false as const, error: "Код не найден. Запросите новый." };
  if (record.expiresAt < new Date()) return { ok: false as const, error: "Код истёк. Запросите новый." };
  if (record.code !== params.code.trim()) return { ok: false as const, error: "Неверный код." };

  await prisma.otpCode.update({
    where: { id: record.id },
    data: { consumedAt: new Date() },
  });

  return { ok: true as const, name: record.name };
}
