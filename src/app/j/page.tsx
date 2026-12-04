import { redirect } from "next/navigation";

export default async function JoinRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;
  if (code && code.trim()) {
    redirect(`/j/${encodeURIComponent(code.trim().toUpperCase())}`);
  }
  redirect("/");
}
