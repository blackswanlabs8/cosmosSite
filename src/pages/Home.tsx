import { useLocation } from "wouter";
import { Stars } from "@/components/Stars";
import { SECTIONS, SECTION_CONTENT, QUIZZES } from "@/lib/data";
import { useAuth } from "@/lib/auth-context";
import { MessageSquare, User, MapPin } from "lucide-react";

interface NavPlanet {
  id: string;
  label: string;
  sublabel: string;
  color: string;
  position: { x: string; y: string };
  size: number;
  icon: React.ReactNode;
  route: string;
  requiresAuth: boolean;
}

const NAV_PLANETS: NavPlanet[] = [
  {
    id: 'nav-forum',
    label: 'Форум',
    sublabel: 'Обсуждения',
    color: '#8B7EC8',
    position: { x: '50%', y: '18%' },
    size: 62,
    icon: <MessageSquare size={18} />,
    route: '/forum',
    requiresAuth: false,
  },
  {
    id: 'nav-profile',
    label: 'Кабинет',
    sublabel: 'Мой профиль',
    color: '#5BA4A4',
    position: { x: '85%', y: '40%' },
    size: 58,
    icon: <User size={16} />,
    route: '/profile',
    requiresAuth: true,
  },
  {
    id: 'nav-track',
    label: 'Карьера',
    sublabel: 'Карьерный трек',
    color: '#C8966E',
    position: { x: '82%', y: '78%' },
    size: 56,
    icon: <MapPin size={16} />,
    route: '/track',
    requiresAuth: true,
  },
];

function getSectionCompletion(sectionId: string, completedContent: string[]): number {
  const blocks = SECTION_CONTENT[sectionId] || [];
  const quiz = QUIZZES.find(q => q.sectionId === sectionId);
  const trackable: string[] = [
    ...blocks.map(b => b.id),
    ...(quiz ? [`test_${quiz.id}`] : []),
  ];
  if (trackable.length === 0) return 0;
  const done = trackable.filter(id => completedContent.includes(id)).length;
  return Math.round((done / trackable.length) * 100);
}

