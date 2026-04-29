import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Stars } from "@/components/Stars";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Rocket } from "lucide-react";

export default function Register() {
  const { register } = useAuth();
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const user = register(username, email, password);
    if (user) {
      setLocation("/");
    } else {
      setError("Пользователь с таким email уже существует");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#020814] relative">
      <Stars count={150} />
      <div className="relative z-10 w-full max-w-sm">
        <div className="bg-card border border-border rounded-xl p-8 shadow-2xl">
          <div className="flex flex-col items-center gap-2 mb-8">
            <Rocket className="text-primary" size={32} />
            <h1 className="font-mono text-xl font-bold tracking-widest uppercase">Регистрация</h1>
            <p className="text-muted-foreground text-sm text-center">
              Начните свой путь в космонавтику
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="username">Имя пользователя</Label>
              <Input
                id="username"
                placeholder="cosmonaut"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
                minLength={3}
                data-testid="input-username"
              />
            </div>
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
                minLength={6}
                data-testid="input-password"
              />
            </div>

            {error && (
              <p className="text-destructive text-sm" data-testid="error-register">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" data-testid="button-register">
              Зарегистрироваться
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Уже есть аккаунт?{" "}
            <Link href="/login" className="text-primary hover:underline">
              Войти
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
