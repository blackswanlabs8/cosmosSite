import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Rocket, User, Settings, LogOut, LayoutDashboard, MessageSquare, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  function handleLogout() {
    logout();
    setLocation("/");
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-mono font-bold text-lg tracking-wider hover:text-primary transition-colors">
          <Rocket size={20} className="text-primary" />
          COSMOS
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
          <Link href="/forum" className="hover:text-foreground transition-colors flex items-center gap-1">
            <MessageSquare size={14} />
            Форум
          </Link>
          <Link href="/track" className="hover:text-foreground transition-colors flex items-center gap-1">
            <MapPin size={14} />
            Карьерный трек
          </Link>
          {user && (user.role === 'admin' || user.role === 'superadmin') && (
            <Link href="/admin" className="hover:text-foreground transition-colors flex items-center gap-1 text-primary">
              <LayoutDashboard size={14} />
              Панель
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2" data-testid="nav-user-menu">
                  <User size={14} />
                  <span className="hidden sm:block">{user.username}</span>
                  <span className="text-xs text-muted-foreground hidden sm:block">
                    {user.points}pts
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setLocation("/profile")}>
                  <User size={14} className="mr-2" />
                  Личный кабинет
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLocation("/track")}>
                  <MapPin size={14} className="mr-2" />
                  Карьерный трек
                </DropdownMenuItem>
                {(user.role === 'admin' || user.role === 'superadmin') && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setLocation("/admin")}>
                      <Settings size={14} className="mr-2" />
                      Панель управления
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                  <LogOut size={14} className="mr-2" />
                  Выйти
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setLocation("/login")} data-testid="nav-login">
                Войти
              </Button>
              <Button size="sm" onClick={() => setLocation("/register")} data-testid="nav-register">
                Регистрация
              </Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
