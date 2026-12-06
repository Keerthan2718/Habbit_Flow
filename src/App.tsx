import React, { useState } from "react";
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  BarChart3,
  Settings as SettingsIcon,
  Leaf,
  Plus,
  Search,
  Pencil,
  Trash2,
  Check,
  Target,
  Flame,
  Award,
  CheckCircle,
  CheckCircle2,
  Circle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Bell,
  User as UserIcon,
  Menu,
  X,
} from "lucide-react";

interface Category {
  _id: string;
  name: string;
  description: string;
}

interface Habit {
  _id: string;
  name: string;
  description: string;
  categoryId: string;
  frequency: "Daily" | "Weekly";
  createdAt: string;
}

interface Completion {
  _id: string;
  habitId: string;
  date: string;
  completed: boolean;
}

interface Goal {
  _id: string;
  habitId: string;
  targetCount: number;
  startDate: string;
  endDate: string;
  status: "In Progress" | "Completed" | "Paused";
}

interface Reminder {
  _id: string;
  habitId: string;
  reminderTime: string;
  reminderDays: string[];
  enabled: boolean;
}

type PageKey = "dashboard" | "habits" | "history" | "analytics" | "settings";

const DEFAULT_CATEGORIES: Category[] = [
  { _id: "cat_health", name: "Health", description: "Sleep, hydration, nutrition, and daily wellness" },
  { _id: "cat_fitness", name: "Fitness", description: "Workouts, running, stretching, and physical activity" },
  { _id: "cat_learning", name: "Learning", description: "Reading, studying, coding practice, and courses" },
  { _id: "cat_productivity", name: "Productivity", description: "Deep work, planning, time management, and focus" },
  { _id: "cat_personal", name: "Personal", description: "Mindfulness, journaling, hobbies, and self-care" },
];

const ALL_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getTodayString(): string {
  return new Date().toISOString().split("T")[0];
}

function getPastDates(daysCount: number): string[] {
  const dates: string[] = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}

