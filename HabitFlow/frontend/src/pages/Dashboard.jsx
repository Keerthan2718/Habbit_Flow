import { Link } from "react-router-dom";
import { Check, Plus, Flame } from "lucide-react";
import WeeklyChart from "../components/WeeklyChart";

function getTodayString() {
  return new Date().toISOString().split("T")[0];
}

function getPastDates(daysCount) {
  const dates = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}

function calculateCurrentStreak(completions) {
  const completedDates = new Set(
    completions.filter((item) => item.completed).map((item) => item.date)
  );

  if (completedDates.size === 0) {
    return 0;
  }

  let streak = 0;
  const checkDate = new Date();
  const todayStr = checkDate.toISOString().split("T")[0];

  // If nothing is completed today yet, start checking from yesterday
  if (!completedDates.has(todayStr)) {
    checkDate.setDate(checkDate.getDate() - 1);
  }

  while (true) {
    const dateStr = checkDate.toISOString().split("T")[0];
    if (completedDates.has(dateStr)) {
      streak += 1;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

function Dashboard({ habits, completions, onToggleCompletion, isLoading }) {
  const today = getTodayString();

  // Map today's completed habit IDs
  const completedTodayIds = new Set(
    completions
      .filter((item) => item.date === today && item.completed)
      .map((item) => item.habitId?._id || item.habitId)
  );

  const totalHabits = habits.length;
  const completedTodayCount = habits.filter((h) => completedTodayIds.has(h._id)).length;
  const pendingCount = totalHabits - completedTodayCount;
  const todayPercentage =
    totalHabits > 0 ? Math.round((completedTodayCount / totalHabits) * 100) : 0;
  const currentStreak = calculateCurrentStreak(completions);

  // Build 7-day chart data
  const last7Dates = getPastDates(7);
  const weeklyDays = last7Dates.map((dateStr) => {
    const dayObj = new Date(dateStr + "T00:00:00");
    const label = dayObj.toLocaleDateString("en-US", { weekday: "short" });
    const doneOnDay = completions.filter(
      (c) => c.date === dateStr && c.completed
    ).length;
    const percentage =
      totalHabits > 0 ? Math.min(100, Math.round((doneOnDay / totalHabits) * 100)) : 0;

    return {
      date: dateStr,
      label,
      completedCount: doneOnDay,
      totalHabits,
      percentage,
    };
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 rounded-lg bg-slate-200 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="h-28 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Daily overview for {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        <Link
          to="/habits"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-700 text-sm font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Manage Habits</span>
        </Link>
      </div>

      {/* 5 summary metric cards */}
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

      {/* Main content grid: Today's Habits + Weekly Chart */}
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
                Add your first daily or weekly habit to begin tracking.
              </p>
              <Link
                to="/habits"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 text-xs font-medium text-white hover:bg-teal-800"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Habit</span>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {habits.map((habit) => {
                const isDone = completedTodayIds.has(habit._id);
                const categoryName = habit.categoryId?.name || "General";

                return (
                  <div
                    key={habit._id}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleCompletion(habit._id, today, !isDone)}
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
                          {categoryName} · {habit.frequency}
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

        <div className="lg:col-span-5">
          <WeeklyChart days={weeklyDays} />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
