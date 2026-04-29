import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Stars } from "@/components/Stars";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Rocket } from "lucide-react";
import { Link } from "wouter";

export default function Login() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const user = login(email, password);
    if (user) {
      setLocation("/");
    } else {
      setError("Неверный email или пароль");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#020814] relative">
      <Stars count={150} />
      <div className="relative z-10 w-full max-w-sm">
        <div className="bg-card border border-border rounded-xl p-8 shadow-2xl">
          <div className="flex flex-col items-center gap-2 mb-8">
            <Rocket className="text-primary" size={32} />
            <h1 className="font-mono text-xl font-bold tracking-widest uppercase">Вход</h1>
            <p className="text-muted-foreground text-sm text-center">
              Войдите, чтобы начать путь в космонавтику
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="email@cosmos.ru"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                data-testid="input-email"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Пароль</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                data-testid="input-password"
              />
            </div>

            {error && (
              <p className="text-destructive text-sm" data-testid="error-login">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" data-testid="button-login">
              Войти
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Нет аккаунта?{" "}
            <Link href="/register" className="text-primary hover:underline">
              Зарегистрироваться
            </Link>
          </div>

          <div className="mt-4 p-3 bg-muted rounded-lg text-xs text-muted-foreground space-y-1">
            <p className="font-mono font-bold text-xs mb-1">Тестовые аккаунты:</p>
            <p>Пользователь: user@cosmos.ru / user123</p>
            <p>Администратор: admin@cosmos.ru / admin123</p>
            <p>Суперадмин: super@cosmos.ru / super123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
