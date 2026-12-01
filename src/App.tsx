import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, BarChart3, BookOpen, CalendarDays, Check, ChevronDown,
  ChevronLeft, ChevronRight, CircleHelp, Clock3, Flame, GraduationCap, House,
  Layers3, Menu, Moon, RotateCcw, Shuffle, Sun, Target, X,
} from "lucide-react";
import {
  allQuestions, flashcards, lessons, questionBank, subjects,
  type Difficulty, type Flashcard, type Question, type SubjectId,
} from "./data";
import {
  clearActiveLocalAccount, progressStorageKey, readActiveLocalAccount,
  registerLocalAccount, signInLocalAccount, type LocalAccount,
} from "./auth";
import StudyBuddy, { type StudySuggestion } from "./StudyBuddy";

type Page = "dashboard" | "subjects" | "lesson" | "cards" | "quiz" | "mock" | "planner" | "progress";
type Rating = "difficult" | "medium" | "easy";
type Saved = {
  name: string;
  theme: "light" | "dark";
  completed: string[];
  cards: Record<string, { rating: Rating; reviewed: boolean; due: number }>;
  history: { date: string; label: string; score: number; total: number; mock: boolean }[];
  totalMinutes: number;
  dailyMinutes: Record<string, number>;
  streak: number;
  lastStudyDate: string;
  sessions: Record<string, string[]>;
  customPlans: Record<string, { id: string; title: string; minutes: number }[]>;
};
type QuizState = {
  questions: Question[];
  answers: Record<number, string>;
  index: number;
  mode: "practice" | "exam";
  mock: boolean;
  seconds: number;
  timerMinutes: number;
  label: string;
  marks: number[];
  finished: boolean;
};

