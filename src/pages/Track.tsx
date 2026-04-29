import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { userStore, trackStore, TRACK_STAGES, TRACK_STAGE_LABELS } from "@/lib/store";
import { Navbar } from "@/components/Navbar";
import { Stars } from "@/components/Stars";
import { Button } from "@/components/ui/button";
import { CheckCircle, Circle, Clock, Upload, FileText } from "lucide-react";

export default function Track() {
  const { user, refresh } = useAuth();
  const [, setLocation] = useLocation();
  const [trackStatus, setTrackStatus] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user) {
      setLocation("/login");
      return;
    }
    const track = trackStore.getByUser(user.id);
    setTrackStatus(track?.status || null);
  }, [user, setLocation]);

  if (!user) return null;

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    setTimeout(() => {
      userStore.update(user.id, { resumeName: file.name, resumeStatus: 'Заявка подана' });
      trackStore.setStatus(user.id, 'submitted');
      setTrackStatus('submitted');
      refresh();
      setUploading(false);
    }, 1500);
  }

  const currentStageIndex = TRACK_STAGES.indexOf(trackStatus || 'not_submitted');

  return (
    <div className="min-h-screen bg-background">
      <Stars count={80} />
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 pt-24 pb-16">
        <h1 className="text-3xl font-bold mb-2">Карьерный трек</h1>
        <p className="text-muted-foreground mb-10">
          Загрузите резюме и отслеживайте статус вашей заявки на участие в программе космической индустрии
        </p>

        {/* Upload Section */}
        <div className="bg-card border border-border rounded-xl p-6 mb-10">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <FileText size={18} className="text-primary" />
            Резюме
          </h2>

          {user.resumeName ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                <FileText size={16} className="text-primary" />
                <span className="text-sm">{user.resumeName}</span>
                <span className="ml-auto text-xs text-muted-foreground">Загружено</span>
              </div>
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={handleFileUpload}
                  data-testid="input-resume-update"
                />
                <Button variant="outline" size="sm" asChild>
                  <span>Обновить резюме</span>
                </Button>
              </label>
            </div>
          ) : (
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <Upload size={32} className="mx-auto text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground mb-4">
                Загрузите резюме в формате PDF, DOC или DOCX
              </p>
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={handleFileUpload}
                  data-testid="input-resume"
                />
                <Button disabled={uploading} data-testid="button-upload-resume" asChild>
                  <span>
                    {uploading ? (
                      <>
                        <span className="animate-spin mr-2">⟳</span>
                        Загрузка...
                      </>
                    ) : (
                      <>
                        <Upload size={16} className="mr-2" />
                        Выбрать файл
                      </>
                    )}
                  </span>
                </Button>
              </label>
            </div>
          )}
        </div>

        {/* Timeline */}
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="font-semibold mb-6 flex items-center gap-2">
            <Clock size={18} className="text-primary" />
            Этапы рассмотрения
          </h2>

          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />

            <div className="space-y-6">
              {TRACK_STAGES.filter(s => s !== 'not_submitted').map((stage, idx) => {
                const stageIdx = TRACK_STAGES.indexOf(stage);
                const isCompleted = currentStageIndex >= stageIdx;
                const isCurrent = currentStageIndex === stageIdx;

                return (
                  <div key={stage} className="relative flex items-start gap-4 pl-10" data-testid={`stage-${stage}`}>
                    <div className="absolute left-0 w-8 h-8 rounded-full flex items-center justify-center bg-background border border-border z-10">
                      {isCompleted ? (
                        <CheckCircle size={18} className="text-green-500" />
                      ) : isCurrent ? (
                        <Circle size={18} className="text-primary animate-pulse" />
                      ) : (
                        <Circle size={18} className="text-muted-foreground/30" />
                      )}
                    </div>

                    <div className={`pb-2 ${!isCompleted ? 'opacity-40' : ''}`}>
                      <p className={`font-medium text-sm ${isCurrent ? 'text-primary' : isCompleted ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {TRACK_STAGE_LABELS[stage]}
                      </p>
                      {isCurrent && (
                        <p className="text-xs text-muted-foreground mt-0.5">Текущий этап</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {!user.resumeName && (
            <div className="mt-6 pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground text-center">
                Загрузите резюме, чтобы начать прохождение трека
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
