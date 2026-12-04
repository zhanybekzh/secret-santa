"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { issueOtp, verifyOtp } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/email";
import { createHostSession, clearHostSession } from "@/lib/session";

export async function requestHostCode(_prevState: unknown, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!name) return { error: "Введите имя" };
  if (!email || !email.includes("@")) return { error: "Введите корректный email" };

  const code = await issueOtp({ email, purpose: "HOST_LOGIN", name });
  await sendOtpEmail(email, code, "host");

  redirect(`/host/verify?email=${encodeURIComponent(email)}&name=${encodeURIComponent(name)}`);
}

export async function verifyHostCode(_prevState: unknown, formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const name = String(formData.get("name") ?? "").trim();
  const code = String(formData.get("code") ?? "").trim();

  const result = await verifyOtp({ email, code, purpose: "HOST_LOGIN" });
  if (!result.ok) return { error: result.error };

  const host = await prisma.host.upsert({
    where: { email },
    update: name ? { name } : {},
    create: { email, name: name || result.name || "Хост" },
  });

  await createHostSession(host.id);
  redirect("/host/dashboard");
}

export async function logoutHost() {
  await clearHostSession();
  redirect("/");
}
