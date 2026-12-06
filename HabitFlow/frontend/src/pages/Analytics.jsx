import { Flame, Award, CheckCircle, Calendar } from "lucide-react";
import WeeklyChart from "../components/WeeklyChart";

function getPastDates(daysCount) {
  const dates = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}

function calculateStreaks(completions) {
  const uniqueDates = Array.from(
    new Set(completions.filter((item) => item.completed).map((item) => item.date))
  ).sort();

  if (uniqueDates.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  // Calculate best streak across all sorted dates
  let bestStreak = 1;
  let runningStreak = 1;

  for (let i = 1; i < uniqueDates.length; i++) {
    const prev = new Date(uniqueDates[i - 1] + "T00:00:00");
    const curr = new Date(uniqueDates[i] + "T00:00:00");
    const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      runningStreak += 1;
      if (runningStreak > bestStreak) {
        bestStreak = runningStreak;
      }
    } else {
      runningStreak = 1;
    }
  }

  // Calculate current streak ending today or yesterday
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

function Analytics({ habits, categories, completions, goals }) {
  const completedRecords = completions.filter((item) => item.completed);
  const totalCompletedHabits = completedRecords.length;
  const totalHabits = habits.length;

  // Weekly completion percentage (last 7 days)
  const last7Dates = getPastDates(7);
  const last7Set = new Set(last7Dates);
  const weeklyDoneCount = completedRecords.filter((c) => last7Set.has(c.date)).length;
  const weeklyPossible = totalHabits * 7;
  const weeklyPercentage =
    weeklyPossible > 0
      ? Math.min(100, Math.round((weeklyDoneCount / weeklyPossible) * 100))
      : 0;

  // Monthly completion percentage (last 30 days)
  const last30Dates = getPastDates(30);
  const last30Set = new Set(last30Dates);
  const monthlyDoneCount = completedRecords.filter((c) => last30Set.has(c.date)).length;
  const monthlyPossible = totalHabits * 30;
  const monthlyPercentage =
    monthlyPossible > 0
      ? Math.min(100, Math.round((monthlyDoneCount / monthlyPossible) * 100))
      : 0;

  const { currentStreak, bestStreak } = calculateStreaks(completions);

  // Build chart data for last 7 days
  const weeklyDays = last7Dates.map((dateStr) => {
    const dayObj = new Date(dateStr + "T00:00:00");
    const label = dayObj.toLocaleDateString("en-US", { weekday: "short" });
    const doneOnDay = completedRecords.filter((c) => c.date === dateStr).length;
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

  // Category completion breakdown
  const categoryStats = categories.map((cat) => {
    const categoryHabits = habits.filter(
      (h) => (h.categoryId?._id || h.categoryId) === cat._id
    );
    const habitIds = new Set(categoryHabits.map((h) => h._id));
    const count = completedRecords.filter((c) =>
      habitIds.has(c.habitId?._id || c.habitId)
    ).length;

    return {
      id: cat._id,
      name: cat.name,
      habitCount: categoryHabits.length,
      completedCount: count,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
        <p className="text-sm text-slate-500 mt-1">
          Measure your consistency, streaks, and completion trends
        </p>
      </div>

      {/* Top 5 analytics metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Total Completed</p>
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
            {totalCompletedHabits}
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

      {/* Chart + Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <WeeklyChart days={weeklyDays} />
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-1">
            Completions by Category
          </h2>
          <p className="text-xs text-slate-500 mb-5">
            Total check-ins recorded per category
          </p>

          <div className="space-y-4">
            {categoryStats.map((cat) => {
              const barPercent =
                totalCompletedHabits > 0
                  ? Math.round((cat.completedCount / totalCompletedHabits) * 100)
                  : 0;

              return (
                <div key={cat.id}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-slate-800">
                      {cat.name}
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {cat.completedCount} check-ins · {cat.habitCount} habits
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${barPercent}%` }}
                      className="h-full rounded-full bg-teal-600"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Goals Summary */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-1">
          Habit Goals Progress
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          Targets created on the My Habits page
        </p>

        {goals.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            No goals set yet. Open My Habits and click Goal on any habit to set a target.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {goals.map((goal) => {
              const habitId = goal.habitId?._id || goal.habitId;
              const habitName = goal.habitId?.name || "Habit";
              const count = completedRecords.filter(
                (c) =>
                  (c.habitId?._id || c.habitId) === habitId &&
                  c.date >= goal.startDate &&
                  c.date <= goal.endDate
              ).length;
              const pct = Math.min(
                100,
                Math.round((count / goal.targetCount) * 100)
              );

              return (
                <div
                  key={goal._id}
                  className="rounded-xl border border-slate-200 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">
                      {habitName}
                    </p>
                    <span className="text-xs font-medium text-slate-600">
                      {goal.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {count} / {goal.targetCount} completions · {goal.startDate} to{" "}
                    {goal.endDate}
                  </p>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-emerald-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Analytics;
