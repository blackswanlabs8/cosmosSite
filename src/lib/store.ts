// LocalStorage-based store for all app data

export type Role = 'user' | 'admin' | 'superadmin';

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  role: Role;
  points: number;
  achievements: string[];
  completedContent: string[];
  resumeStatus?: string;
  resumeName?: string;
  createdAt: string;
}

export interface News {
  id: string;
  title: string;
  summary: string;
  content: string;
  section: string;
  image?: string;
  author: string;
  createdAt: string;
}

export interface ForumTopic {
  id: string;
  title: string;
  content: string;
  author: string;
  authorId: string;
  createdAt: string;
  replies: ForumReply[];
}

export interface ForumReply {
  id: string;
  content: string;
  author: string;
  authorId: string;
  createdAt: string;
}

export interface TrackStatus {
  userId: string;
  status: string;
  updatedAt: string;
  adminNote?: string;
}

const STORAGE_KEYS = {
  USERS: 'cosmos_users',
  CURRENT_USER: 'cosmos_current_user',
  NEWS: 'cosmos_news',
  FORUM: 'cosmos_forum',
  TRACK_STATUSES: 'cosmos_track_statuses',
};

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
    return fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, data: unknown) {
  localStorage.setItem(key, JSON.stringify(data));
}

// TRACK STATUSES
export const TRACK_STAGES = [
  'not_submitted',
  'submitted',
  'under_review',
  'feedback_received',
  'revision_needed',
  'review_complete',
  'recommended',
];

export const TRACK_STAGE_LABELS: Record<string, string> = {
  not_submitted: 'Заявка не подана',
  submitted: 'Заявка подана',
  under_review: 'На проверке',
  feedback_received: 'Получен фидбек',
  revision_needed: 'Требуется доработка',
  review_complete: 'Рассмотрение завершено',
  recommended: 'Рекомендован к следующему этапу',
};

