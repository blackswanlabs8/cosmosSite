import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { ACHIEVEMENTS } from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { Stars } from "@/components/Stars";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Star, Trophy, BookOpen, MapPin, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Profile() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!user) setLocation("/login");
  }, [user, setLocation]);

  if (!user) return null;

  const progress = Math.min(100, Math.round((user.points / 500) * 100));
  const level = Math.floor(user.points / 100) + 1;

  return (
    <div className="min-h-screen bg-background">
      <Stars count={80} />
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 pt-24 pb-16">
        {/* Header */}
        <div className="flex items-start gap-6 mb-10">
          <div className="w-20 h-20 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-3xl font-bold text-primary">
            {user.username[0].toUpperCase()}
          </div>
          <div>
            <h1 className="text-3xl font-bold">{user.username}</h1>
            <p className="text-muted-foreground">{user.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="outline" className="font-mono">
                {user.role === 'superadmin' ? 'Суперадмин' : user.role === 'admin' ? 'Администратор' : 'Пользователь'}
              </Badge>
              <Badge className="gap-1 font-mono">
                <Star size={12} />
                {user.points} очков
              </Badge>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Progress */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <Rocket size={18} className="text-primary" />
              Прогресс
            </h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Уровень {level}</span>
                  <span className="font-mono">{user.points}/500</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="bg-muted rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-primary">{user.points}</p>
                  <p className="text-xs text-muted-foreground">Баллов</p>
                </div>
                <div className="bg-muted rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-primary">{user.completedContent.length}</p>
                  <p className="text-xs text-muted-foreground">Изучено</p>
                </div>
              </div>
            </div>
          </div>

          {/* Achievements */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <Trophy size={18} className="text-primary" />
              Достижения
            </h2>
            {user.achievements.length === 0 ? (
              <p className="text-muted-foreground text-sm">Изучайте материалы и проходите тесты, чтобы получить достижения</p>
            ) : (
              <div className="space-y-3">
                {user.achievements.map(id => {
                  const ach = ACHIEVEMENTS[id];
                  if (!ach) return null;
                  return (
                    <div key={id} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                      <span className="text-2xl">{ach.icon}</span>
                      <div>
                        <p className="font-medium text-sm">{ach.title}</p>
                        <p className="text-xs text-muted-foreground">{ach.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground mb-2">Все достижения:</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(ACHIEVEMENTS).map(([id, ach]) => (
                  <span
                    key={id}
                    className={`text-lg ${user.achievements.includes(id) ? 'opacity-100' : 'opacity-20 grayscale'}`}
                    title={ach.title}
                  >
                    {ach.icon}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Activity */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <BookOpen size={18} className="text-primary" />
              История активности
            </h2>
            {user.completedContent.length === 0 ? (
              <p className="text-muted-foreground text-sm">Начните изучать материалы в разделах</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {user.completedContent.map((id, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    <span className="text-muted-foreground font-mono text-xs truncate">
                      {id.startsWith('test_') ? `Тест: ${id}` : id.startsWith('news_') ? `Новость: ${id}` : `Материал: ${id}`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Career */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <MapPin size={18} className="text-primary" />
              Карьерный трек
            </h2>
            <p className="text-muted-foreground text-sm mb-4">
              {user.resumeName ? (
                <>
                  <span className="text-foreground">Резюме загружено:</span> {user.resumeName}<br />
                  <span className="text-foreground">Статус:</span>{' '}
                  <span className="text-primary">{user.resumeStatus || 'Ожидает рассмотрения'}</span>
                </>
              ) : (
                'Загрузите резюме, чтобы начать карьерный трек'
              )}
            </p>
            <Button size="sm" variant="outline" onClick={() => setLocation('/track')}>
              Перейти к треку
            </Button>
          </div>
        </div>

        {/* Explore sections */}
        <div className="mt-8 bg-card border border-border rounded-xl p-6">
          <h2 className="font-semibold mb-4">Продолжить изучение</h2>
          <div className="flex flex-wrap gap-3">
            {['astronautics', 'technologies', 'rocketry', 'stations', 'exploration'].map(s => (
              <Link key={s} href={`/section/${s}`}>
                <Button variant="outline" size="sm">
                  {s === 'astronautics' ? 'Космонавтика' :
                   s === 'technologies' ? 'Технологии' :
                   s === 'rocketry' ? 'Ракетостроение' :
                   s === 'stations' ? 'Орбитальные станции' :
                   'Исследование'}
                </Button>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
