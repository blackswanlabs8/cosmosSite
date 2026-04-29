import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { newsStore, userStore, trackStore, User, News, TRACK_STAGES, TRACK_STAGE_LABELS } from "@/lib/store";
import { Navbar } from "@/components/Navbar";
import { Stars } from "@/components/Stars";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, Users, Newspaper, MapPin, UserPlus } from "lucide-react";

const SECTIONS_LIST = [
  { id: 'astronautics', label: 'Космонавтика' },
  { id: 'technologies', label: 'Технологии' },
  { id: 'rocketry', label: 'Ракетостроение' },
  { id: 'stations', label: 'Орбитальные станции' },
  { id: 'exploration', label: 'Исследование' },
];

function NewsTab({ authorName }: { authorName: string }) {
  const [news, setNews] = useState<News[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [section, setSection] = useState("astronautics");

  useEffect(() => {
    setNews(newsStore.getAll());
  }, []);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    newsStore.create({ title, summary, content, section, author: authorName });
    setNews(newsStore.getAll());
    setTitle(""); setSummary(""); setContent(""); setSection("astronautics");
    setShowForm(false);
  }

  function handleDelete(id: string) {
    newsStore.delete(id);
    setNews(newsStore.getAll());
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Новости и статьи</h2>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2" data-testid="button-add-news">
          <Plus size={16} />
          Создать
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-card border border-border rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Заголовок</Label>
              <Input value={title} onChange={e => setTitle(e.target.value)} required data-testid="input-news-title" />
            </div>
            <div className="space-y-1.5">
              <Label>Раздел</Label>
              <Select value={section} onValueChange={setSection}>
                <SelectTrigger data-testid="select-section">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SECTIONS_LIST.map(s => (
                    <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Краткое описание</Label>
            <Input value={summary} onChange={e => setSummary(e.target.value)} required data-testid="input-news-summary" />
          </div>
          <div className="space-y-1.5">
            <Label>Полный текст</Label>
            <Textarea value={content} onChange={e => setContent(e.target.value)} rows={6} required data-testid="input-news-content" />
          </div>
          <div className="flex gap-2">
            <Button type="submit" data-testid="button-submit-news">Опубликовать</Button>
            <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Отмена</Button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {news.map(item => (
          <div key={item.id} className="bg-card border border-border rounded-xl p-4 flex items-start justify-between gap-4" data-testid={`admin-news-${item.id}`}>
            <div>
              <p className="font-medium">{item.title}</p>
              <div className="flex gap-2 mt-1">
                <Badge variant="outline" className="text-xs">{SECTIONS_LIST.find(s => s.id === item.section)?.label}</Badge>
                <span className="text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleDateString('ru-RU')}</span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDelete(item.id)}
              className="text-destructive hover:text-destructive"
              data-testid={`delete-news-${item.id}`}
            >
              <Trash2 size={16} />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResumeTab() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    setUsers(userStore.getAll().filter(u => u.resumeName));
  }, []);

  function handleStatusChange(userId: string, status: string) {
    trackStore.setStatus(userId, status);
    userStore.update(userId, { resumeStatus: TRACK_STAGE_LABELS[status] });
    setUsers(userStore.getAll().filter(u => u.resumeName));
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Управление резюме</h2>

      {users.length === 0 ? (
        <p className="text-muted-foreground text-sm">Нет загруженных резюме</p>
      ) : (
        <div className="space-y-3">
          {users.map(u => {
            const track = trackStore.getByUser(u.id);
            return (
              <div key={u.id} className="bg-card border border-border rounded-xl p-5" data-testid={`resume-${u.id}`}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium">{u.username}</p>
                    <p className="text-sm text-muted-foreground">{u.email}</p>
                    <p className="text-sm mt-1">
                      <span className="text-muted-foreground">Резюме:</span> {u.resumeName}
                    </p>
                    <p className="text-sm">
                      <span className="text-muted-foreground">Статус:</span>{' '}
                      <span className="text-primary">{u.resumeStatus || 'Ожидает'}</span>
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Select
                      value={track?.status || 'submitted'}
                      onValueChange={(val) => handleStatusChange(u.id, val)}
                    >
                      <SelectTrigger className="w-52" data-testid={`status-select-${u.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TRACK_STAGES.filter(s => s !== 'not_submitted').map(s => (
                          <SelectItem key={s} value={s}>{TRACK_STAGE_LABELS[s]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function UsersTab({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  const [users, setUsers] = useState<User[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setUsers(userStore.getAll());
  }, []);

  function handleCreateAdmin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const newAdmin = userStore.createAdmin(username, email, password);
    if (newAdmin) {
      setUsers(userStore.getAll());
      setUsername(""); setEmail(""); setPassword("");
      setShowForm(false);
    } else {
      setError("Email уже используется");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Пользователи</h2>
        {isSuperAdmin && (
          <Button onClick={() => setShowForm(!showForm)} className="gap-2" data-testid="button-add-admin">
            <UserPlus size={16} />
            Создать администратора
          </Button>
        )}
      </div>

      {showForm && isSuperAdmin && (
        <form onSubmit={handleCreateAdmin} className="bg-card border border-border rounded-xl p-6 space-y-4">
          <h3 className="font-semibold">Новый администратор</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Имя</Label>
              <Input value={username} onChange={e => setUsername(e.target.value)} required data-testid="input-admin-username" />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" value={email} onChange={e => setEmail(e.target.value)} required data-testid="input-admin-email" />
            </div>
            <div className="space-y-1.5">
              <Label>Пароль</Label>
              <Input type="password" value={password} onChange={e => setPassword(e.target.value)} required data-testid="input-admin-password" />
            </div>
          </div>
          {error && <p className="text-destructive text-sm">{error}</p>}
          <div className="flex gap-2">
            <Button type="submit" data-testid="button-submit-admin">Создать</Button>
            <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Отмена</Button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {users.map(u => (
          <div key={u.id} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between" data-testid={`user-row-${u.id}`}>
            <div>
              <p className="font-medium">{u.username}</p>
              <p className="text-sm text-muted-foreground">{u.email}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-mono text-muted-foreground">{u.points} pts</span>
              <Badge variant={u.role === 'superadmin' ? 'default' : u.role === 'admin' ? 'secondary' : 'outline'}>
                {u.role === 'superadmin' ? 'Суперадмин' : u.role === 'admin' ? 'Администратор' : 'Пользователь'}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Admin() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!user) {
      setLocation("/login");
      return;
    }
    if (user.role !== 'admin' && user.role !== 'superadmin') {
      setLocation("/");
    }
  }, [user, setLocation]);

  if (!user || (user.role !== 'admin' && user.role !== 'superadmin')) return null;

  return (
    <div className="min-h-screen bg-background">
      <Stars count={60} />
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 pt-24 pb-16">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Панель управления</h1>
          <p className="text-muted-foreground">
            Вы вошли как{' '}
            <span className="text-primary font-mono">
              {user.role === 'superadmin' ? 'Основной администратор' : 'Администратор'}
            </span>
          </p>
        </div>

        <Tabs defaultValue="news">
          <TabsList className="mb-6">
            <TabsTrigger value="news" className="gap-2">
              <Newspaper size={14} />
              Новости
            </TabsTrigger>
            <TabsTrigger value="resumes" className="gap-2">
              <MapPin size={14} />
              Резюме
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-2">
              <Users size={14} />
              Пользователи
            </TabsTrigger>
          </TabsList>

          <TabsContent value="news">
            <NewsTab authorName={user.username} />
          </TabsContent>
          <TabsContent value="resumes">
            <ResumeTab />
          </TabsContent>
          <TabsContent value="users">
            <UsersTab isSuperAdmin={user.role === 'superadmin'} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