// INITIAL DATA
function initializeStore() {
  const users = load<User[]>(STORAGE_KEYS.USERS, []);
  if (users.length === 0) {
    const initialUsers: User[] = [
      {
        id: 'superadmin-1',
        username: 'superadmin',
        email: 'super@cosmos.ru',
        password: 'super123',
        role: 'superadmin',
        points: 0,
        achievements: [],
        completedContent: [],
        createdAt: new Date().toISOString(),
      },
      {
        id: 'admin-1',
        username: 'admin',
        email: 'admin@cosmos.ru',
        password: 'admin123',
        role: 'admin',
        points: 0,
        achievements: [],
        completedContent: [],
        createdAt: new Date().toISOString(),
      },
      {
        id: 'user-1',
        username: 'cosmonaut',
        email: 'user@cosmos.ru',
        password: 'user123',
        role: 'user',
        points: 0,
        achievements: [],
        completedContent: [],
        createdAt: new Date().toISOString(),
      },
    ];
    save(STORAGE_KEYS.USERS, initialUsers);
  }

  const news = load<News[]>(STORAGE_KEYS.NEWS, []);
  if (news.length === 0) {
    const initialNews: News[] = [
      {
        id: 'news-1',
        title: 'Роскосмос объявил о новой лунной программе',
        summary: 'Россия планирует запустить новую миссию на Луну в 2026 году.',
        content: `Роскосмос официально объявил о планах по запуску орбитальной станции вокруг Луны в рамках программы "Луна-26". Это станет значимым шагом в возобновлении российской лунной программы после успеха "Луна-25".\n\nМиссия включает исследование лунных ресурсов, картографирование поверхности и подготовку к будущим пилотируемым экспедициям. По словам главного инженера проекта, технологии, разработанные для этой миссии, будут использованы и в последующих программах.\n\nИнвестиции в проект составят более 15 миллиардов рублей. Часть средств направят на подготовку молодых специалистов — участников программы космонавтики.`,
        section: 'astronautics',
        author: 'admin',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: 'news-2',
        title: 'Новые технологии скафандров: тест прошел успешно',
        summary: 'Испытания следующего поколения скафандров для работы в открытом космосе завершились успехом.',
        content: `Инженеры НПП "Звезда" успешно завершили серию испытаний нового скафандра "Орлан-ИСС-Т". Новая модель весит на 8 кг меньше, обеспечивает увеличенный радиус движений и имеет встроенную систему диагностики.\n\nТесты проводились в вакуумной камере при температурах от -150 до +150 градусов Цельсия. Все системы жизнеобеспечения показали надёжную работу в условиях, максимально приближённых к открытому космосу.\n\nСкафандр планируется использовать для выходов в открытый космос с Российского сегмента МКС уже в следующем году.`,
        section: 'technologies',
        author: 'admin',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: 'news-3',
        title: 'Молодой инженер из Самары попал в отряд космонавтов',
        summary: 'Алексей Воронов стал самым молодым кандидатом в космонавты за последние 10 лет.',
        content: `28-летний инженер Алексей Воронов из Самарского государственного аэрокосмического университета прошёл все этапы отбора в отряд космонавтов Роскосмоса. Он стал самым молодым кандидатом за последнее десятилетие.\n\nАлексей специализируется на системах терморегуляции орбитальных аппаратов. Его путь в космонавтику начался с участия в студенческой олимпиаде по аэрокосмической инженерии, где он занял первое место.\n\n"Главное — никогда не останавливаться и постоянно учиться," — говорит Алексей. Его история вдохновляет тысячи молодых людей, мечтающих о космосе.`,
        section: 'astronautics',
        author: 'admin',
        createdAt: new Date().toISOString(),
      },
    ];
    save(STORAGE_KEYS.NEWS, initialNews);
  }

  const forum = load<ForumTopic[]>(STORAGE_KEYS.FORUM, []);
  if (forum.length === 0) {
    const initialForum: ForumTopic[] = [
      {
        id: 'topic-1',
        title: 'Как начать путь в космическую инженерию?',
        content: 'Расскажите, с чего начинали и что помогло попасть в отрасль. Какие ВУЗы рекомендуете?',
        author: 'cosmonaut',
        authorId: 'user-1',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        replies: [
          {
            id: 'reply-1',
            content: 'Начните с МГТУ им. Баумана или МАИ. Участвуйте в студенческих проектах CubeSat — это даёт практику и связи.',
            author: 'admin',
            authorId: 'admin-1',
            createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          },
        ],
      },
      {
        id: 'topic-2',
        title: 'Физическая подготовка для кандидата в космонавты',
        content: 'Какие требования к физической форме? Что тренировать в первую очередь?',
        author: 'cosmonaut',
        authorId: 'user-1',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        replies: [],
      },
    ];
    save(STORAGE_KEYS.FORUM, initialForum);
  }
}

initializeStore();

// USER STORE
export const userStore = {
  getAll(): User[] {
    return load<User[]>(STORAGE_KEYS.USERS, []);
  },

  getById(id: string): User | undefined {
    return this.getAll().find(u => u.id === id);
  },

  getCurrent(): User | null {
    const id = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (!id) return null;
    return this.getById(id) || null;
  },

  setCurrent(id: string | null) {
    if (id) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, id);
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  login(email: string, password: string): User | null {
    const user = this.getAll().find(u => u.email === email && u.password === password);
    if (user) {
      this.setCurrent(user.id);
      return user;
    }
    return null;
  },

  logout() {
    this.setCurrent(null);
  },

  register(username: string, email: string, password: string): User | null {
    const users = this.getAll();
    if (users.find(u => u.email === email)) return null;
    const newUser: User = {
      id: `user-${Date.now()}`,
      username,
      email,
      password,
      role: 'user',
      points: 0,
      achievements: [],
      completedContent: [],
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    save(STORAGE_KEYS.USERS, users);
    this.setCurrent(newUser.id);
    return newUser;
  },

  update(id: string, updates: Partial<User>) {
    const users = this.getAll();
    const idx = users.findIndex(u => u.id === id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...updates };
      save(STORAGE_KEYS.USERS, users);
    }
  },

  createAdmin(username: string, email: string, password: string): User | null {
    const users = this.getAll();
    if (users.find(u => u.email === email)) return null;
    const newAdmin: User = {
      id: `admin-${Date.now()}`,
      username,
      email,
      password,
      role: 'admin',
      points: 0,
      achievements: [],
      completedContent: [],
      createdAt: new Date().toISOString(),
    };
    users.push(newAdmin);
    save(STORAGE_KEYS.USERS, users);
    return newAdmin;
  },

  addPoints(userId: string, contentId: string, points: number) {
    const users = this.getAll();
    const user = users.find(u => u.id === userId);
    if (!user) return;
    if (user.completedContent.includes(contentId)) return; // no farming
    user.completedContent.push(contentId);
    user.points += points;
    // Check achievements
    if (user.points >= 100 && !user.achievements.includes('first_100')) {
      user.achievements.push('first_100');
    }
    if (user.points >= 500 && !user.achievements.includes('points_500')) {
      user.achievements.push('points_500');
    }
    if (user.completedContent.length >= 5 && !user.achievements.includes('curious_mind')) {
      user.achievements.push('curious_mind');
    }
    if (user.completedContent.filter(c => c.startsWith('test_')).length >= 1 && !user.achievements.includes('first_test')) {
      user.achievements.push('first_test');
    }
    save(STORAGE_KEYS.USERS, users);
  },
};

