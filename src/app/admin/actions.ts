"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { createAdminSession, clearAdminSession, isAdmin } from "@/lib/session";

export async function loginAdmin(_prevState: unknown, formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected) return { error: "ADMIN_PASSWORD не настроен на сервере" };
  if (password !== expected) return { error: "Неверный пароль" };

  await createAdminSession();
  redirect("/admin/dashboard");
}

export async function logoutAdmin() {
  await clearAdminSession();
  redirect("/admin");
}

export async function adminUpdateRoom(roomId: string, _prevState: unknown, formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");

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

  revalidatePath("/admin/dashboard");
  return { saved: true };
}