const STORAGE_KEY = "cse-review-hub-state-v1";
const today = () => localDate(new Date());
function localDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
const freshState = (): Saved => ({
  name: "Learner", theme: "light", completed: [], cards: {}, history: [],
  totalMinutes: 0, dailyMinutes: {}, streak: 0, lastStudyDate: "", sessions: {}, customPlans: {},
});
function readSaved(storageKey = STORAGE_KEY): Saved {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw) as Partial<Saved> & {
      completedLessons?: string[];
      flashProgress?: Record<string, { rating: Rating; reviewed: boolean; due: number }>;
      quizHistory?: { date: string; label?: string; subject?: string; score: number; total: number; mock?: boolean }[];
      lastActive?: string;
    };
    const migratedCards = Object.fromEntries(Object.entries(parsed.flashProgress ?? {}).flatMap(([key, progress]) => {
      const [subjectId, index] = key.split(":");
      const subject = subjects.find((item) => item.id === subjectId);
      const cardId = subject ? flashcards[subject.id][Number(index)]?.id : undefined;
      return cardId ? [[cardId, progress]] : [];
    }));
    const migratedHistory = (parsed.quizHistory ?? []).map((entry) => ({
      date: entry.date,
      label: entry.label ?? entry.subject ?? "Practice quiz",
      score: entry.score,
      total: entry.total,
      mock: entry.mock ?? false,
    }));
    return {
      ...freshState(),
      ...parsed,
      completed: parsed.completed ?? parsed.completedLessons ?? [],
      cards: parsed.cards ?? migratedCards,
      history: parsed.history ?? migratedHistory,
      lastStudyDate: parsed.lastStudyDate ?? parsed.lastActive ?? "",
      customPlans: parsed.customPlans ?? {},
    };
  } catch {
    return freshState();
  }
}
function shuffle<T,>(items: T[]): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
function formatTime(seconds: number) {
  const safe = Math.max(0, seconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const remainingSeconds = safe % 60;
  return [hours, minutes, remainingSeconds].map((value) => String(value).padStart(2, "0")).join(":");
}
function minutesText(minutes: number) {
  return minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60 ? `${minutes % 60}m` : ""}`.trim() : `${minutes}m`;
}
function getSubject(id: SubjectId) {
  return subjects.find((subject) => subject.id === id)!;
}
function dailyPlan(date: Date, saved: Saved) {
  const key = localDate(date);
  const done = saved.sessions[key] ?? [];
  const cycle = Math.floor(date.getTime() / 86_400_000);
  const subject = subjects[((cycle % subjects.length) + subjects.length) % subjects.length];
  const day = date.getDay();
  const events = day === 6
    ? [["10:00", "Weekly subject quiz", 30], ["10:30", "Flashcard review", 30]]
    : day === 0
      ? [["09:00", "Weekly reflection", 15], ["09:15", "Mock examination practice", 45]]
      : [["09:00", `${subject.name} · lesson`, 20], ["09:20", "Flashcard review", 20], ["09:40", `${subject.name} · practice quiz`, 15], ["09:55", "Review mistakes", 5]];
  const standardSessions = events.map(([time, title, minutes], index) => ({
    id: `${key}-${index}`,
    time: String(time),
    title: String(title),
    minutes: Number(minutes),
    done: done.includes(`${key}-${index}`),
  }));
  const customSessions = (saved.customPlans[key] ?? []).map((session) => ({
    id: session.id,
    time: "Custom",
    title: session.title,
    minutes: session.minutes,
    done: done.includes(session.id),
  }));
  return [...standardSessions, ...customSessions];
}
const navItems: { id: Page; label: string; icon: typeof House }[] = [
  { id: "dashboard", label: "Overview", icon: House },
  { id: "subjects", label: "Study subjects", icon: BookOpen },
  { id: "cards", label: "Flashcards", icon: Layers3 },
  { id: "quiz", label: "Practice quiz", icon: CircleHelp },
  { id: "mock", label: "Mock exam", icon: GraduationCap },
  { id: "planner", label: "Study planner", icon: CalendarDays },
  { id: "progress", label: "My progress", icon: BarChart3 },
];
const mobileNavItems: { id: Page; label: string; icon: typeof House }[] = [
  { id: "dashboard", label: "Home", icon: House },
  { id: "subjects", label: "Subjects", icon: BookOpen },
  { id: "cards", label: "Cards", icon: Layers3 },
  { id: "quiz", label: "Quiz", icon: CircleHelp },
];

export default function App() {
  const [authBootstrap] = useState(readActiveLocalAccount);
  const [account, setAccount] = useState<LocalAccount | null>(authBootstrap.account);
  const [saved, setSaved] = useState<Saved>(() => authBootstrap.account
    ? readSaved(progressStorageKey(authBootstrap.account.id))
    : freshState());
  const [page, setPage] = useState<Page>("dashboard");
  const [mobileNav, setMobileNav] = useState(false);
  const [subjectId, setSubjectId] = useState<SubjectId>("verbal");
  const [lessonIndex, setLessonIndex] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [quiz, setQuiz] = useState<QuizState | null>(null);
  const [quizSubject, setQuizSubject] = useState<SubjectId | "all">("all");
  const [quizCount, setQuizCount] = useState(10);
  const [quizDifficulty, setQuizDifficulty] = useState<"Any level" | Difficulty>("Any level");
  const [quizMode, setQuizMode] = useState<"practice" | "exam">("practice");
  const [plannerView, setPlannerView] = useState<"daily" | "weekly" | "monthly">("monthly");
  const [monthOffset, setMonthOffset] = useState(0);
  const [mockCount, setMockCount] = useState(170);
  const [mockMinutes, setMockMinutes] = useState(190);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [profileNameDraft, setProfileNameDraft] = useState("");
  const [profileNameError, setProfileNameError] = useState("");
  const [customSessionDialogOpen, setCustomSessionDialogOpen] = useState(false);
  const [customSessionTitle, setCustomSessionTitle] = useState("Focused study session");
  const [customSessionMinutes, setCustomSessionMinutes] = useState("30");
  const [customSessionError, setCustomSessionError] = useState("");
  const [notice, setNotice] = useState("");
  const [authMode, setAuthMode] = useState<"register" | "signin">("register");
  const [authIdentifier, setAuthIdentifier] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState(authBootstrap.error);
  const [authBusy, setAuthBusy] = useState(false);

  useEffect(() => {
    if (account) {
      try {
        localStorage.setItem(progressStorageKey(account.id), JSON.stringify(saved));
      } catch {
        setNotice("Could not save progress. Check available browser storage.");
      }
    }
    document.documentElement.classList.toggle("dark", saved.theme === "dark");
  }, [account, saved]);

  useEffect(() => {
    if (page !== "quiz" || !quiz || quiz.finished) return;
    if (quiz.seconds <= 0) {
      finishQuiz();
      return;
    }
    const timer = window.setTimeout(() => setQuiz((current) => current ? { ...current, seconds: current.seconds - 1 } : current), 1000);
    return () => window.clearTimeout(timer);
  }, [page, quiz]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!mobileNav) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileNav(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileNav]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  async function submitAuthentication(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      let authenticatedAccount: LocalAccount | null;
      if (authMode === "register") {
        const result = await registerLocalAccount(authIdentifier, authPassword);
        authenticatedAccount = result.account;
        if (result.firstAccount) {
          try {
            const legacyProgress = localStorage.getItem(STORAGE_KEY);
            if (legacyProgress) localStorage.setItem(progressStorageKey(result.account.id), legacyProgress);
          } catch {
            setAuthError("Account created, but existing progress could not be migrated from browser storage.");
          }
        }
      } else {
        authenticatedAccount = await signInLocalAccount(authIdentifier, authPassword);
        if (!authenticatedAccount) {
          setAuthError("Username/email or password is incorrect.");
          return;
        }
      }

      const progressKey = progressStorageKey(authenticatedAccount.id);
      const accountProgress = readSaved(progressKey);
      if (authMode === "register" && accountProgress.name === "Learner") {
        accountProgress.name = authIdentifier.trim().split("@")[0].slice(0, 32) || "Learner";
      }
      setSaved(accountProgress);
      setAccount(authenticatedAccount);
      setAuthPassword("");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Could not complete sign in. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  }

  function signOut() {
    try {
      clearActiveLocalAccount();
      setAccount(null);
      setSaved(freshState());
      setQuiz(null);
      setPage("dashboard");
      setProfileDialogOpen(false);
      setAuthMode("signin");
      setAuthError("");
      setAuthPassword("");
    } catch {
      setNotice("Could not sign out. Check browser storage permissions.");
    }
  }

  const flashDeck = useMemo(() => {
    const deck = flashcards[subjectId];
    const due = deck.filter((card) => !saved.cards[card.id] || saved.cards[card.id].due <= Date.now());
    return due.length ? due : deck;
  }, [saved.cards, subjectId]);
  const card = flashDeck[cardIndex % Math.max(1, flashDeck.length)];
  const totalLessons = subjects.reduce((total, item) => total + lessons[item.id].length, 0);
  const completedCount = saved.completed.length;
  const overallProgress = Math.round((completedCount / totalLessons) * 100);
  const reviewedCards = Object.values(saved.cards).filter((entry) => entry.reviewed).length;
  const quizAccuracy = saved.history.length
    ? Math.round(saved.history.reduce((total, entry) => total + entry.score, 0) / saved.history.reduce((total, entry) => total + entry.total, 0) * 100)
    : 0;
  const dailyMinutes = saved.dailyMinutes[today()] ?? 0;
  function recordMinutes(amount: number) {
    setSaved((previous) => {
      const date = today();
      const yesterdayDate = new Date();
      yesterdayDate.setDate(yesterdayDate.getDate() - 1);
      const yesterday = localDate(yesterdayDate);
      const streak = previous.lastStudyDate === date
        ? previous.streak
        : previous.lastStudyDate === yesterday ? previous.streak + 1 : 1;
      return {
        ...previous,
        totalMinutes: previous.totalMinutes + amount,
        dailyMinutes: { ...previous.dailyMinutes, [date]: (previous.dailyMinutes[date] ?? 0) + amount },
        streak,
        lastStudyDate: date,
      };
    });
  }

  function startQuiz(options: { mock?: boolean; count?: number; minutes?: number } = {}) {
    const isMock = options.mock ?? false;
    const amount = options.count ?? quizCount;
    const mins = options.minutes ?? mockMinutes;
    let selected: Question[];
    if (isMock) {
      selected = subjects.flatMap((item, index) => {
        const perSubject = Math.floor(amount / subjects.length) + (index < amount % subjects.length ? 1 : 0);
        return shuffle(questionBank[item.id]).slice(0, perSubject);
      });
    } else {
      const pool = quizSubject === "all" ? allQuestions : questionBank[quizSubject];
      const filtered = quizDifficulty === "Any level" ? pool : pool.filter((item) => item.difficulty === quizDifficulty);
      const chosen = shuffle(filtered);
      if (chosen.length < amount) {
        const remainder = shuffle(pool.filter((item) => !chosen.some((selectedItem) => selectedItem.id === item.id)));
        chosen.push(...remainder.slice(0, amount - chosen.length));
      }
      selected = chosen.slice(0, amount);
    }
    selected = selected.map((item) => ({ ...item, choices: shuffle(item.choices) }));
    setQuiz({
      questions: selected, answers: {}, index: 0, mode: isMock ? "exam" : quizMode,
      mock: isMock, seconds: isMock ? mins * 60 : Math.max(300, selected.length * 45),
      timerMinutes: mins, label: isMock ? "Mock examination" : quizSubject === "all" ? "All subjects" : getSubject(quizSubject).name,
      marks: [], finished: false,
    });
    setPage("quiz");
  }

  function finishQuiz() {
    if (!quiz || quiz.finished) return;
    const current = quiz;
    const score = current.questions.reduce((total, question, index) => total + (current.answers[index] === question.answer ? 1 : 0), 0);
    setQuiz({ ...current, finished: true });
    setSaved((previous) => ({
      ...previous,
      history: [{ date: new Date().toISOString(), label: current.label, score, total: current.questions.length, mock: current.mock }, ...previous.history].slice(0, 40),
    }));
    const elapsedSeconds = current.mock ? current.timerMinutes * 60 - current.seconds : current.questions.length * 45 - current.seconds;
    recordMinutes(Math.max(1, Math.round(elapsedSeconds / 60)));
  }

  function completeLesson() {
    const key = `${subjectId}:${lessonIndex}`;
    if (saved.completed.includes(key)) {
      setNotice("Lesson already complete");
      return;
    }
    setSaved((previous) => ({ ...previous, completed: [...previous.completed, key] }));
    recordMinutes(5);
    setNotice("Lesson marked complete");
  }

  function rateCard(rating: Rating) {
    if (!card) return;
    const interval = rating === "difficult" ? 1 : rating === "medium" ? 3 : 7;
    setSaved((previous) => ({
      ...previous,
      cards: { ...previous.cards, [card.id]: { rating, reviewed: true, due: Date.now() + interval * 86_400_000 } },
    }));
    recordMinutes(1);
    setCardFlipped(false);
    setCardIndex((index) => (index + 1) % Math.max(1, flashDeck.length));
    setNotice(`Saved for review in ${interval} day${interval === 1 ? "" : "s"}`);
  }

  function completeSession(id: string, minutes: number) {
    const date = today();
    setSaved((previous) => ({
      ...previous,
      sessions: { ...previous.sessions, [date]: [...new Set([...(previous.sessions[date] ?? []), id])] },
    }));
    recordMinutes(minutes);
    setNotice("Study session complete");
  }

  function openProfileDialog() {
    setProfileNameDraft(saved.name);
    setProfileNameError("");
    setProfileDialogOpen(true);
  }

  function saveProfileName(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = profileNameDraft.trim();
    if (!name) {
      setProfileNameError("Please enter a display name.");
      return;
    }
    setSaved((previous) => ({ ...previous, name: name.slice(0, 32) }));
    setProfileDialogOpen(false);
  }

  function openCustomSessionDialog() {
    setCustomSessionTitle("Focused study session");
    setCustomSessionMinutes("30");
    setCustomSessionError("");
    setCustomSessionDialogOpen(true);
  }

  function saveCustomSession(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = customSessionTitle.trim();
    const minutes = Number(customSessionMinutes);
    if (!title) {
      setCustomSessionError("Add a name for your study session.");
      return;
    }
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 240) {
      setCustomSessionError("Enter a duration between 1 and 240 minutes.");
      return;
    }
    const id = `custom-${Date.now()}`;
    setSaved((previous) => ({
      ...previous,
      customPlans: {
        ...previous.customPlans,
        [today()]: [...(previous.customPlans[today()] ?? []), { id, title: title.slice(0, 60), minutes }],
      },
    }));
    setCustomSessionDialogOpen(false);
    setNotice("Custom study session added");
  }

  function openSubject(id: SubjectId) {
    setSubjectId(id);
    setLessonIndex(0);
    setPage("subjects");
  }

  function toggleTheme() {
    setSaved((previous) => ({ ...previous, theme: previous.theme === "dark" ? "light" : "dark" }));
  }

  const recentWeak = subjects
    .map((item) => ({ item, mastery: Math.round((saved.completed.filter((key) => key.startsWith(`${item.id}:`)).length / 10) * 100) }))
    .sort((a, b) => a.mastery - b.mastery)
    .slice(0, 2);
  const navPage = page === "lesson" ? "subjects" : page;

  const nav = (
    <nav className="space-y-1">
      {navItems.map(({ id, label, icon: Icon }) => (
        <button key={id} onClick={() => { setPage(id); setMobileNav(false); }} className={`nav-item ${navPage === id ? "nav-item-active" : ""}`}>
          <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
        </button>
      ))}
    </nav>
  );
  const showMobileNav = !(page === "quiz" && quiz && !quiz.finished);

  if (!account) {
    return (
      <main className="grid min-h-dvh place-items-center bg-(--page) px-4 py-10 text-(--ink)">
        <section className="w-full max-w-md rounded-3xl border border-(--line) bg-(--surface) p-6 shadow-xl sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-(--red) font-display text-lg font-extrabold text-white">C</span>
            <span><b className="block font-display text-base">CSE Review Hub</b><small className="text-xs text-(--muted)">Your personal study space</small></span>
          </div>
          <h1 className="mb-2 font-display text-2xl font-extrabold">{authMode === "register" ? "Create your account" : "Welcome back"}</h1>
          <p className="mb-6 text-sm leading-6 text-(--muted)">
            {authMode === "register"
              ? "Save your study progress in this browser with a username or email and password."
              : "Sign in with the username or email and password you registered with."}
          </p>
          <form noValidate onSubmit={submitAuthentication} className="space-y-4">
            <label className="grid gap-1.5 text-xs font-semibold text-(--muted)">
              Username or email
              <input
                autoComplete="username"
                autoFocus
                required
                type="text"
                maxLength={254}
                value={authIdentifier}
                onChange={(event) => { setAuthIdentifier(event.target.value); setAuthError(""); }}
                className="h-12 rounded-xl border border-(--line) bg-(--surface) px-3 text-sm text-(--ink)"
              />
            </label>
            <label className="grid gap-1.5 text-xs font-semibold text-(--muted)">
              Password
              <input
                autoComplete={authMode === "register" ? "new-password" : "current-password"}
                required
                minLength={authMode === "register" ? 8 : undefined}
                type="password"
                value={authPassword}
                onChange={(event) => { setAuthPassword(event.target.value); setAuthError(""); }}
                className="h-12 rounded-xl border border-(--line) bg-(--surface) px-3 text-sm text-(--ink)"
              />
            </label>
            {authError && <p role="alert" className="mb-0 text-sm text-(--red)">{authError}</p>}
            <PrimaryButton type="submit" disabled={authBusy} className="w-full">
              {authBusy ? "Please wait…" : authMode === "register" ? "Create account" : "Sign in"}
            </PrimaryButton>
          </form>
          <p className="mb-0 mt-5 text-center text-sm text-(--muted)">
            {authMode === "register" ? "Already have an account?" : "New to Review Hub?"}{" "}
            <button
              type="button"
              className="font-bold text-(--red) hover:underline"
              onClick={() => { setAuthMode(authMode === "register" ? "signin" : "register"); setAuthError(""); }}
            >
              {authMode === "register" ? "Sign in" : "Create account"}
            </button>
          </p>
          <p className="mb-0 mt-5 border-t border-(--line) pt-4 text-xs leading-5 text-(--muted)">
            Accounts and progress are stored only in this browser. They are not synced to other devices.
          </p>
        </section>
      </main>
    );
  }

  return (
    <div className="min-h-dvh bg-(--page) text-(--ink)">
      <aside id="primary-navigation" aria-label="Main navigation" className={`fixed inset-y-0 left-0 z-30 flex w-64 max-w-[85vw] flex-col border-r border-(--line) bg-(--surface) px-4 py-6 transition-transform lg:translate-x-0 ${mobileNav ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-9 flex items-center gap-3 px-2">
          <span className="grid size-10 place-items-center rounded-xl bg-(--red) font-display text-lg font-extrabold text-white">C</span>
          <span><b className="block font-display text-sm">Review Hub</b><small className="text-xs text-(--muted)">CSE Professional · 2027</small></span>
          <button onClick={() => setMobileNav(false)} className="ml-auto min-h-11 min-w-11 rounded-lg p-2 text-(--muted) lg:hidden" aria-label="Close navigation"><X size={18} /></button>
        </div>
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-(--muted)">Study space</p>
        {nav}
        <div className="mt-auto rounded-2xl border border-(--line) bg-(--soft) p-4">
          <div className="flex items-center justify-between text-xs font-bold"><span>Daily study streak</span><span className="flex items-center gap-1 text-(--red)"><Flame size={14} />{saved.streak} {saved.streak === 1 ? "day" : "days"}</span></div>
          <p className="mb-0 mt-2 text-xs leading-5 text-(--muted)">Small, steady study sessions add up. Keep your momentum going.</p>
        </div>
        <div className="mt-4 flex items-center gap-3 px-2">
          <span className="grid size-9 place-items-center rounded-full bg-[#fff0f1] text-sm font-bold text-(--red)">{saved.name.slice(0, 1).toUpperCase()}</span>
          <span><b className="block text-xs">{saved.name}</b><small className="text-[11px] text-(--muted)">Personal study space</small></span>
        </div>
      </aside>
      {mobileNav && <button aria-label="Close navigation overlay" onClick={() => setMobileNav(false)} className="fixed inset-0 z-20 bg-black/30 lg:hidden" />}

      <main className="min-h-dvh lg:ml-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-(--line) bg-(--page)/95 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileNav(true)} aria-expanded={mobileNav} aria-controls="primary-navigation" className="min-h-11 min-w-11 rounded-lg border border-(--line) bg-(--surface) p-2 lg:hidden" aria-label="Open navigation"><Menu size={18} /></button>
            <span className="text-xs text-(--muted)"><span className="hidden sm:inline">Study space <span className="px-1">›</span></span><b className="text-(--ink)">{page === "lesson" ? "Lesson" : navItems.find((item) => item.id === page)?.label}</b></span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="icon-btn" aria-label="Toggle dark mode">{saved.theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button>
            <button onClick={openProfileDialog} className="flex items-center gap-2 rounded-full p-1.5 pr-2 text-xs font-semibold hover:bg-(--soft)">
              <span className="grid size-8 place-items-center rounded-full bg-[#fff0f1] text-sm font-bold text-(--red)">{saved.name.slice(0, 1).toUpperCase()}</span><span className="hidden sm:inline">{saved.name}</span><ChevronDown size={14} />
            </button>
          </div>
        </header>

        <div className={`mx-auto max-w-350 px-3 py-5 sm:px-4 md:px-8 md:py-9 ${showMobileNav ? "pb-24 sm:pb-9" : "pb-5 sm:pb-9"}`}>
          {page === "dashboard" && (
            <Dashboard
              name={saved.name} totalMinutes={saved.totalMinutes} completed={completedCount}
              reviewedCards={reviewedCards} accuracy={quizAccuracy} streak={saved.streak}
              dailyMinutes={dailyMinutes}
              saved={saved} weak={recentWeak} onContinue={() => {
                const next = subjects.find((item) => !saved.completed.includes(`${item.id}:0`)) ?? subjects[0];
                openSubject(next.id); setPage("lesson");
              }} onOpenSubject={openSubject} onGo={setPage}
              onStartTopic={(id, index) => { setSubjectId(id); setLessonIndex(index); setPage("lesson"); }}
            />
          )}
          {page === "subjects" && (
            <SubjectsPage selected={subjectId} saved={saved} onSelect={setSubjectId} onLesson={(id, index) => { setSubjectId(id); setLessonIndex(index); setPage("lesson"); }} />
          )}
          {page === "lesson" && (
            <LessonPage subjectId={subjectId} index={lessonIndex} saved={saved} onSubject={setSubjectId} onIndex={setLessonIndex} onComplete={completeLesson} onBack={() => setPage("subjects")} />
          )}
          {page === "cards" && (
            <FlashcardPage subjectId={subjectId} cards={flashDeck} card={card} index={cardIndex} flipped={cardFlipped} reviewed={reviewedCards} onSubject={(id) => { setSubjectId(id); setCardIndex(0); setCardFlipped(false); }} onFlip={() => setCardFlipped((flipped) => !flipped)} onRate={rateCard} onShuffle={() => { setCardIndex(Math.floor(Math.random() * flashDeck.length)); setCardFlipped(false); }} onMove={(amount) => { setCardIndex((index) => (index + amount + flashDeck.length) % flashDeck.length); setCardFlipped(false); }} />
          )}
          {page === "quiz" && (
            <QuizPage
              quiz={quiz} subjectId={quizSubject} count={quizCount} difficulty={quizDifficulty} mode={quizMode}
              history={saved.history.filter((entry) => !entry.mock)} accuracy={quizAccuracy}
              onSubject={setQuizSubject} onCount={setQuizCount} onDifficulty={setQuizDifficulty}
              onMode={setQuizMode} onStart={() => startQuiz()} onAnswer={(value) => setQuiz((current) => current ? { ...current, answers: { ...current.answers, [current.index]: value } } : current)}
              onIndex={(index) => setQuiz((current) => current ? { ...current, index } : current)}
              onMark={() => setQuiz((current) => current ? { ...current, marks: current.marks.includes(current.index) ? current.marks.filter((mark) => mark !== current.index) : [...current.marks, current.index] } : current)}
              onFinish={finishQuiz} onRetake={() => startQuiz({ mock: quiz?.mock, count: quiz?.questions.length, minutes: quiz?.timerMinutes })}
            />
          )}
          {page === "mock" && (
            <MockPage count={mockCount} minutes={mockMinutes} history={saved.history.filter((entry) => entry.mock)} onCount={setMockCount} onMinutes={setMockMinutes} onStart={() => startQuiz({ mock: true, count: mockCount, minutes: mockMinutes })} />
          )}
          {page === "planner" && (
            <PlannerPage saved={saved} view={plannerView} monthOffset={monthOffset} onView={setPlannerView} onOffset={setMonthOffset} onComplete={completeSession} onCustom={openCustomSessionDialog} />
          )}
          {page === "progress" && (
            <ProgressPage saved={saved} accuracy={quizAccuracy} totalCards={reviewedCards} progress={overallProgress} onStudy={openSubject} />
          )}
        </div>
      </main>
      <AppDialog open={profileDialogOpen} onClose={() => setProfileDialogOpen(false)} title="Your display name" description="Choose the name shown in your personal study space.">
        <form noValidate onSubmit={saveProfileName} className="space-y-4">
          <label className="grid gap-1.5 text-xs font-semibold text-(--muted)">Display name
            <input autoFocus type="text" maxLength={32} value={profileNameDraft} onChange={(event) => { setProfileNameDraft(event.target.value); setProfileNameError(""); }} className="h-11 rounded-xl border border-(--line) bg-(--surface) px-3 text-sm text-(--ink)" />
          </label>
          {profileNameError && <p role="alert" className="mb-0 text-xs text-(--red)">{profileNameError}</p>}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={signOut} className="secondary-button sm:mr-auto">Sign out</button>
            <button type="button" onClick={() => setProfileDialogOpen(false)} className="secondary-button">Cancel</button>
            <PrimaryButton type="submit">Save name</PrimaryButton>
          </div>
        </form>
      </AppDialog>
      <AppDialog open={customSessionDialogOpen} onClose={() => setCustomSessionDialogOpen(false)} title="Add a study session" description="Create a custom session for today's study plan." icon={<CalendarDays size={20} />}>
        <form noValidate onSubmit={saveCustomSession} className="space-y-4">
          <label className="grid gap-1.5 text-xs font-semibold text-(--muted)">Session name
            <input autoFocus type="text" maxLength={60} value={customSessionTitle} onChange={(event) => { setCustomSessionTitle(event.target.value); setCustomSessionError(""); }} className="h-11 rounded-xl border border-(--line) bg-(--surface) px-3 text-sm text-(--ink)" />
          </label>
          <label className="grid gap-1.5 text-xs font-semibold text-(--muted)">Duration in minutes
            <input type="number" min="1" max="240" step="any" value={customSessionMinutes} onChange={(event) => { setCustomSessionMinutes(event.target.value); setCustomSessionError(""); }} className="h-11 rounded-xl border border-(--line) bg-(--surface) px-3 text-sm text-(--ink)" />
          </label>
          {customSessionError && <p role="alert" className="mb-0 text-xs text-(--red)">{customSessionError}</p>}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setCustomSessionDialogOpen(false)} className="secondary-button">Cancel</button>
            <PrimaryButton type="submit">Add session</PrimaryButton>
          </div>
        </form>
      </AppDialog>
      {showMobileNav && <MobileNavigation page={page} open={mobileNav} onNavigate={(target) => { setPage(target); setMobileNav(false); }} onMore={() => setMobileNav(true)} />}
      {notice && <div role="status" className={`fixed left-1/2 z-50 -translate-x-1/2 rounded-xl bg-neutral-900 px-4 py-3 text-sm text-white shadow-xl ${showMobileNav ? "bottom-20 sm:bottom-5" : "bottom-5"}`}>{notice}</div>}
    </div>
  );
}

