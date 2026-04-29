import { useState, useEffect, useRef } from "react";
import { useParams, useLocation, Link } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { userStore } from "@/lib/store";
import { SECTIONS, SECTION_CONTENT, QUIZZES, ContentBlock } from "@/lib/data";
import { newsStore } from "@/lib/store";
import { Navbar } from "@/components/Navbar";
import { Stars } from "@/components/Stars";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CheckCircle, BookOpen, Cpu, Trophy, Newspaper, FlaskConical } from "lucide-react";

function ContentBlockCard({ block, index, onRead }: { block: ContentBlock; index: number; onRead: (id: string, points: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [read, setRead] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !read) {
          const timer = setTimeout(() => {
            setRead(true);
            onRead(block.id, block.points);
          }, 3000); // 3 seconds visible = read
          return () => clearTimeout(timer);
        }
      },
      { threshold: 0.6 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [block.id, block.points, onRead, read]);

  const typeIcons: Record<string, React.ReactNode> = {
    history: <BookOpen size={14} />,
    technology: <Cpu size={14} />,
    success: <Trophy size={14} />,
    news: <Newspaper size={14} />,
  };

  const typeLabels: Record<string, string> = {
    history: 'История',
    technology: 'Технологии',
    success: 'История успеха',
    news: 'Новость',
  };

  const isReversed = index % 2 === 1;

  return (
    <div ref={ref} className="content-block py-16 border-b border-border/30">
      <div className={`flex flex-col ${isReversed ? 'md:flex-row-reverse' : 'md:flex-row'} gap-10 items-center`}>
        <div className="w-full md:w-1/2">
          <div className="relative overflow-hidden rounded-xl aspect-video">
            <img
              src={block.image}
              alt={block.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=800`;
              }}
            />
            {read && (
              <div className="absolute top-3 right-3 bg-green-500/90 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                <CheckCircle size={12} />
                +{block.points} очков
              </div>
            )}
          </div>
        </div>
        <div className="w-full md:w-1/2 space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1 text-xs font-mono">
              {typeIcons[block.type]}
              {typeLabels[block.type]}
            </Badge>
          </div>
          <h2 className="text-2xl font-bold">{block.title}</h2>
          <p className="text-muted-foreground leading-relaxed">{block.text}</p>
          <p className="text-xs text-muted-foreground font-mono">
            {read ? '✓ Изучено' : 'Продолжайте читать для зачёта (+' + block.points + ' очков)'}
          </p>
        </div>
      </div>
    </div>
  );
}

function QuizSection({ sectionId }: { sectionId: string }) {
  const { user, refresh } = useAuth();
  const quiz = QUIZZES.find(q => q.sectionId === sectionId);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  if (!quiz) return null;

  const alreadyDone = user?.completedContent.includes(`test_${quiz.id}`);

  function handleAnswer(questionId: string, optionIndex: number) {
    if (submitted || alreadyDone) return;
    setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  }

  function handleSubmit() {
    let correct = 0;
    quiz!.questions.forEach(q => {
      if (answers[q.id] === q.correctIndex) correct++;
    });
    setScore(correct);
    setSubmitted(true);

    if (user) {
      const points = correct * 15;
      userStore.addPoints(user.id, `test_${quiz!.id}`, points);
      refresh();
    }
  }

  const totalPoints = quiz.questions.length * 15;

  return (
    <div className="py-16">
      <div className="flex items-center gap-3 mb-8">
        <FlaskConical size={24} className="text-primary" />
        <h2 className="text-2xl font-bold">Тест по разделу</h2>
        <Badge variant="outline" className="font-mono">
          {totalPoints} очков
        </Badge>
      </div>

      {alreadyDone && (
        <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg mb-6">
          <p className="text-green-400 text-sm flex items-center gap-2">
            <CheckCircle size={16} />
            Вы уже прошли этот тест. Баллы начислены.
          </p>
        </div>
      )}

      <div className="space-y-8">
        {quiz.questions.map((question, qIdx) => (
          <div key={question.id} className="bg-card border border-border rounded-xl p-6">
            <p className="font-semibold mb-4">{qIdx + 1}. {question.text}</p>
            <div className="space-y-2">
              {question.options.map((option, idx) => {
                const isSelected = answers[question.id] === idx;
                const isCorrect = idx === question.correctIndex;
                let className = "w-full text-left p-3 rounded-lg border transition-colors ";

                if (submitted || alreadyDone) {
                  if (isCorrect) className += "border-green-500 bg-green-500/10 text-green-400";
                  else if (isSelected && !isCorrect) className += "border-destructive bg-destructive/10 text-destructive";
                  else className += "border-border bg-background text-muted-foreground";
                } else {
                  className += isSelected
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:border-muted-foreground bg-background";
                }

                return (
                  <button
                    key={idx}
                    className={className}
                    onClick={() => handleAnswer(question.id, idx)}
                    data-testid={`option-${question.id}-${idx}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {(submitted || alreadyDone) && (
              <p className="mt-3 text-sm text-muted-foreground">
                <span className="text-primary">Пояснение:</span> {question.explanation}
              </p>
            )}
          </div>
        ))}
      </div>

      {!submitted && !alreadyDone && (
        <Button
          className="mt-6"
          onClick={handleSubmit}
          disabled={Object.keys(answers).length < quiz.questions.length}
          data-testid="button-submit-quiz"
        >
          Завершить тест
        </Button>
      )}

      {submitted && (
        <div className="mt-6 p-4 bg-primary/10 border border-primary/30 rounded-lg">
          <p className="font-semibold">
            Результат: {score}/{quiz.questions.length} правильных ответов
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Начислено: {score * 15} очков из {totalPoints}
          </p>
        </div>
      )}
    </div>
  );
}