function shiftDate(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function calculateStreaks(completions: Completion[]) {
  const uniqueDates = Array.from(
    new Set(completions.filter((c) => c.completed).map((c) => c.date))
  ).sort();

  if (uniqueDates.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  let bestStreak = 1;
  let running = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const prev = new Date(uniqueDates[i - 1] + "T00:00:00");
    const curr = new Date(uniqueDates[i] + "T00:00:00");
    const diff = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 1) {
      running += 1;
      if (running > bestStreak) bestStreak = running;
    } else {
      running = 1;
    }
  }

  const completedSet = new Set(uniqueDates);
  let currentStreak = 0;
  const checkDate = new Date();
  const todayStr = checkDate.toISOString().split("T")[0];
  if (!completedSet.has(todayStr)) {
    checkDate.setDate(checkDate.getDate() - 1);
  }
  while (true) {
    const dateStr = checkDate.toISOString().split("T")[0];
    if (completedSet.has(dateStr)) {
      currentStreak += 1;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return { currentStreak, bestStreak };
}

export default function App() {
  const [activePage, setActivePage] = useState<PageKey>("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [userName, setUserName] = useState("Student");
  const [userEmail] = useState("student@example.com");

  const [categories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);

  // My Habits modal & filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [habitNameInput, setHabitNameInput] = useState("");
  const [habitDescInput, setHabitDescInput] = useState("");
  const [habitCatInput, setHabitCatInput] = useState(DEFAULT_CATEGORIES[0]._id);
  const [habitFreqInput, setHabitFreqInput] = useState<"Daily" | "Weekly">("Daily");
  const [habitFormError, setHabitFormError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Goal modal state
  const [goalHabit, setGoalHabit] = useState<Habit | null>(null);
  const [goalTarget, setGoalTarget] = useState(20);
  const [goalStart, setGoalStart] = useState(getTodayString());
  const [goalEnd, setGoalEnd] = useState(shiftDate(getTodayString(), 30));
  const [goalStatus, setGoalStatus] = useState<"In Progress" | "Completed" | "Paused">("In Progress");

  // History state
  const [selectedDate, setSelectedDate] = useState(getTodayString());

  // Settings state
  const [nameInput, setNameInput] = useState(userName);
  const [profileSavedMsg, setProfileSavedMsg] = useState("");
  const [remHabitId, setRemHabitId] = useState("");
  const [remTime, setRemTime] = useState("08:00");
  const [remDays, setRemDays] = useState<string[]>([...ALL_DAYS]);
  const [remSavedMsg, setRemSavedMsg] = useState("");

  const today = getTodayString();

  function getCategoryName(categoryId: string): string {
    return categories.find((c) => c._id === categoryId)?.name || "General";
  }

  function getCategoryAccent(name: string): string {
    const map: Record<string, string> = {
      Health: "bg-emerald-50 text-emerald-800 border-emerald-200",
      Fitness: "bg-sky-50 text-sky-800 border-sky-200",
      Learning: "bg-violet-50 text-violet-800 border-violet-200",
      Productivity: "bg-amber-50 text-amber-800 border-amber-200",
      Personal: "bg-rose-50 text-rose-800 border-rose-200",
    };
    return map[name] || "bg-slate-50 text-slate-700 border-slate-200";
  }

  function toggleCompletion(habitId: string, date: string, completed: boolean) {
    setCompletions((prev) => {
      const idx = prev.findIndex((c) => c.habitId === habitId && c.date === date);
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], completed };
        return next;
      }
      return [
        { _id: `comp_${Date.now()}_${Math.random()}`, habitId, date, completed },
        ...prev,
      ];
    });
  }

  function openAddHabit() {
    setEditingHabit(null);
    setHabitNameInput("");
    setHabitDescInput("");
    setHabitCatInput(categories[0]._id);
    setHabitFreqInput("Daily");
    setHabitFormError("");
    setIsHabitModalOpen(true);
  }

  function openEditHabit(habit: Habit) {
    setEditingHabit(habit);
    setHabitNameInput(habit.name);
    setHabitDescInput(habit.description);
    setHabitCatInput(habit.categoryId);
    setHabitFreqInput(habit.frequency);
    setHabitFormError("");
    setIsHabitModalOpen(true);
  }

  function handleSaveHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!habitNameInput.trim()) {
      setHabitFormError("Please enter a habit name.");
      return;
    }

    if (editingHabit) {
      setHabits((prev) =>
        prev.map((h) =>
          h._id === editingHabit._id
            ? {
                ...h,
                name: habitNameInput.trim(),
                description: habitDescInput.trim(),
                categoryId: habitCatInput,
                frequency: habitFreqInput,
              }
            : h
        )
      );
    } else {
      const newHabit: Habit = {
        _id: `habit_${Date.now()}`,
        name: habitNameInput.trim(),
        description: habitDescInput.trim(),
        categoryId: habitCatInput,
        frequency: habitFreqInput,
        createdAt: new Date().toISOString(),
      };
      setHabits((prev) => [newHabit, ...prev]);
      if (!remHabitId) {
        setRemHabitId(newHabit._id);
      }
    }

    setIsHabitModalOpen(false);
    setEditingHabit(null);
  }

  function handleDeleteHabit(habitId: string) {
    setHabits((prev) => prev.filter((h) => h._id !== habitId));
    setCompletions((prev) => prev.filter((c) => c.habitId !== habitId));
    setGoals((prev) => prev.filter((g) => g.habitId !== habitId));
    setReminders((prev) => prev.filter((r) => r.habitId !== habitId));
    setConfirmDeleteId(null);
  }

  function openGoalModal(habit: Habit) {
    const existing = goals.find((g) => g.habitId === habit._id);
    setGoalHabit(habit);
    if (existing) {
      setGoalTarget(existing.targetCount);
      setGoalStart(existing.startDate);
      setGoalEnd(existing.endDate);
      setGoalStatus(existing.status);
    } else {
      setGoalTarget(20);
      setGoalStart(today);
      setGoalEnd(shiftDate(today, 30));
      setGoalStatus("In Progress");
    }
  }

  function handleSaveGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!goalHabit || goalTarget < 1) return;

    const existing = goals.find((g) => g.habitId === goalHabit._id);
    if (existing) {
      setGoals((prev) =>
        prev.map((g) =>
          g._id === existing._id
            ? { ...g, targetCount: goalTarget, startDate: goalStart, endDate: goalEnd, status: goalStatus }
            : g
        )
      );
    } else {
      setGoals((prev) => [
        {
          _id: `goal_${Date.now()}`,
          habitId: goalHabit._id,
          targetCount: goalTarget,
          startDate: goalStart,
          endDate: goalEnd,
          status: goalStatus,
        },
        ...prev,
      ]);
    }
    setGoalHabit(null);
  }

  // Computed metrics
  const completedTodayIds = new Set(
    completions.filter((c) => c.date === today && c.completed).map((c) => c.habitId)
  );
  const totalHabits = habits.length;
  const completedTodayCount = habits.filter((h) => completedTodayIds.has(h._id)).length;
  const pendingCount = totalHabits - completedTodayCount;
  const todayPercentage =
    totalHabits > 0 ? Math.round((completedTodayCount / totalHabits) * 100) : 0;

  const { currentStreak, bestStreak } = calculateStreaks(completions);
  const completedRecords = completions.filter((c) => c.completed);

  const last7Dates = getPastDates(7);
  const last7Set = new Set(last7Dates);
  const weeklyDays = last7Dates.map((dateStr) => {
    const d = new Date(dateStr + "T00:00:00");
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    const doneOnDay = completedRecords.filter((c) => c.date === dateStr).length;
    const percentage =
      totalHabits > 0 ? Math.min(100, Math.round((doneOnDay / totalHabits) * 100)) : 0;
    return { date: dateStr, label, completedCount: doneOnDay, totalHabits, percentage };
  });

  const weeklyDoneCount = completedRecords.filter((c) => last7Set.has(c.date)).length;
  const weeklyPercentage =
    totalHabits > 0 ? Math.min(100, Math.round((weeklyDoneCount / (totalHabits * 7)) * 100)) : 0;

  const last30Set = new Set(getPastDates(30));
  const monthlyDoneCount = completedRecords.filter((c) => last30Set.has(c.date)).length;
  const monthlyPercentage =
    totalHabits > 0 ? Math.min(100, Math.round((monthlyDoneCount / (totalHabits * 30)) * 100)) : 0;

  const filteredHabits = habits.filter((h) => {
    const matchesSearch =
      h.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      h.description.toLowerCase().includes(searchTerm.toLowerCase());
    const catName = getCategoryName(h.categoryId);
    const matchesCat = selectedCategory === "All" || catName === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const completedOnSelectedDate = new Set(
    completions
      .filter((c) => c.date === selectedDate && c.completed)
      .map((c) => c.habitId)
  );
  const historyCompleted = habits.filter((h) => completedOnSelectedDate.has(h._id));
  const historyIncomplete = habits.filter((h) => !completedOnSelectedDate.has(h._id));
  const historyPct =
    totalHabits > 0 ? Math.round((historyCompleted.length / totalHabits) * 100) : 0;

  const navItems: { key: PageKey; label: string; icon: React.ElementType }[] = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "habits", label: "My Habits", icon: CheckSquare },
    { key: "history", label: "History", icon: CalendarDays },
    { key: "analytics", label: "Analytics", icon: BarChart3 },
  ];

  function renderWeeklyChart() {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Weekly Progress</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Completion rate over the last 7 days
            </p>
          </div>
          <span className="text-xs text-slate-500 tabular-nums">0% – 100%</span>
        </div>

        <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
          {weeklyDays.map((day) => {
            const barHeight = Math.max(day.percentage, day.completedCount > 0 ? 12 : 4);
            return (
              <div
                key={day.date}
                className="flex flex-col items-center h-full justify-end gap-2"
              >
                <span className="text-xs font-medium text-slate-600 tabular-nums">
                  {day.percentage}%
                </span>
                <div className="w-full max-w-[40px] h-28 rounded-xl bg-slate-100 flex items-end overflow-hidden p-1">
                  <div
                    style={{ height: `${barHeight}%` }}
                    className={`w-full rounded-lg transition-all duration-300 ${
                      day.percentage >= 80
                        ? "bg-emerald-400"
                        : day.percentage >= 40
                        ? "bg-sky-400"
                        : day.completedCount > 0
                        ? "bg-amber-300"
                        : "bg-slate-200"
                    }`}
                  />
                </div>
                <span className="text-xs font-medium text-slate-600">{day.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-40 h-screen w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-5">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
                <Leaf className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
                HabitFlow
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsSidebarOpen(false)}
              aria-label="Close navigation"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1.5" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActivePage(item.key);
                    setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-teal-50 text-teal-900"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-slate-200 space-y-3">
          <button
            type="button"
            onClick={() => {
              setActivePage("settings");
              setIsSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              activePage === "settings"
                ? "bg-teal-50 text-teal-900"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <SettingsIcon className="w-4 h-4 shrink-0" />
            <span>Settings</span>
          </button>

          <div className="pt-3 border-t border-slate-100">
            <p className="text-sm font-semibold text-slate-900 truncate">{userName}</p>
            <p className="text-xs text-slate-500 truncate">{userEmail}</p>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 lg:pl-64 min-w-0">
        <header className="lg:hidden sticky top-0 z-20 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open navigation"
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-base font-bold text-slate-900">HabitFlow</span>
          <div className="w-9" />
        </header>

        <main className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
          {/* DASHBOARD */}
          {activePage === "dashboard" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                  <p className="text-sm text-slate-500 mt-1">
                    Daily overview for{" "}
                    {new Date().toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActivePage("habits");
                    openAddHabit();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-700 text-sm font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap self-start"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Habit</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="rounded-2xl bg-white border border-slate-200 p-5">
                  <p className="text-xs font-medium text-slate-500">Total Habits</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
                    {totalHabits}
                  </p>
                </div>

                <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-5">
                  <p className="text-xs font-medium text-emerald-800">Completed Today</p>
                  <p className="text-2xl font-bold text-emerald-950 mt-2 tabular-nums">
                    {completedTodayCount}
                  </p>
                </div>

                <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-5">
                  <p className="text-xs font-medium text-amber-800">Pending Habits</p>
                  <p className="text-2xl font-bold text-amber-950 mt-2 tabular-nums">
                    {pendingCount}
                  </p>
                </div>

                <div className="rounded-2xl bg-sky-50/70 border border-sky-200 p-5">
                  <p className="text-xs font-medium text-sky-800">Today&apos;s Progress</p>
                  <p className="text-2xl font-bold text-sky-950 mt-2 tabular-nums">
                    {todayPercentage}%
                  </p>
                </div>

                <div className="rounded-2xl bg-violet-50/70 border border-violet-200 p-5">
                  <p className="text-xs font-medium text-violet-800">Current Streak</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Flame className="w-5 h-5 text-violet-700" />
                    <p className="text-2xl font-bold text-violet-950 tabular-nums">
                      {currentStreak} {currentStreak === 1 ? "day" : "days"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        Today&apos;s Habits
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Click any habit to mark it completed for today
                      </p>
                    </div>
                    <span className="text-xs font-medium text-slate-600 tabular-nums">
                      {completedTodayCount} / {totalHabits} done
                    </span>
                  </div>

                  {habits.length === 0 ? (
                    <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl">
                      <p className="text-sm font-medium text-slate-700">
                        No habits created yet
                      </p>
                      <p className="text-xs text-slate-500 mt-1 mb-4">
                        Add your first daily or weekly habit to start tracking.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setActivePage("habits");
                          openAddHabit();
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 text-xs font-medium text-white hover:bg-teal-800"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add First Habit</span>
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {habits.map((habit) => {
                        const isDone = completedTodayIds.has(habit._id);
                        return (
                          <div
                            key={habit._id}
                            className="py-3.5 flex items-center justify-between gap-4"
                          >
                            <button
                              type="button"
                              onClick={() => toggleCompletion(habit._id, today, !isDone)}
                              className="flex items-center gap-3.5 text-left flex-1 min-w-0 group"
                            >
                              <span
                                className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                                  isDone
                                    ? "bg-teal-700 border-teal-700 text-white"
                                    : "bg-white border-slate-300 group-hover:border-teal-600"
                                }`}
                              >
                                {isDone && <Check className="w-4 h-4" />}
                              </span>
                              <div className="min-w-0">
                                <p
                                  className={`text-sm font-medium truncate ${
                                    isDone ? "line-through text-slate-400" : "text-slate-900"
                                  }`}
                                >
                                  {habit.name}
                                </p>
                                <p className="text-xs text-slate-500 truncate">
                                  {getCategoryName(habit.categoryId)} · {habit.frequency}
                                </p>
                              </div>
                            </button>

                            <span
                              className={`text-xs font-medium whitespace-nowrap ${
                                isDone ? "text-emerald-700" : "text-slate-500"
                              }`}
                            >
                              {isDone ? "Completed" : "Pending"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5">{renderWeeklyChart()}</div>
              </div>
            </div>
          )}

          {/* MY HABITS */}
          {activePage === "habits" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">My Habits</h1>
                  <p className="text-sm text-slate-500 mt-1">
                    Create, organize, and track your daily and weekly habits
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openAddHabit}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-700 text-sm font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap self-start"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Habit</span>
                </button>
              </div>

              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="relative w-full lg:max-w-xs">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search habits..."
                    className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("All")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                      selectedCategory === "All"
                        ? "bg-slate-900 text-white"
                        : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    All
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat._id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.name)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                        selectedCategory === cat.name
                          ? "bg-slate-900 text-white"
                          : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {filteredHabits.length === 0 ? (
                <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center">
                  <p className="text-base font-medium text-slate-800">
                    {habits.length === 0 ? "No habits added yet" : "No matching habits found"}
                  </p>
                  <p className="text-sm text-slate-500 mt-1 mb-5">
                    {habits.length === 0
                      ? "Click Add Habit to create your first habit."
                      : "Try adjusting your search or category filter."}
                  </p>
                  {habits.length === 0 && (
                    <button
                      type="button"
                      onClick={openAddHabit}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-700 text-sm font-medium text-white hover:bg-teal-800"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Habit</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredHabits.map((habit) => {
                    const isCompletedToday = completedTodayIds.has(habit._id);
                    const catName = getCategoryName(habit.categoryId);
                    const createdDate = new Date(habit.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });
                    const activeGoal = goals.find((g) => g.habitId === habit._id);
                    const goalCompletions = activeGoal
                      ? completions.filter(
                          (c) =>
                            c.habitId === habit._id &&
                            c.completed &&
                            c.date >= activeGoal.startDate &&
                            c.date <= activeGoal.endDate
                        ).length
                      : 0;

                    return (
                      <div
                        key={habit._id}
                        className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="text-base font-semibold text-slate-900">
                                {habit.name}
                              </h3>
                              <p className="text-xs text-slate-500 mt-1">
                                {catName} · {habit.frequency} · Created {createdDate}
                              </p>
                            </div>
                            <span
                              className={`text-xs font-medium px-2.5 py-1 rounded-lg border shrink-0 ${getCategoryAccent(
                                catName
                              )}`}
                            >
                              {catName}
                            </span>
                          </div>

                          {habit.description && (
                            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                              {habit.description}
                            </p>
                          )}

                          {activeGoal && (
                            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                              <span>
                                Goal: {goalCompletions} / {activeGoal.targetCount} completions ({activeGoal.status})
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setGoals((prev) =>
                                    prev.filter((g) => g._id !== activeGoal._id)
                                  )
                                }
                                className="text-rose-600 hover:underline"
                              >
                                Remove goal
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() =>
                              toggleCompletion(habit._id, today, !isCompletedToday)
                            }
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                              isCompletedToday
                                ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>
                              {isCompletedToday ? "Completed Today" : "Mark Completed"}
                            </span>
                          </button>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openGoalModal(habit)}
                              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
                            >
                              <Target className="w-3.5 h-3.5" />
                              <span>Goal</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditHabit(habit)}
                              aria-label="Edit habit"
                              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>

                            {confirmDeleteId === habit._id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteHabit(habit._id)}
                                  className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-xs font-medium text-white hover:bg-rose-700"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-100"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(habit._id)}
                                aria-label="Delete habit"
                                className="p-2 rounded-xl text-slate-500 hover:text-rose-700 hover:bg-rose-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* HISTORY */}
          {activePage === "history" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">History</h1>
                  <p className="text-sm text-slate-500 mt-1">
                    Review completed and incomplete habits for any date
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDate(shiftDate(selectedDate, -1))}
                    aria-label="Previous day"
                    className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setSelectedDate(shiftDate(selectedDate, 1))}
                    aria-label="Next day"
                    className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {historyCompleted.length} of {totalHabits} habits completed
                    </p>
                  </div>
                  <span className="text-2xl font-bold text-teal-800 tabular-nums">
                    {historyPct}%
                  </span>
                </div>

                <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${historyPct}%` }}
                    className="h-full rounded-full bg-teal-600 transition-all duration-300"
                  />
                </div>
              </div>

              {habits.length === 0 ? (
                <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    No habits available for this date
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Add habits on the My Habits page to start building your history.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="rounded-2xl bg-white border border-slate-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-base font-semibold text-slate-900">
                        Completed Habits
                      </h2>
                      <span className="text-xs font-medium text-emerald-700 tabular-nums">
                        {historyCompleted.length}
                      </span>
                    </div>

                    {historyCompleted.length === 0 ? (
                      <p className="text-sm text-slate-500 py-6 text-center">
                        No habits marked completed on this date.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {historyCompleted.map((habit) => (
                          <div
                            key={habit._id}
                            className="py-3 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-900 truncate">
                                  {habit.name}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {getCategoryName(habit.categoryId)} · {habit.frequency}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleCompletion(habit._id, selectedDate, false)}
                              className="text-xs text-slate-500 hover:text-slate-900 whitespace-nowrap"
                            >
                              Mark Incomplete
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-base font-semibold text-slate-900">
                        Incomplete Habits
                      </h2>
                      <span className="text-xs font-medium text-slate-500 tabular-nums">
                        {historyIncomplete.length}
                      </span>
                    </div>

                    {historyIncomplete.length === 0 ? (
                      <p className="text-sm text-emerald-700 py-6 text-center">
                        All habits completed for this date.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {historyIncomplete.map((habit) => (
                          <div
                            key={habit._id}
                            className="py-3 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-900 truncate">
                                  {habit.name}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {getCategoryName(habit.categoryId)} · {habit.frequency}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleCompletion(habit._id, selectedDate, true)}
                              className="text-xs font-medium text-teal-700 hover:text-teal-900 whitespace-nowrap"
                            >
                              Mark Completed
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ANALYTICS */}
          {activePage === "analytics" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
                <p className="text-sm text-slate-500 mt-1">
                  Measure your consistency, streaks, and completion trends
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="rounded-2xl bg-white border border-slate-200 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-500">Total Completed</p>
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
                    {completedRecords.length}
                  </p>
                </div>

                <div className="rounded-2xl bg-sky-50/70 border border-sky-200 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-sky-800">Weekly Completion</p>
                    <Calendar className="w-4 h-4 text-sky-700" />
                  </div>
                  <p className="text-2xl font-bold text-sky-950 mt-2 tabular-nums">
                    {weeklyPercentage}%
                  </p>
                </div>

                <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-emerald-800">Monthly Completion</p>
                    <Calendar className="w-4 h-4 text-emerald-700" />
                  </div>
                  <p className="text-2xl font-bold text-emerald-950 mt-2 tabular-nums">
                    {monthlyPercentage}%
                  </p>
                </div>

                <div className="rounded-2xl bg-violet-50/70 border border-violet-200 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-violet-800">Current Streak</p>
                    <Flame className="w-4 h-4 text-violet-700" />
                  </div>
                  <p className="text-2xl font-bold text-violet-950 mt-2 tabular-nums">
                    {currentStreak} {currentStreak === 1 ? "day" : "days"}
                  </p>
                </div>

                <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-amber-800">Best Streak</p>
                    <Award className="w-4 h-4 text-amber-700" />
                  </div>
                  <p className="text-2xl font-bold text-amber-950 mt-2 tabular-nums">
                    {bestStreak} {bestStreak === 1 ? "day" : "days"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7">{renderWeeklyChart()}</div>

                <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6">
                  <h2 className="text-base font-semibold text-slate-900 mb-1">
                    Completions by Category
                  </h2>
                  <p className="text-xs text-slate-500 mb-5">
                    Total check-ins recorded per category
                  </p>

                  <div className="space-y-4">
                    {categories.map((cat) => {
                      const catHabitIds = new Set(
                        habits.filter((h) => h.categoryId === cat._id).map((h) => h._id)
                      );
                      const count = completedRecords.filter((c) =>
                        catHabitIds.has(c.habitId)
                      ).length;
                      const pct =
                        completedRecords.length > 0
                          ? Math.round((count / completedRecords.length) * 100)
                          : 0;

                      return (
                        <div key={cat._id}>
                          <div className="flex items-center justify-between text-sm mb-1.5">
                            <span className="font-medium text-slate-800">{cat.name}</span>
                            <span className="text-xs text-slate-500 tabular-nums">
                              {count} check-ins · {catHabitIds.size} habits
                            </span>
                          </div>
                          <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              style={{ width: `${pct}%` }}
                              className="h-full rounded-full bg-teal-600"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {activePage === "settings" && (
            <div className="space-y-6 max-w-3xl">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
                <p className="text-sm text-slate-500 mt-1">
                  Manage your account profile and habit reminder preferences
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-6">
                <div className="flex items-center gap-2.5 mb-5">
                  <UserIcon className="w-5 h-5 text-teal-700" />
                  <h2 className="text-base font-semibold text-slate-900">
                    Account Profile
                  </h2>
                </div>

                {profileSavedMsg && (
                  <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-sm text-emerald-800">
                    {profileSavedMsg}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!nameInput.trim()) return;
                    setUserName(nameInput.trim());
                    setProfileSavedMsg("Profile name updated.");
                  }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={userEmail}
                        disabled
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-teal-700 text-sm font-medium text-white hover:bg-teal-800 transition-colors"
                  >
                    Update Name
                  </button>
                </form>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-6">
                <div className="flex items-center gap-2.5">
                  <Bell className="w-5 h-5 text-teal-700" />
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Reminder Settings
                    </h2>
                    <p className="text-xs text-slate-500">
                      Configure preferred reminder times and days
                    </p>
                  </div>
                </div>

                {remSavedMsg && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-sm text-emerald-800">
                    {remSavedMsg}
                  </div>
                )}

                {habits.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Create a habit first on the My Habits page to configure reminders.
                  </p>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const targetId = remHabitId || habits[0]._id;
                      setReminders((prev) => [
                        {
                          _id: `rem_${Date.now()}`,
                          habitId: targetId,
                          reminderTime: remTime,
                          reminderDays: remDays,
                          enabled: true,
                        },
                        ...prev,
                      ]);
                      setRemSavedMsg("Reminder saved.");
                    }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          Habit
                        </label>
                        <select
                          value={remHabitId || habits[0]._id}
                          onChange={(e) => setRemHabitId(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                        >
                          {habits.map((h) => (
                            <option key={h._id} value={h._id}>
                              {h.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          Reminder Time
                        </label>
                        <input
                          type="time"
                          value={remTime}
                          onChange={(e) => setRemTime(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Reminder Days
                      </label>
                      <div className="flex items-center gap-2 flex-wrap">
                        {ALL_DAYS.map((day) => {
                          const selected = remDays.includes(day);
                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() => {
                                if (selected && remDays.length > 1) {
                                  setRemDays(remDays.filter((d) => d !== day));
                                } else if (!selected) {
                                  setRemDays([...remDays, day]);
                                }
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                                selected
                                  ? "bg-teal-700 text-white"
                                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 text-sm font-medium text-white hover:bg-teal-800 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Save Reminder</span>
                    </button>
                  </form>
                )}

                <div className="pt-4 border-t border-slate-100">
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">
                    Saved Reminders
                  </h3>
                  {reminders.length === 0 ? (
                    <p className="text-sm text-slate-500">No reminders saved yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {reminders.map((item) => {
                        const habitTitle =
                          habits.find((h) => h._id === item.habitId)?.name || "Habit";
                        return (
                          <div
                            key={item._id}
                            className="py-3.5 flex items-center justify-between gap-4"
                          >
                            <div>
                              <p className="text-sm font-medium text-slate-900">
                                {habitTitle}
                              </p>
                              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                                {item.reminderTime} · {item.reminderDays.join(", ")}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setReminders((prev) =>
                                  prev.map((r) =>
                                    r._id === item._id
                                      ? { ...r, enabled: !r.enabled }
                                      : r
                                  )
                                )
                              }
                              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                                item.enabled
                                  ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
                                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              {item.enabled ? "Enabled" : "Disabled"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add / Edit Habit Modal */}
      {isHabitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 shadow-lg">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-slate-900">
                {editingHabit ? "Edit Habit" : "Add New Habit"}
              </h2>
              <button
                type="button"
                onClick={() => setIsHabitModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {habitFormError && (
              <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
                {habitFormError}
              </div>
            )}

            <form onSubmit={handleSaveHabit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Habit Name
                </label>
                <input
                  type="text"
                  value={habitNameInput}
                  onChange={(e) => setHabitNameInput(e.target.value)}
                  placeholder="e.g., Morning 20-minute walk"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={habitDescInput}
                  onChange={(e) => setHabitDescInput(e.target.value)}
                  placeholder="Why this habit matters or how you will do it"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Category
                  </label>
                  <select
                    value={habitCatInput}
                    onChange={(e) => setHabitCatInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Frequency
                  </label>
                  <select
                    value={habitFreqInput}
                    onChange={(e) =>
                      setHabitFreqInput(e.target.value as "Daily" | "Weekly")
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsHabitModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-700 text-sm font-medium text-white hover:bg-teal-800"
                >
                  {editingHabit ? "Save Changes" : "Create Habit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Goal Modal */}
      {goalHabit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Set Habit Goal</h2>
                <p className="text-sm text-slate-500 mt-0.5">{goalHabit.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setGoalHabit(null)}
                aria-label="Close goal modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveGoal} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Target Completions
                </label>
                <input
                  type="number"
                  min={1}
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={goalStart}
                    onChange={(e) => setGoalStart(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={goalEnd}
                    onChange={(e) => setGoalEnd(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Goal Status
                </label>
                <select
                  value={goalStatus}
                  onChange={(e) =>
                    setGoalStatus(e.target.value as "In Progress" | "Completed" | "Paused")
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                >
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Paused">Paused</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setGoalHabit(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-700 text-sm font-medium text-white hover:bg-teal-800"
                >
                  Save Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