function PageHeading({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle: string; action?: React.ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-[10px] font-bold uppercase tracking-[.16em] text-(--red)">{eyebrow}</p><h1 className="mb-1 font-display text-2xl font-extrabold tracking-tight md:text-3xl">{title}</h1><p className="mb-0 text-sm text-(--muted)">{subtitle}</p></div>{action}</div>;
}
function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-(--line) bg-(--surface) p-4 shadow-sm sm:p-5 ${className}`}>{children}</section>;
}
function PrimaryButton({ children, onClick, className = "", disabled, type = "button" }: { children: React.ReactNode; onClick?: () => void; className?: string; disabled?: boolean; type?: "button" | "submit" }) {
  return <button type={type} disabled={disabled} onClick={onClick} className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-(--red) px-4 text-sm font-bold text-white transition hover:bg-(--red-dark) disabled:cursor-not-allowed disabled:opacity-40 ${className}`}>{children}</button>;
}
function AppDialog({ open, onClose, title, description, icon, children }: { open: boolean; onClose: () => void; title: string; description: string; icon?: React.ReactNode; children: React.ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={dialogRef}
      className="app-dialog w-[calc(100%-2rem)] max-w-md rounded-2xl border border-(--line) bg-(--surface) p-0 text-(--ink) shadow-2xl"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        }
      }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="p-5 sm:p-6">
        {icon && <div className="mb-3 grid size-10 place-items-center rounded-xl bg-[#fff0f1] text-(--red)">{icon}</div>}
        <h2 id={titleId} className="mb-2 font-display text-lg font-extrabold">{title}</h2>
        <p id={descriptionId} className="mb-5 text-sm leading-6 text-(--muted)">{description}</p>
        {children}
      </div>
    </dialog>
  );
}
function Metric({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: string | number; note: string }) {
  return <Card className="flex items-center gap-3 p-4"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fff0f1] text-(--red)">{icon}</span><div className="min-w-0"><p className="mb-1 text-xs text-(--muted)">{label}</p><p className="mb-0 font-display text-xl font-extrabold">{value}</p><small className="text-[10px] text-(--muted)">{note}</small></div></Card>;
}