function NewsSection({ sectionId }: { sectionId: string }) {
  const { user, refresh } = useAuth();
  const [, setLocation] = useLocation();
  const news = newsStore.getBySection(sectionId).slice(0, 3);

  function handleNewsClick(newsId: string) {
    if (user) {
      userStore.addPoints(user.id, `news_${newsId}`, 10);
      refresh();
    }
    setLocation(`/news/${newsId}`);
  }

  if (news.length === 0) return null;

  return (
    <div className="py-16 border-b border-border/30">
      <div className="flex items-center gap-3 mb-8">
        <Newspaper size={24} className="text-primary" />
        <h2 className="text-2xl font-bold">Новости раздела</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {news.map(item => (
          <button
            key={item.id}
            className="text-left bg-card border border-border rounded-xl p-5 hover:border-primary/50 transition-all hover:-translate-y-1 duration-200"
            onClick={() => handleNewsClick(item.id)}
            data-testid={`news-card-${item.id}`}
          >
            <p className="font-mono text-xs text-muted-foreground mb-2">
              {new Date(item.createdAt).toLocaleDateString('ru-RU')}
            </p>
            <h3 className="font-semibold text-sm mb-2">{item.title}</h3>
            <p className="text-xs text-muted-foreground line-clamp-3">{item.summary}</p>
            <p className="text-xs text-primary mt-3">Читать полностью →</p>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Section() {
  const { id } = useParams<{ id: string }>();
  const { user, refresh } = useAuth();
  const [, setLocation] = useLocation();

  const section = SECTIONS.find(s => s.id === id);
  const blocks = SECTION_CONTENT[id || ''] || [];

  useEffect(() => {
    if (!user) {
      setLocation("/login");
    }
  }, [user, setLocation]);

  function handleRead(contentId: string, points: number) {
    if (user) {
      userStore.addPoints(user.id, contentId, points);
      refresh();
    }
  }

  if (!section) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Раздел не найден</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Stars count={80} />
      <Navbar />

      {/* Hero */}
      <div
        className="relative pt-14"
        style={{
          background: `linear-gradient(to bottom, ${section.color}15, transparent)`,
          borderBottom: `1px solid ${section.color}20`,
        }}
      >
        <div className="max-w-6xl mx-auto px-4 py-16 flex items-start gap-6">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft size={16} />
              Назад
            </Button>
          </Link>
          <div>
            <h1 className="text-4xl font-bold mb-3" style={{ color: section.color }}>
              {section.title}
            </h1>
            <p className="text-muted-foreground max-w-xl">{section.description}</p>
            {user && (
              <p className="mt-3 text-sm font-mono text-muted-foreground">
                Ваши баллы: <span className="text-primary">{user.points}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4">
        {blocks.map((block, idx) => (
          <ContentBlockCard key={block.id} block={block} index={idx} onRead={handleRead} />
        ))}

        <NewsSection sectionId={id || ''} />

        <QuizSection sectionId={id || ''} />
      </div>

      <div className="h-24" />
    </div>
  );
}
