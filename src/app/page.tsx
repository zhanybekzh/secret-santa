import Link from "next/link";
import { Button, Card, Eyebrow, Input } from "@/components/ui";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-10 px-6 py-16">
      <div className="flex max-w-lg flex-col items-center gap-3 text-center">
        <Eyebrow>Тайный Санта</Eyebrow>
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