function MobileNavigation({ page, open, onNavigate, onMore }: { page: Page; open: boolean; onNavigate: (page: Page) => void; onMore: () => void }) {
  const activePage = page === "lesson" ? "subjects" : page;
  const moreActive = page === "mock" || page === "planner" || page === "progress";
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {mobileNavItems.map(({ id, label, icon: Icon }) => (
        <button key={id} type="button" aria-current={activePage === id ? "page" : undefined} onClick={() => onNavigate(id)}>
          <Icon size={18} strokeWidth={1.8} />
          <span>{label}</span>
        </button>
      ))}
      <button type="button" aria-current={moreActive ? "page" : undefined} aria-controls="primary-navigation" aria-expanded={open} onClick={onMore}>
        <Menu size={18} strokeWidth={1.8} />
        <span>More</span>
      </button>
    </nav>
  );
}

function Dashboard(props: {
  name: string; totalMinutes: number; completed: number; reviewedCards: number; accuracy: number; streak: number;
  dailyMinutes: number; saved: Saved; weak: { item: (typeof subjects)[number]; mastery: number }[];
  onContinue: () => void; onOpenSubject: (id: SubjectId) => void; onGo: (page: Page) => void;
  onStartTopic: (id: SubjectId, index: number) => void;
}) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setDate(date.getDate() - 6 + index);
    return { label: date.toLocaleDateString("en", { weekday: "short" }), minutes: props.saved.dailyMinutes[localDate(date)] ?? 0 };
  });
  const max = Math.max(60, ...days.map((day) => day.minutes));
  const weakestSubject = props.weak[0]?.item ?? subjects[0];
  const firstIncomplete = weakestSubject.topics.findIndex((_, index) =>
    !props.saved.completed.includes(`${weakestSubject.id}:${index}`),
  );
  const suggestedIndex = firstIncomplete < 0 ? 0 : firstIncomplete;
  const suggestedTopic = weakestSubject.topics[suggestedIndex] ?? weakestSubject.name;
  const buddySuggestions: [StudySuggestion, StudySuggestion, StudySuggestion] = [
    {
      message: `Let's review ${suggestedTopic} next. It's a good place to build your progress.`,
      actionLabel: "Start lesson",
      onAction: () => props.onStartTopic(weakestSubject.id, suggestedIndex),
    },
    {
      message: props.reviewedCards === 0
        ? "A few flashcards are a quick way to start building recall."
        : `You've reviewed ${props.reviewedCards} ${props.reviewedCards === 1 ? "card" : "cards"}. A quick round can help keep them fresh.`,
      actionLabel: "Review cards",
      onAction: () => props.onGo("cards"),
    },
    {
      message: props.accuracy >= 80
        ? "Your quiz results look strong. Try another short set to stay sharp."
        : "A short practice quiz can help you find what to study next.",
      actionLabel: "Take a quiz",
      onAction: () => props.onGo("quiz"),
    },
  ];
  return <>
    <PageHeading eyebrow={new Date().toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" }).toUpperCase()} title={`Good day, ${props.name}`} subtitle="A little progress today brings you closer to exam-ready." action={<PrimaryButton onClick={props.onContinue}><BookOpen size={16} />Continue learning</PrimaryButton>} />
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Metric icon={<Clock3 size={18} />} label="Study time" value={minutesText(props.totalMinutes)} note="All-time learning" />
      <Metric icon={<BookOpen size={18} />} label="Lessons completed" value={props.completed} note="Out of 50 lessons" />
      <Metric icon={<Layers3 size={18} />} label="Cards reviewed" value={props.reviewedCards} note="Spaced review tracked locally" />
      <Metric icon={<Target size={18} />} label="Quiz accuracy" value={`${props.accuracy}%`} note="Across saved attempts" />
    </div>
    <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1.5fr_.8fr]">
      <Card className="relative overflow-hidden border-0 bg-[#fff0f1] p-4 sm:p-6 md:p-8">
        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-[minmax(0,1fr)_200px] md:grid-cols-[minmax(0,1fr)_220px]">
          <div className="order-last min-w-0 sm:order-first">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[.16em] text-(--red)">Your daily study plan</p>
            <h2 className="mb-2 max-w-xl font-display text-2xl font-extrabold leading-tight md:text-3xl">One focused session at a time.</h2>
            <p className="mb-5 max-w-xl text-sm leading-6 text-neutral-600">Lessons and quick practice add up to your one-hour study goal.</p>
            <div className="flex flex-wrap items-center gap-3 text-xs"><span className="rounded-full bg-white px-3 py-2 font-bold text-(--red)">◷ &nbsp;1 hour daily goal</span><span className="flex items-center gap-1 text-neutral-600"><Flame size={14} className="text-(--red)" />{props.streak} day streak</span></div>
          </div>
          <div className="order-first sm:order-last">
            <StudyBuddy suggestions={buddySuggestions} />
          </div>
        </div>
      </Card>
      <Card>
        <div className="flex items-center justify-between"><h2 className="mb-0 font-display text-sm font-bold">Today's goal</h2><span className="text-xs font-bold text-(--red)">{Math.min(100, Math.round(props.dailyMinutes / 60 * 100))}%</span></div>
        <div className="my-5 flex items-center gap-4"><div className="goal-ring" style={{ "--progress": `${Math.min(100, props.dailyMinutes / 60 * 100)}%` } as React.CSSProperties}><span><b>{minutesText(props.dailyMinutes)}</b><small>of 60 min</small></span></div><div><b className="font-display text-lg">{props.dailyMinutes >= 60 ? "Goal complete!" : `${60 - props.dailyMinutes} min to go`}</b></div></div>
        <div className="h-1.5 overflow-hidden rounded-full bg-(--soft)"><div className="h-full rounded-full bg-(--red)" style={{ width: `${Math.min(100, props.dailyMinutes / 60 * 100)}%` }} /></div>
        <button onClick={() => props.onGo("planner")} className="mt-4 text-xs font-bold text-(--red)">View today's plan →</button>
      </Card>
    </div>
    <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1.15fr_.85fr]">
      <Card><div className="flex items-center justify-between"><h2 className="mb-0 font-display text-sm font-bold">Subject progress</h2><button onClick={() => props.onGo("subjects")} className="text-xs font-bold text-(--red)">All subjects →</button></div><div className="mt-5 space-y-4">{subjects.map((item) => {
        const count = props.saved.completed.filter((key) => key.startsWith(`${item.id}:`)).length;
        return <button key={item.id} onClick={() => props.onOpenSubject(item.id)} className="w-full text-left">
          <div className="mb-2 flex items-center justify-between text-xs"><span className="font-bold">{item.name}</span><span className="text-(--muted)">{count}/10 · {count * 10}%</span></div>
          <div className="h-1.5 rounded-full bg-(--soft)"><div className="h-full rounded-full bg-(--red)" style={{ width: `${count * 10}%` }} /></div>
        </button>;
      })}</div></Card>
      <Card><div className="flex items-center justify-between"><h2 className="mb-0 font-display text-sm font-bold">Recommended next</h2><span className="text-[10px] text-(--muted)">Based on progress</span></div><div className="mt-4 divide-y divide-(--line)">{props.weak.map(({ item, mastery }) => <div key={item.id} className="flex items-center gap-3 py-3 first:pt-0"><span className="grid size-9 place-items-center rounded-xl bg-[#fff0f1] text-sm font-bold text-(--red)">{item.icon}</span><span className="min-w-0 flex-1"><b className="block text-xs">{item.topics.find((_, index) => !props.saved.completed.includes(`${item.id}:${index}`)) ?? item.name}</b><small className="text-[10px] text-(--muted)">{item.name} · {mastery}% complete</small></span><button onClick={() => props.onOpenSubject(item.id)} className="text-xs font-bold text-(--red)">Start →</button></div>)}</div><p className="mb-0 mt-2 text-[10px] leading-5 text-(--muted)">Practice material is original study content, not official past CSE questions.</p></Card>
    </div>
    <Card className="mt-4">
      <div className="flex items-start justify-between"><div><h2 className="mb-1 font-display text-sm font-bold">Study activity</h2><p className="mb-0 text-[10px] text-(--muted)">Minutes studied · last 7 days</p></div><button onClick={() => props.onGo("progress")} className="text-xs font-bold text-(--red)">Full progress →</button></div>
      <div className="mt-5 flex h-36 items-end justify-between gap-3">{days.map((day) => <div key={day.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><div title={`${day.minutes} minutes`} className="w-full max-w-12 rounded-t-lg bg-(--red)/80 transition-all" style={{ height: `${Math.max(4, day.minutes / max * 100)}%` }} /><span className="text-[10px] text-(--muted)">{day.label}</span></div>)}</div>
    </Card>
    <div className="mt-4 rounded-xl bg-(--soft) p-4 text-[10px] leading-5 text-(--muted)">For current examination coverage, timing, and announcements, consult the <a className="font-semibold text-(--red) underline" href="https://csc.gov.ph/examination-advisories" target="_blank" rel="noreferrer">Civil Service Commission advisories</a> and the <a className="font-semibold text-(--red) underline" href="https://lawphil.net/consti/cons1987.html" target="_blank" rel="noreferrer">1987 Constitution</a>.</div>
  </>;
}

