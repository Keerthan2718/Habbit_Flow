import { useState } from "react";
import { CheckCircle2, Circle, ChevronLeft, ChevronRight } from "lucide-react";

function getTodayString() {
  return new Date().toISOString().split("T")[0];
}

function shiftDate(dateStr, days) {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function History({ habits, completions, onToggleCompletion }) {
  const [selectedDate, setSelectedDate] = useState(getTodayString());

  // Set of habit IDs completed on the selected date
  const completedOnDateIds = new Set(
    completions
      .filter((item) => item.date === selectedDate && item.completed)
      .map((item) => item.habitId?._id || item.habitId)
  );

  const completedHabits = habits.filter((h) => completedOnDateIds.has(h._id));
  const incompleteHabits = habits.filter((h) => !completedOnDateIds.has(h._id));

  const totalCount = habits.length;
  const completionPercentage =
    totalCount > 0 ? Math.round((completedHabits.length / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">History</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review completed and incomplete habits for any date
          </p>
        </div>

        {/* Date selector */}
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

      {/* Completion summary card for selected date */}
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
              {completedHabits.length} of {totalCount} habits completed
            </p>
          </div>
          <span className="text-2xl font-bold text-teal-800 tabular-nums">
            {completionPercentage}%
          </span>
        </div>

        <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
          <div
            style={{ width: `${completionPercentage}%` }}
            className="h-full rounded-full bg-teal-600 transition-all duration-300"
          />
        </div>
      </div>

      {/* Two columns: Completed vs Incomplete */}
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
          {/* Completed column */}
          <div className="rounded-2xl bg-white border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                Completed Habits
              </h2>
              <span className="text-xs font-medium text-emerald-700 tabular-nums">
                {completedHabits.length}
              </span>
            </div>

            {completedHabits.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No habits marked completed on this date.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {completedHabits.map((habit) => (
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
                          {habit.categoryId?.name || "General"} · {habit.frequency}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleCompletion(habit._id, selectedDate, false)}
                      className="text-xs text-slate-500 hover:text-slate-900 whitespace-nowrap"
                    >
                      Mark Incomplete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Incomplete column */}
          <div className="rounded-2xl bg-white border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                Incomplete Habits
              </h2>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {incompleteHabits.length}
              </span>
            </div>

            {incompleteHabits.length === 0 ? (
              <p className="text-sm text-emerald-700 py-6 text-center">
                All habits completed for this date.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {incompleteHabits.map((habit) => (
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
                          {habit.categoryId?.name || "General"} · {habit.frequency}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleCompletion(habit._id, selectedDate, true)}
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
  );
}

export default History;