export default function Home() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  function handleSectionClick(sectionId: string) {
    if (!user) {
      setLocation("/login");
      return;
    }
    setLocation(`/section/${sectionId}`);
  }

  function handleNavClick(planet: NavPlanet) {
    if (planet.requiresAuth && !user) {
      setLocation("/login");
      return;
    }
    setLocation(planet.route);
  }

  return (
    <div className="fixed inset-0 bg-[#020814] overflow-hidden">
      <Stars count={300} />

      {/* Motivational phrase */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center z-10 pointer-events-none">
        <p className="font-mono text-sm md:text-base tracking-[0.25em] text-white/15 uppercase select-none">
          Твой путь в космонавтику начинается здесь
        </p>
      </div>

      {/* ─── Educational section planets ─── */}
      {SECTIONS.map((section, idx) => {
        const pct = user ? getSectionCompletion(section.id, user.completedContent) : 0;

        return (
          <div
            key={section.id}
            className="absolute z-20 cursor-pointer group"
            style={{
              left: section.position.x,
              top: section.position.y,
              transform: 'translate(-50%, -50%)',
            }}
            onClick={() => handleSectionClick(section.id)}
            data-testid={`planet-${section.id}`}
          >
            {/* Orbit ring */}
            <div
              className="orbit-ring absolute"
              style={{
                width: section.size * 1.65,
                height: section.size * 1.65,
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            />

            {/* Progress arc overlay (SVG) */}
            {user && pct > 0 && (
              <svg
                className="absolute pointer-events-none"
                style={{
                  width: section.size * 1.65,
                  height: section.size * 1.65,
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                }}
                viewBox="0 0 100 100"
              >
                <circle
                  cx="50" cy="50"
                  r="46"
                  fill="none"
                  stroke={section.color}
                  strokeWidth="2.5"
                  strokeOpacity="0.6"
                  strokeDasharray={`${(pct / 100) * 289} 289`}
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                />
              </svg>
            )}

            {/* Planet sphere */}
            <div
              className="relative rounded-full transition-all duration-500 group-hover:scale-110"
              style={{
                width: section.size,
                height: section.size,
                background: `radial-gradient(circle at 35% 35%, ${lighten(section.color)}, ${section.color}, ${darken(section.color)})`,
                boxShadow: `0 0 28px ${section.color}40, 0 0 55px ${section.color}18, inset 0 0 18px ${darken(section.color)}80`,
                animationDelay: `${idx * 0.8}s`,
              }}
            >
              {/* Band texture */}
              <div
                className="absolute inset-0 rounded-full opacity-25"
                style={{
                  background: `url("data:image/svg+xml,%3Csvg width='${section.size}' height='${section.size}' xmlns='http://www.w3.org/2000/svg'%3E%3Cellipse cx='${section.size * 0.4}' cy='${section.size * 0.32}' rx='${section.size * 0.3}' ry='${section.size * 0.07}' fill='none' stroke='white' stroke-width='1' opacity='0.2'/%3E%3Cellipse cx='${section.size * 0.55}' cy='${section.size * 0.58}' rx='${section.size * 0.25}' ry='${section.size * 0.055}' fill='none' stroke='white' stroke-width='1' opacity='0.15'/%3E%3C/svg%3E")`,
                }}
              />
            </div>

            {/* Always-visible label below planet */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 text-center pointer-events-none flex flex-col items-center gap-0.5">
              <p
                className="font-mono text-[10px] tracking-[0.18em] uppercase whitespace-nowrap transition-colors duration-300"
                style={{ color: `${section.color}CC` }}
              >
                {section.title}
              </p>
              {user && (
                <span
                  className="font-mono text-[9px] tracking-wider whitespace-nowrap transition-opacity duration-300"
                  style={{ color: pct === 100 ? '#4ade80' : 'rgba(255,255,255,0.35)' }}
                >
                  {pct === 100 ? '✓ изучено' : pct > 0 ? `${pct}% изучено` : ''}
                </span>
              )}
            </div>
          </div>
        );
      })}

      {/* ─── Navigation planets (Forum / Profile / Track) ─── */}
      {NAV_PLANETS.map((planet) => (
        <div
          key={planet.id}
          className="absolute z-20 cursor-pointer group"
          style={{
            left: planet.position.x,
            top: planet.position.y,
            transform: 'translate(-50%, -50%)',
          }}
          onClick={() => handleNavClick(planet)}
          data-testid={`planet-${planet.id}`}
        >
          {/* Subtle orbit */}
          <div
            className="orbit-ring absolute opacity-50"
            style={{
              width: planet.size * 1.7,
              height: planet.size * 1.7,
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          />

          {/* Planet sphere — slightly desaturated to distinguish from content planets */}
          <div
            className="relative rounded-full transition-all duration-500 group-hover:scale-110 flex items-center justify-center"
            style={{
              width: planet.size,
              height: planet.size,
              background: `radial-gradient(circle at 35% 35%, ${lighten(planet.color)}, ${planet.color}, ${darken(planet.color)})`,
              boxShadow: `0 0 20px ${planet.color}35, 0 0 40px ${planet.color}15, inset 0 0 14px ${darken(planet.color)}60`,
            }}
          >
            <span className="text-white/60 group-hover:text-white/90 transition-colors duration-300">
              {planet.icon}
            </span>
          </div>

          {/* Always-visible label */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 text-center pointer-events-none">
            <p
              className="font-mono text-[10px] tracking-[0.18em] uppercase whitespace-nowrap"
              style={{ color: `${planet.color}BB` }}
            >
              {planet.label}
            </p>
          </div>
        </div>
      ))}

      {/* Bottom hint */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 text-center z-20 pointer-events-none">
        <p className="font-mono text-[10px] text-white/18 tracking-widest uppercase">
          {user ? `${user.username}  ·  ${user.points} очков` : 'Войдите, чтобы начать изучение'}
        </p>
      </div>
    </div>
  );
}

function lighten(hex: string): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, (num >> 16) + 60);
  const g = Math.min(255, ((num >> 8) & 0xff) + 60);
  const b = Math.min(255, (num & 0xff) + 60);
  return `rgb(${r},${g},${b})`;
}

function darken(hex: string): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, (num >> 16) - 40);
  const g = Math.max(0, ((num >> 8) & 0xff) - 40);
  const b = Math.max(0, (num & 0xff) - 40);
  return `rgb(${r},${g},${b})`;
}