function SubjectsPage({ selected, saved, onSelect, onLesson }: { selected: SubjectId; saved: Saved; onSelect: (id: SubjectId) => void; onLesson: (id: SubjectId, index: number) => void }) {
  const current = getSubject(selected);
  return <>
    <PageHeading eyebrow="Review materials" title="Study subjects" subtitle="Choose a subject, then work through bite-sized lessons, cards, and practice." />
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">{subjects.map((subject) => {
      const done = saved.completed.filter((key) => key.startsWith(`${subject.id}:`)).length;
      return <button key={subject.id} onClick={() => onSelect(subject.id)} className={`rounded-2xl border bg-(--surface) p-5 text-left transition hover:-translate-y-0.5 hover:border-red-200 hover:shadow-sm ${selected === subject.id ? "border-red-300 ring-1 ring-red-100" : "border-(--line)"}`}><span className="mb-4 grid size-11 place-items-center rounded-xl bg-[#fff0f1] font-display text-lg font-extrabold text-(--red)">{subject.icon}</span><b className="block font-display text-base">{subject.name}</b><p className="mb-4 mt-2 min-h-10 text-xs leading-5 text-(--muted)">{subject.description}</p><div className="flex justify-between text-[10px] text-(--muted)"><span>10 lessons · 30 cards · 50 practice items</span><span>{done * 10}% →</span></div></button>;
    })}</div>
    <Card className="mt-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-(--red)">Subject guide</p><h2 className="mb-0 font-display text-lg font-bold">{current.name}</h2></div><div className="flex gap-1 rounded-xl bg-(--soft) p-1">{subjects.map((item) => <button key={item.id} onClick={() => onSelect(item.id)} className={`rounded-lg px-3 py-2 text-[10px] font-bold ${selected === item.id ? "bg-(--surface) text-(--red) shadow-sm" : "text-(--muted)"}`}>{item.icon}</button>)}</div></div>
      <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">{current.topics.map((topic, index) => {
        const done = saved.completed.includes(`${selected}:${index}`);
        return <button key={topic} onClick={() => onLesson(selected, index)} className="flex items-center gap-3 rounded-xl border border-(--line) p-3 text-left transition hover:border-red-200 hover:bg-[#fffafa]"><span className={`grid size-9 shrink-0 place-items-center rounded-xl text-sm ${done ? "bg-(--red) text-white" : "bg-[#fff0f1] text-(--red)"}`}>{done ? <Check size={16} /> : current.icon}</span><span className="flex-1"><b className="block text-xs">{topic}</b><small className="text-[10px] text-(--muted)">{done ? "Lesson completed" : "Lesson · 5–8 min"}</small></span><ArrowRight size={16} className="text-(--red)" /></button>;
      })}</div>
    </Card>
  </>;
}

function LessonPage({ subjectId, index, saved, onSubject, onIndex, onComplete, onBack }: { subjectId: SubjectId; index: number; saved: Saved; onSubject: (id: SubjectId) => void; onIndex: (index: number) => void; onComplete: () => void; onBack: () => void }) {
  const subject = getSubject(subjectId);
  const lesson = lessons[subjectId][index];
  const done = saved.completed.includes(`${subjectId}:${index}`);
  const [answer, setAnswer] = useState<"right" | "wrong" | null>(null);
  useEffect(() => setAnswer(null), [subjectId, index]);
  return <>
    <PageHeading eyebrow={subject.name} title="Interactive lessons" subtitle="Short explanations, worked examples, and quick checks to help the ideas stick." action={<button onClick={onBack} className="secondary-button"><ArrowLeft size={15} />All subjects</button>} />
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[260px_1fr]">
      <Card className="p-3"><div className="mb-3 flex gap-2 overflow-x-auto lg:block lg:space-y-1">{subjects.map((item) => <button key={item.id} onClick={() => { onSubject(item.id); onIndex(0); }} className={`w-auto shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-left text-xs font-bold lg:w-full ${item.id === subjectId ? "bg-[#fff0f1] text-(--red)" : "text-(--muted) hover:bg-(--soft)"}`}>{item.name}<small className="mt-1 hidden text-[10px] font-normal text-(--muted) lg:block">{saved.completed.filter((key) => key.startsWith(`${item.id}:`)).length}/10 lessons complete</small></button>)}</div><div className="hidden border-t border-(--line) pt-2 lg:block">{lessons[subjectId].map((item, lessonIndex) => <button key={item.title} onClick={() => onIndex(lessonIndex)} className={`w-full rounded-lg px-3 py-2 text-left text-[11px] ${lessonIndex === index ? "bg-[#fff0f1] font-bold text-(--red)" : "hover:bg-(--soft)"}`}>{String(lessonIndex + 1).padStart(2, "0")} &nbsp; {item.title}</button>)}</div></Card>
      <Card>
        <p className="text-[10px] font-bold uppercase tracking-widest text-(--red)">Lesson {String(index + 1).padStart(2, "0")} · {subject.name}</p>
        <h2 className="mb-3 font-display text-2xl font-extrabold">{lesson.title}</h2>
        <p className="text-sm leading-7 text-(--muted)">{lesson.explanation}</p>
        <div className="mt-5 rounded-xl bg-(--soft) p-4"><b className="text-xs">Worked example</b><p className="mb-0 mt-2 text-sm leading-6 text-(--muted)">{lesson.example}</p></div>
        <div className="mt-3 rounded-xl bg-[#fff7f7] p-4"><b className="text-xs">Common mistake</b><p className="mb-0 mt-2 text-sm leading-6 text-(--muted)">{lesson.mistake}</p></div>
        <div className="mt-3 rounded-xl border border-red-100 p-4"><b className="text-xs">Study tip</b><p className="mb-0 mt-2 text-sm leading-6 text-(--muted)">{lesson.tip}</p></div>
        <div className="mt-6 border-t border-(--line) pt-5"><h3 className="font-display text-base font-bold">Quick knowledge check</h3><p className="text-xs text-(--muted)">Which approach best supports this skill?</p><div className="flex flex-wrap gap-2"><button onClick={() => setAnswer("wrong")} className="secondary-button text-xs">Guess without checking the details</button><button onClick={() => setAnswer("right")} className="secondary-button text-xs">Use the relevant rule and check the context</button></div>{answer && <p role="status" className="mt-3 rounded-lg bg-(--soft) p-3 text-xs leading-5">{answer === "right" ? "Correct—use the relevant rule and check it against the context." : "Not quite. Use the relevant rule and check it against the context."}</p>}</div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2"><button disabled={index === 0} onClick={() => onIndex(index - 1)} className="secondary-button"><ArrowLeft size={15} />Previous</button><PrimaryButton onClick={onComplete}>{done ? <><Check size={15} />Completed</> : "Mark lesson complete"}</PrimaryButton><button disabled={index === 9} onClick={() => onIndex(index + 1)} className="secondary-button">Next<ArrowRight size={15} /></button></div>
      </Card>
    </div>
  </>;
}

