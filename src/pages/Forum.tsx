import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { forumStore, ForumTopic } from "@/lib/store";
import { Navbar } from "@/components/Navbar";
import { Stars } from "@/components/Stars";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare, Plus, ArrowLeft } from "lucide-react";
import { Label } from "@/components/ui/label";

function TopicList() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [topics, setTopics] = useState<ForumTopic[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    setTopics(forumStore.getAll());
  }, []);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    forumStore.createTopic(title, content, user.username, user.id);
    setTopics(forumStore.getAll());
    setTitle("");
    setContent("");
    setShowForm(false);
  }

  return (
    <div className="min-h-screen bg-background">
      <Stars count={80} />
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 pt-24 pb-16">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Форум</h1>
          {user && (
            <Button onClick={() => setShowForm(!showForm)} className="gap-2" data-testid="button-new-topic">
              <Plus size={16} />
              Новая тема
            </Button>
          )}
        </div>

        {showForm && user && (
          <form onSubmit={handleCreate} className="bg-card border border-border rounded-xl p-6 mb-8 space-y-4">
            <h2 className="font-semibold">Создать тему</h2>
            <div className="space-y-1.5">
              <Label>Заголовок</Label>
              <Input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Тема обсуждения"
                required
                data-testid="input-topic-title"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Описание</Label>
              <Textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="Подробнее опишите вашу тему..."
                required
                rows={4}
                data-testid="input-topic-content"
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" data-testid="button-create-topic">Создать</Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Отмена</Button>
            </div>
          </form>
        )}

        <div className="space-y-3">
          {topics.map(topic => (
            <Link key={topic.id} href={`/forum/${topic.id}`}>
              <div className="bg-card border border-border rounded-xl p-5 hover:border-primary/50 transition-all hover:-translate-y-0.5 duration-200 cursor-pointer" data-testid={`topic-${topic.id}`}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold mb-1">{topic.title}</h3>
                    <p className="text-muted-foreground text-sm line-clamp-2">{topic.content}</p>
                  </div>
                  <div className="shrink-0 flex items-center gap-1 text-muted-foreground text-sm">
                    <MessageSquare size={14} />
                    {topic.replies.length}
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                  <span className="font-mono">{topic.author}</span>
                  <span>·</span>
                  <span>{new Date(topic.createdAt).toLocaleDateString('ru-RU')}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {topics.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <MessageSquare size={40} className="mx-auto mb-4 opacity-30" />
            <p>Пока нет тем. Создайте первую!</p>
          </div>
        )}
      </div>
    </div>
  );
}

function TopicDetail({ id }: { id: string }) {
  const { user } = useAuth();
  const [topic, setTopic] = useState<ForumTopic | null>(null);
  const [reply, setReply] = useState("");

  useEffect(() => {
    const t = forumStore.getById(id);
    setTopic(t || null);
  }, [id]);

  function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !reply.trim()) return;
    forumStore.addReply(id, reply, user.username, user.id);
    setTopic(forumStore.getById(id) || null);
    setReply("");
  }

  if (!topic) return <div className="flex items-center justify-center min-h-screen"><p>Тема не найдена</p></div>;

  return (
    <div className="min-h-screen bg-background">
      <Stars count={80} />
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 pt-24 pb-16">
        <Link href="/forum">
          <Button variant="ghost" size="sm" className="gap-2 mb-6">
            <ArrowLeft size={16} />
            Назад к форуму
          </Button>
        </Link>

        {/* Topic */}
        <div className="bg-card border border-border rounded-xl p-6 mb-6">
          <h1 className="text-2xl font-bold mb-3">{topic.title}</h1>
          <p className="text-muted-foreground leading-relaxed mb-4">{topic.content}</p>
          <div className="text-xs text-muted-foreground font-mono">
            {topic.author} · {new Date(topic.createdAt).toLocaleDateString('ru-RU')}
          </div>
        </div>

        {/* Replies */}
        {topic.replies.length > 0 && (
          <div className="space-y-4 mb-6">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
              Ответы ({topic.replies.length})
            </h2>
            {topic.replies.map(r => (
              <div key={r.id} className="bg-card border border-border rounded-xl p-5" data-testid={`reply-${r.id}`}>
                <p className="text-muted-foreground leading-relaxed mb-3">{r.content}</p>
                <div className="text-xs text-muted-foreground font-mono">
                  {r.author} · {new Date(r.createdAt).toLocaleDateString('ru-RU')}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reply form */}
        {user ? (
          <form onSubmit={handleReply} className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="font-semibold">Оставить ответ</h3>
            <Textarea
              value={reply}
              onChange={e => setReply(e.target.value)}
              placeholder="Ваш ответ..."
              rows={4}
              required
              data-testid="input-reply"
            />
            <Button type="submit" data-testid="button-submit-reply">Отправить</Button>
          </form>
        ) : (
          <div className="bg-card border border-border rounded-xl p-6 text-center">
            <p className="text-muted-foreground mb-3">Войдите, чтобы оставить ответ</p>
            <Link href="/login">
              <Button size="sm">Войти</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Forum() {
  return <TopicList />;
}

export { TopicDetail };
