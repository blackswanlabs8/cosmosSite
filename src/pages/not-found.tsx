import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Stars } from "@/components/Stars";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#020814] relative">
      <Stars count={100} />
      <div className="relative z-10 text-center">
        <p className="font-mono text-6xl font-bold text-white/10 mb-4">404</p>
        <h1 className="text-2xl font-bold mb-2">Страница не найдена</h1>
        <p className="text-muted-foreground mb-6">Эта страница потерялась в открытом космосе</p>
        <Link href="/">
          <Button>На главную</Button>
        </Link>
      </div>
    </div>
  );
}
