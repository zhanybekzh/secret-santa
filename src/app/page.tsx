import Link from "next/link";
import { Button, Card, Eyebrow, Input } from "@/components/ui";

function Garland() {
  return (
    <svg width="220" height="28" viewBox="0 0 220 28" fill="none" aria-hidden="true" className="text-accent/40">
      <path d="M4 6c20 20 40 20 60 0s40-20 60 0 40 20 60 0s28-14 32-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      {[14, 34, 54, 74, 94, 114, 134, 154, 174, 194, 210].map((cx, i) => (
        <circle key={cx} cx={cx} cy={i % 2 === 0 ? 10 : 18} r="3.5" fill={i % 3 === 0 ? "#B8863B" : "#2F6B46"} />
      ))}
    </svg>
  );
}

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-10 px-6 py-16">
      <div className="flex max-w-lg flex-col items-center gap-4 text-center">
        <Eyebrow>Тайный Санта</Eyebrow>
        <Garland />
        <h1 className="text-4xl font-bold text-ink">Организуйте обмен подарками с друзьями</h1>
        <p className="text-muted">
          Создайте комнату как хост, или присоединитесь к уже существующей по коду.
        </p>
      </div>

      <div className="flex w-full max-w-sm flex-col gap-4">
        <Card className="flex flex-col gap-3">
          <h2 className="text-base font-bold">Я хост</h2>
          <p className="text-sm text-muted">Создайте комнату и пригласите друзей.</p>
          <Link href="/host">
            <Button className="w-full">Начать как хост</Button>
          </Link>
        </Card>

        <Card className="flex flex-col gap-3">
          <h2 className="text-base font-bold">У меня есть код комнаты</h2>
          <form action="/j" method="get" className="flex gap-2">
            <Input name="code" placeholder="ELKA-7X2K" className="flex-1" required />
            <Button type="submit" variant="secondary">
              Войти
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