function FlashcardPage({ subjectId, cards, card, index, flipped, reviewed, onSubject, onFlip, onRate, onShuffle, onMove }: { subjectId: SubjectId; cards: Flashcard[]; card?: Flashcard; index: number; flipped: boolean; reviewed: number; onSubject: (id: SubjectId) => void; onFlip: () => void; onRate: (rating: Rating) => void; onShuffle: () => void; onMove: (amount: number) => void }) {
  return <>
    <PageHeading eyebrow="Active recall" title="Flashcards" subtitle="Tap a card to reveal the answer. Rate your recall to schedule the next review." action={<button onClick={onShuffle} className="secondary-button"><Shuffle size={15} />Shuffle</button>} />
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center gap-3"><label className="text-xs font-semibold text-(--muted)">Deck <select value={subjectId} onChange={(event) => onSubject(event.target.value as SubjectId)} className="ml-2 rounded-lg border border-(--line) bg-(--surface) px-3 py-2 text-(--ink)">{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></label><span className="text-xs text-(--muted)">{cards.length} cards due · {reviewed} reviewed</span></div>
      <div className="mb-2 flex justify-between text-[11px] text-(--muted)"><span>Card {Math.min(index + 1, cards.length)} of {cards.length}</span><span>{getSubject(subjectId).name}</span></div>
      <div className="h-1 overflow-hidden rounded-full bg-(--soft)"><div className="h-full bg-(--red) transition-all" style={{ width: `${((index + 1) / Math.max(1, cards.length)) * 100}%` }} /></div>
      <button onClick={onFlip} className="mt-4 flex min-h-75 w-full flex-col items-center justify-center rounded-3xl border border-(--line) bg-(--surface) p-8 text-center shadow-sm transition hover:border-red-200 md:min-h-90">
        <small className="font-bold uppercase tracking-[.18em] text-(--red)">{flipped ? "Answer · tap to flip back" : "Term · tap to reveal"}</small>
        <span className="mx-auto mt-6 max-w-2xl font-display text-xl font-extrabold leading-relaxed md:text-2xl">{card ? flipped ? card.definition : card.term : "No cards available"}</span>
        {!flipped && <span className="mt-4 text-xs text-(--muted)">Try to recall the idea before flipping the card.</span>}
      </button>
      <div className="mt-4 flex justify-center gap-2"><button onClick={() => onMove(-1)} className="secondary-button"><ArrowLeft size={15} />Previous</button><button onClick={onFlip} className="secondary-button"><RotateCcw size={15} />Flip card</button><button onClick={() => onMove(1)} className="secondary-button">Next<ArrowRight size={15} /></button></div>
      <div className="mt-3 flex flex-wrap justify-center gap-2">{(["difficult", "medium", "easy"] as Rating[]).map((rating) => <button key={rating} onClick={() => onRate(rating)} className={`rounded-xl border border-(--line) bg-(--surface) px-5 py-3 text-xs font-bold capitalize hover:border-red-200 ${rating === "difficult" ? "text-red-700" : rating === "easy" ? "text-(--red)" : "text-(--muted)"}`}>{rating}</button>)}</div>
      <p className="mt-3 text-center text-[10px] text-(--muted)">Difficult cards return in 1 day · Medium in 3 days · Easy in 7 days</p>
    </div>
  </>;
}

