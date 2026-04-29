import { useParams, Link } from "wouter";
import { newsStore } from "@/lib/store";
import { Navbar } from "@/components/Navbar";
import { Stars } from "@/components/Stars";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, User } from "lucide-react";

export default function NewsArticle() {
  const { id } = useParams<{ id: string }>();
  const article = newsStore.getById(id || "");

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Статья не найдена</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Stars count={60} />
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 pt-24 pb-16">
        <Link href={`/section/${article.section}`}>
          <Button variant="ghost" size="sm" className="gap-2 mb-6">
            <ArrowLeft size={16} />
            Назад к разделу
          </Button>
        </Link>

        <article>
          <h1 className="text-3xl font-bold mb-4">{article.title}</h1>

          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-8">
            <span className="flex items-center gap-1">
              <Calendar size={14} />
              {new Date(article.createdAt).toLocaleDateString('ru-RU')}
            </span>
            <span className="flex items-center gap-1">
              <User size={14} />
              {article.author}
            </span>
          </div>

          <div className="prose prose-invert max-w-none">
            {article.content.split('\n\n').map((paragraph, idx) => (
              <p key={idx} className="mb-4 text-muted-foreground leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        </article>

        <div className="mt-12 p-4 bg-primary/10 border border-primary/30 rounded-lg">
          <p className="text-sm text-primary">
            ✓ Вы прочитали эту статью. Баллы за изучение новости зачислены автоматически.
          </p>
        </div>
      </div>
    </div>
  );
}