// NEWS STORE
export const newsStore = {
  getAll(): News[] {
    return load<News[]>(STORAGE_KEYS.NEWS, []);
  },

  getById(id: string): News | undefined {
    return this.getAll().find(n => n.id === id);
  },

  getBySection(section: string): News[] {
    return this.getAll().filter(n => n.section === section);
  },

  create(news: Omit<News, 'id' | 'createdAt'>): News {
    const all = this.getAll();
    const newNews: News = {
      ...news,
      id: `news-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    all.unshift(newNews);
    save(STORAGE_KEYS.NEWS, all);
    return newNews;
  },

  update(id: string, updates: Partial<News>) {
    const all = this.getAll();
    const idx = all.findIndex(n => n.id === id);
    if (idx !== -1) {
      all[idx] = { ...all[idx], ...updates };
      save(STORAGE_KEYS.NEWS, all);
    }
  },

  delete(id: string) {
    const all = this.getAll().filter(n => n.id !== id);
    save(STORAGE_KEYS.NEWS, all);
  },
};

// FORUM STORE
export const forumStore = {
  getAll(): ForumTopic[] {
    return load<ForumTopic[]>(STORAGE_KEYS.FORUM, []);
  },

  getById(id: string): ForumTopic | undefined {
    return this.getAll().find(t => t.id === id);
  },

  createTopic(title: string, content: string, author: string, authorId: string): ForumTopic {
    const all = this.getAll();
    const topic: ForumTopic = {
      id: `topic-${Date.now()}`,
      title,
      content,
      author,
      authorId,
      createdAt: new Date().toISOString(),
      replies: [],
    };
    all.unshift(topic);
    save(STORAGE_KEYS.FORUM, all);
    return topic;
  },

  addReply(topicId: string, content: string, author: string, authorId: string) {
    const all = this.getAll();
    const topic = all.find(t => t.id === topicId);
    if (!topic) return;
    topic.replies.push({
      id: `reply-${Date.now()}`,
      content,
      author,
      authorId,
      createdAt: new Date().toISOString(),
    });
    save(STORAGE_KEYS.FORUM, all);
  },
};

// TRACK STATUS STORE
export const trackStore = {
  getAll(): TrackStatus[] {
    return load<TrackStatus[]>(STORAGE_KEYS.TRACK_STATUSES, []);
  },

  getByUser(userId: string): TrackStatus | null {
    return this.getAll().find(t => t.userId === userId) || null;
  },

  setStatus(userId: string, status: string, adminNote?: string) {
    const all = this.getAll();
    const idx = all.findIndex(t => t.userId === userId);
    const entry: TrackStatus = {
      userId,
      status,
      updatedAt: new Date().toISOString(),
      adminNote,
    };
    if (idx !== -1) {
      all[idx] = entry;
    } else {
      all.push(entry);
    }
    save(STORAGE_KEYS.TRACK_STATUSES, all);
  },
};