function QuizPage(props: {
  quiz: QuizState | null; subjectId: SubjectId | "all"; count: number; difficulty: "Any level" | Difficulty; mode: "practice" | "exam";
  history: Saved["history"]; accuracy: number; onSubject: (value: SubjectId | "all") => void; onCount: (value: number) => void;
  onDifficulty: (value: "Any level" | Difficulty) => void; onMode: (value: "practice" | "exam") => void; onStart: () => void;
  onAnswer: (value: string) => void; onIndex: (index: number) => void; onMark: () => void; onFinish: () => void; onRetake: () => void;
}) {
  const [confirmingSubmit, setConfirmingSubmit] = useState(false);
  const quiz = props.quiz;
  useEffect(() => {
    if (quiz?.finished) setConfirmingSubmit(false);
  }, [quiz?.finished]);
  if (!quiz) return <>
    <PageHeading eyebrow="Practice and retain" title="Practice quiz" subtitle="Focused question sets with explanations to learn from every answer." />
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1.2fr_.8fr]">
      <Card><p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-(--red)">Build your quiz</p><h2 className="font-display text-lg font-bold">Set up a practice round</h2><p className="text-xs text-(--muted)">All questions are original practice items, not official CSE questions.</p>
        <div className="my-5 grid grid-cols-1 gap-3 sm:grid-cols-2">{[
          { label: "Subject", value: props.subjectId, set: (value: string) => props.onSubject(value as SubjectId | "all"), options: [["all", "All subjects"], ...subjects.map((item) => [item.id, item.name])] },
          { label: "Questions", value: String(props.count), set: (value: string) => props.onCount(Number(value)), options: [["10", "10"], ["20", "20"], ["50", "50"]] },
          { label: "Difficulty", value: props.difficulty, set: (value: string) => props.onDifficulty(value as "Any level" | Difficulty), options: [["Any level", "Any level"], ["Easy", "Easy"], ["Intermediate", "Intermediate"], ["Difficult", "Difficult"]] },
          { label: "Mode", value: props.mode, set: (value: string) => props.onMode(value as "practice" | "exam"), options: [["practice", "Practice feedback"], ["exam", "Exam mode"]] },
        ].map((field) => <label key={field.label} className="grid gap-1.5 text-xs font-semibold text-(--muted)">{field.label}<select value={field.value} onChange={(event) => field.set(event.target.value)} className="h-10 rounded-xl border border-(--line) bg-(--surface) px-3 text-(--ink)">{field.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>)}</div>
        <PrimaryButton onClick={props.onStart}>Start quiz<ArrowRight size={15} /></PrimaryButton>
      </Card>
      <Card><div className="flex items-center justify-between"><h2 className="mb-0 font-display text-sm font-bold">Recent results</h2><span className="text-[10px] text-(--muted)">{props.history.length} attempts</span></div>{props.history.length ? <div className="mt-4 space-y-3">{props.history.slice(0, 5).map((entry, index) => <div key={`${entry.date}-${index}`} className="flex items-center justify-between border-b border-(--line) pb-3 last:border-0"><span><b className="block text-xs">{entry.label}</b><small className="text-[10px] text-(--muted)">{new Date(entry.date).toLocaleDateString()}</small></span><b className="text-xs text-(--red)">{entry.score}/{entry.total}</b></div>)}</div> : <p className="py-10 text-center text-xs text-(--muted)">Your completed quizzes will appear here.</p>}</Card>
    </div>
  </>;

  const score = quiz.questions.reduce((total, question, index) => total + (quiz.answers[index] === question.answer ? 1 : 0), 0);
  if (quiz.finished) {
    const groups = subjects.map((subject) => {
      const items = quiz.questions.map((question, index) => ({ question, answer: quiz.answers[index] })).filter((item) => item.question.subject === subject.id);
      return { subject, items, score: items.filter((item) => item.answer === item.question.answer).length };
    }).filter((group) => group.items.length);
    return <>
      <PageHeading eyebrow="Results" title={quiz.mock ? "Mock exam complete" : "Quiz complete"} subtitle="Review your answers, understand the explanations, and choose what to practice next." action={<PrimaryButton onClick={props.onRetake}><RotateCcw size={15} />Retake</PrimaryButton>} />
      <Card><div className="flex items-center gap-5"><div className="result-ring" style={{ "--progress": `${Math.round(score / quiz.questions.length * 100)}%` } as React.CSSProperties}><span>{Math.round(score / quiz.questions.length * 100)}%</span></div><div><h2 className="mb-1 font-display text-xl font-extrabold">{score} out of {quiz.questions.length}</h2><p className="mb-0 text-xs text-(--muted)">{score / quiz.questions.length >= 0.7 ? "Nice work—keep reviewing the items that need another look." : "Use the explanations below to guide your next study session."}</p></div></div>
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">{groups.map(({ subject, items, score: right }) => <div key={subject.id} className="rounded-xl bg-(--soft) p-3"><b className="text-xs">{subject.name}</b><p className="mb-2 mt-2 font-display text-lg font-extrabold">{right}/{items.length}</p><div className="h-1 rounded-full bg-white"><div className="h-full rounded-full bg-(--red)" style={{ width: `${Math.round(right / items.length * 100)}%` }} /></div></div>)}</div>
      </Card>
      <Card className="mt-4"><h2 className="font-display text-sm font-bold">Answer review</h2><div className="mt-3 divide-y divide-(--line)">{quiz.questions.map((question, index) => <div key={question.id} className="py-3"><b className="text-xs">{index + 1}. {question.prompt}</b><p className="mb-1 mt-2 text-xs text-(--muted)">Your answer: {quiz.answers[index] ?? "Not answered"} {quiz.answers[index] === question.answer ? "✓" : "✗"} · Correct: {question.answer}</p><p className="mb-0 text-xs leading-5 text-(--muted)">{question.explanation}</p></div>)}</div></Card>
    </>;
  }

  const question = quiz.questions[quiz.index];
  const selected = quiz.answers[quiz.index];
  const practiceAnswered = quiz.mode === "practice" && selected !== undefined;
  return <>
    <PageHeading eyebrow={quiz.mock ? "Full practice simulation" : "Quiz in progress"} title={quiz.mock ? "Professional level mock examination" : "Practice quiz"} subtitle={quiz.mock ? `${quiz.questions.length} original practice items · mark questions for review.` : `${quiz.label} · ${quiz.mode === "practice" ? "Practice feedback" : "Exam mode"}`} />
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1fr_260px]">
      <Card className="order-last xl:order-first xl:min-h-100">
        <div className="flex items-start justify-between gap-3 text-xs text-(--muted)"><span>Question {quiz.index + 1} of {quiz.questions.length} · {getSubject(question.subject).name}</span><button onClick={props.onMark} className="font-bold text-(--red)">{quiz.marks.includes(quiz.index) ? "★ Marked" : "☆ Mark for review"}</button></div>
        <h2 className="my-7 font-display text-lg font-bold leading-relaxed md:text-xl">{question.prompt}</h2>
        <div className="space-y-2">{question.choices.map((choice, index) => {
          const correct = choice === question.answer;
          const className = practiceAnswered && correct ? "border-emerald-400 bg-emerald-50" : practiceAnswered && choice === selected ? "border-red-300 bg-red-50" : selected === choice ? "border-red-300 bg-[#fff0f1]" : "border-(--line) hover:border-red-200";
          return <button key={`${question.id}-${choice}`} disabled={practiceAnswered} onClick={() => props.onAnswer(choice)} className={`flex min-h-11 w-full items-center gap-3 rounded-xl border p-3 text-left text-sm transition ${className}`}><span className="grid size-7 shrink-0 place-items-center rounded-lg bg-(--soft) text-xs font-bold">{String.fromCharCode(65 + index)}</span>{choice}</button>;
        })}</div>
        {practiceAnswered && <div className="mt-3 rounded-xl bg-(--soft) p-3 text-xs leading-5"><b>{selected === question.answer ? "Correct!" : "Not quite."}</b> {question.explanation}</div>}
        <div className="mt-7 flex justify-between"><button disabled={quiz.index === 0} onClick={() => props.onIndex(quiz.index - 1)} className="secondary-button"><ArrowLeft size={15} />Previous</button>{quiz.index === quiz.questions.length - 1 ? <PrimaryButton onClick={() => setConfirmingSubmit(true)}>Finish quiz</PrimaryButton> : <PrimaryButton onClick={() => props.onIndex(quiz.index + 1)}>Next question<ArrowRight size={15} /></PrimaryButton>}</div>
      </Card>
      <div className="order-first space-y-3 xl:order-last">
        <Card><p className="mb-1 text-xs font-semibold text-(--muted)">{quiz.mock ? "Time remaining" : "Quiz timer"}</p><p className="mb-1 font-display text-3xl font-extrabold text-(--red)">{formatTime(quiz.seconds)}</p><small className="text-[10px] text-(--muted)">{quiz.mock ? `Practice timer · ${quiz.timerMinutes} minutes` : "Timed practice"}</small></Card>
        <Card><div className="flex justify-between"><b className="text-xs">Question map</b><small className="text-[10px] text-(--muted)">{Object.keys(quiz.answers).length} answered</small></div><div className="mt-3 grid max-h-48 grid-cols-5 gap-1.5 overflow-y-auto pr-1 sm:max-h-56 sm:grid-cols-8 xl:max-h-72 xl:grid-cols-5">{quiz.questions.map((_, index) => <button key={index} aria-label={`Go to question ${index + 1}${quiz.answers[index] ? ", answered" : ", unanswered"}${quiz.marks.includes(index) ? ", marked for review" : ""}`} onClick={() => props.onIndex(index)} className={`aspect-square min-h-11 min-w-11 rounded-lg border text-[10px] ${quiz.index === index ? "border-(--red) ring-1 ring-red-200" : "border-(--line)"} ${quiz.answers[index] ? "bg-[#fff0f1] text-(--red)" : "bg-(--surface) text-(--muted)"} ${quiz.marks.includes(index) ? "outline-2 outline-amber-300" : ""}`}>{index + 1}</button>)}</div><button onClick={() => setConfirmingSubmit(true)} className="secondary-button mt-4 w-full justify-center">Submit quiz</button></Card>
      </div>
    </div>
    <AppDialog
      open={confirmingSubmit}
      onClose={() => setConfirmingSubmit(false)}
      title={quiz.mock ? "Submit your mock exam?" : "Submit this quiz?"}
      description="Any unanswered questions will be marked incorrect. Are you sure you want to submit now?"
      icon={<CircleHelp size={20} />}
    >
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" autoFocus onClick={() => setConfirmingSubmit(false)} className="secondary-button justify-center">No, keep reviewing</button>
        <PrimaryButton onClick={() => { setConfirmingSubmit(false); props.onFinish(); }}>Yes, submit</PrimaryButton>
      </div>
    </AppDialog>
  </>;
}

function MockPage({ count, minutes, history, onCount, onMinutes, onStart }: { count: number; minutes: number; history: Saved["history"]; onCount: (value: number) => void; onMinutes: (value: number) => void; onStart: () => void }) {
  return <>
    <PageHeading eyebrow="Exam-day practice" title="Mock examination" subtitle="Timed practice with navigation, answer review, and a subject score breakdown." />
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1.2fr_.8fr]"><Card className="bg-[#fff0f1] p-6 md:p-8"><p className="text-[10px] font-bold uppercase tracking-widest text-(--red)">Professional level · practice</p><h2 className="font-display text-2xl font-extrabold">Build your exam-day stamina.</h2><p className="max-w-xl text-sm leading-6 text-neutral-600">A configurable simulation made from original practice questions. This is not an official examination paper or a prediction of actual test coverage.</p><div className="my-5 grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="grid gap-1 text-xs font-semibold">Question count<select value={count} onChange={(event) => onCount(Number(event.target.value))} className="h-10 rounded-xl border border-red-100 bg-white px-3"><option value={170}>170 · Full simulation</option><option value={100}>100 · Extended practice</option><option value={50}>50 · Short practice</option></select></label><label className="grid gap-1 text-xs font-semibold">Timer in minutes<input type="number" min={10} max={300} value={minutes} onChange={(event) => onMinutes(Math.max(10, Math.min(300, Number(event.target.value))))} className="h-10 rounded-xl border border-red-100 bg-white px-3" /></label></div><PrimaryButton onClick={onStart}>Start simulation<ArrowRight size={15} /></PrimaryButton></Card>
      <Card><h2 className="font-display text-sm font-bold">Simulation details</h2><div className="mt-4 space-y-4 text-xs"><p><b className="mr-3 text-(--red)">{count}</b>Original practice items, balanced across five subjects</p><p><b className="mr-3 text-(--red)">{minutes}m</b>Configurable practice timer (suggested full simulation: 190 minutes)</p><p><b className="mr-3 text-(--red)">Review</b>Score breakdown, weak areas, and explanations</p></div><p className="mt-5 rounded-xl bg-(--soft) p-3 text-[10px] leading-5 text-(--muted)">Check the <a className="font-semibold text-(--red) underline" href="https://csc.gov.ph/examination-advisories" target="_blank" rel="noreferrer">current official CSC advisory</a> for real examination timing and instructions.</p>{history.length > 0 && <div className="mt-4 border-t border-(--line) pt-4"><b className="text-xs">Recent mock results</b>{history.slice(0, 4).map((entry) => <p key={entry.date} className="mb-1 mt-2 text-xs text-(--muted)">{entry.score}/{entry.total} · {Math.round(entry.score / entry.total * 100)}% · {new Date(entry.date).toLocaleDateString()}</p>)}</div>}</Card>
    </div>
  </>;
}

function PlannerPage({ saved, view, monthOffset, onView, onOffset, onComplete, onCustom }: { saved: Saved; view: "daily" | "weekly" | "monthly"; monthOffset: number; onView: (view: "daily" | "weekly" | "monthly") => void; onOffset: (offset: number) => void; onComplete: (id: string, minutes: number) => void; onCustom: () => void }) {
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + monthOffset);
  const firstDay = new Date(base.getFullYear(), base.getMonth(), 1).getDay();
  const daysInMonth = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  const todayDate = new Date();
  const weekStart = new Date(); weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  const days = view === "weekly" ? Array.from({ length: 7 }, (_, index) => { const date = new Date(weekStart); date.setDate(date.getDate() + index); return date; }) : [todayDate];
  const todayPlan = dailyPlan(todayDate, saved);
  const doneMinutes = todayPlan.filter((item) => item.done).reduce((total, item) => total + item.minutes, 0);
  return <>
    <PageHeading eyebrow="A steady routine" title="Study planner" subtitle="Your one-hour daily goal, organized into focused, flexible study sessions." action={<PrimaryButton onClick={onCustom}>+ Customize today</PrimaryButton>} />
    <div className="mb-4 flex w-fit gap-1 rounded-xl bg-(--soft) p-1">{(["daily", "weekly", "monthly"] as const).map((item) => <button key={item} onClick={() => onView(item)} className={`rounded-lg px-3 py-2 text-xs font-bold capitalize ${view === item ? "bg-(--surface) text-(--red) shadow-sm" : "text-(--muted)"}`}>{item}</button>)}</div>
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1fr_300px]">
      <Card>
        {view === "monthly" ? <>
          <div className="mb-4 flex items-center justify-between"><button onClick={() => onOffset(monthOffset - 1)} className="icon-btn"><ChevronLeft size={17} /></button><h2 className="mb-0 font-display text-base font-bold">{base.toLocaleDateString("en", { month: "long", year: "numeric" })}</h2><button onClick={() => onOffset(monthOffset + 1)} className="icon-btn"><ChevronRight size={17} /></button></div>
          <div className="grid grid-cols-7 gap-1">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <div key={day} className="p-2 text-center text-[10px] font-bold text-(--muted)">{day}</div>)}{Array.from({ length: 42 }, (_, index) => {
            const dateNumber = index - firstDay + 1;
            const inMonth = dateNumber > 0 && dateNumber <= daysInMonth;
            const dayDate = new Date(base.getFullYear(), base.getMonth(), dateNumber);
            const plannedSession = inMonth ? dailyPlan(dayDate, saved)[0] : undefined;
            return <div key={index} className={`min-h-16 rounded-lg border border-(--line) p-1.5 text-xs sm:min-h-20 ${!inMonth ? "opacity-30" : ""} ${localDate(dayDate) === today() ? "border-(--red)" : ""}`}><span className="font-semibold">{dayDate.getDate()}</span>{plannedSession && <><span title={plannedSession.title} className="mx-auto mt-2 block size-1.5 rounded-full bg-(--red) sm:hidden" /><span className="mt-2 hidden truncate rounded bg-[#fff0f1] px-1 py-1 text-[8px] text-(--red) sm:block">{plannedSession.title}</span></>}</div>;
          })}</div>
        </> : <div className="space-y-4">{days.map((date) => <div key={localDate(date)} className="rounded-xl border border-(--line) p-4"><div className="mb-3 flex justify-between"><h3 className="mb-0 font-display text-sm font-bold">{date.toLocaleDateString("en", { weekday: "long", month: "short", day: "numeric" })}</h3><small className="text-(--muted)">{localDate(date) === today() ? "Today" : "Study plan"}</small></div><div className="space-y-2">{dailyPlan(date, saved).map((event) => <div key={event.id} className="flex items-center gap-3 rounded-lg bg-(--soft) p-3"><span className="text-[10px] text-(--muted)">{event.time}</span><span className="flex-1 text-xs font-semibold">{event.title}<small className="ml-2 font-normal text-(--muted)">{event.minutes} min</small></span>{localDate(date) === today() && <button onClick={() => onComplete(event.id, event.minutes)} disabled={event.done} className="grid size-7 place-items-center rounded-lg border border-(--line) bg-(--surface) text-(--red) disabled:opacity-50">{event.done ? <Check size={14} /> : "○"}</button>}</div>)}</div></div>)}</div>}
        {view === "monthly" && <p className="mb-0 mt-4 text-[10px] text-(--muted)">Suggested daily routine: 20 min lesson · 20 min flashcards · 15 min quiz · 5 min mistake review.</p>}
      </Card>
      <Card><div className="flex items-start justify-between"><div><h2 className="mb-1 font-display text-sm font-bold">Today's sessions</h2><p className="mb-0 text-[10px] text-(--muted)">{new Date().toLocaleDateString("en", { month: "short", day: "numeric" })} · 60 minute goal</p></div><span className="rounded-full bg-[#fff0f1] px-2.5 py-1 text-[10px] font-bold text-(--red)">{Math.min(100, Math.round(doneMinutes / 60 * 100))}%</span></div><div className="mt-4 space-y-2">{todayPlan.map((event) => <div key={event.id} className="flex items-center gap-2 border-b border-(--line) py-2 last:border-0"><span className="min-w-10 text-[10px] text-(--muted)">{event.time}</span><span className="flex-1 text-[10px] font-semibold">{event.title}<small className="block font-normal text-(--muted)">{event.minutes} minutes</small></span><button disabled={event.done} onClick={() => onComplete(event.id, event.minutes)} className="grid size-7 place-items-center rounded-lg border border-(--line) text-(--red) disabled:opacity-40">{event.done ? <Check size={14} /> : "○"}</button></div>)}</div></Card>
    </div>
  </>;
}

function ProgressPage({ saved, accuracy, totalCards, progress, onStudy }: { saved: Saved; accuracy: number; totalCards: number; progress: number; onStudy: (id: SubjectId) => void }) {
  const summary = subjects.map((subject) => {
    const count = saved.completed.filter((key) => key.startsWith(`${subject.id}:`)).length;
    const attempts = saved.history.filter((entry) => entry.label === subject.name);
    const score = attempts.length ? Math.round(attempts.reduce((sum, item) => sum + item.score / item.total, 0) / attempts.length * 100) : 0;
    return { subject, count, score };
  });
  const sorted = [...summary].sort((a, b) => a.count - b.count);
  return <>
    <PageHeading eyebrow="Your learning journey" title="My progress" subtitle="See what you have practiced, celebrate progress, and choose a useful next step." />
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric icon={<Clock3 size={18} />} label="Total study time" value={minutesText(saved.totalMinutes)} note="Across all sessions" /><Metric icon={<BookOpen size={18} />} label="Overall lessons" value={`${progress}%`} note={`${saved.completed.length} of 50 complete`} /><Metric icon={<Layers3 size={18} />} label="Cards reviewed" value={totalCards} note="Spaced review tracked locally" /><Metric icon={<Target size={18} />} label="Quiz accuracy" value={`${accuracy}%`} note={`${saved.history.length} attempts`}/></div>
    <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1.2fr_.8fr]"><Card><div className="flex justify-between"><h2 className="mb-0 font-display text-sm font-bold">Subject mastery</h2><span className="text-[10px] text-(--muted)">Lessons · quiz accuracy</span></div><div className="mt-5 space-y-5">{summary.map(({ subject, count, score }) => <div key={subject.id}><div className="mb-2 flex justify-between text-xs"><b>{subject.name}</b><span className="text-(--muted)">{count * 10}% mastery · {score}% quiz accuracy</span></div><div className="h-1.5 rounded-full bg-(--soft)"><div className="h-full rounded-full bg-(--red)" style={{ width: `${count * 10}%` }} /></div></div>)}</div></Card>
      <Card><h2 className="font-display text-sm font-bold">What to study next</h2><div className="my-4 flex items-center gap-3 rounded-xl bg-[#fff0f1] p-3"><span className="grid size-10 place-items-center rounded-xl bg-white font-bold text-(--red)">{sorted[0].subject.icon}</span><span><b className="block text-xs">{sorted[0].subject.name}</b><small className="text-[10px] text-(--muted)">{sorted[0].count * 10}% lesson completion</small></span></div><p className="text-xs leading-5 text-(--muted)">Your most completed area is {sorted[sorted.length - 1].subject.name} ({sorted[sorted.length - 1].count * 10}%). Strengthen your next subject and revisit flashcards marked difficult.</p><PrimaryButton onClick={() => onStudy(sorted[0].subject.id)}>Study {sorted[0].subject.name}<ArrowRight size={14} /></PrimaryButton></Card></div>
    <Card className="mt-4"><h2 className="font-display text-sm font-bold">Quiz history</h2>{saved.history.length ? <div className="mt-3 divide-y divide-(--line)">{saved.history.slice(0, 12).map((entry, index) => <div key={`${entry.date}-${index}`} className="flex items-center justify-between py-3"><span><b className="block text-xs">{entry.label}{entry.mock ? " · Mock" : ""}</b><small className="text-[10px] text-(--muted)">{new Date(entry.date).toLocaleString()}</small></span><span className="text-right"><b className="block text-xs">{entry.score}/{entry.total}</b><small className="text-[10px] text-(--muted)">{Math.round(entry.score / entry.total * 100)}%</small></span></div>)}</div> : <p className="py-8 text-center text-xs text-(--muted)">Complete a quiz or mock exam to see results here.</p>}</Card>
    <p className="mt-4 text-[10px] leading-5 text-(--muted)">Progress is saved to this browser under your account. Clearing site data may erase it; accounts do not sync between devices.</p>
  </>;
}
