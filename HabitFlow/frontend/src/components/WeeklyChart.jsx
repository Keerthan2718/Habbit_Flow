function WeeklyChart({ days }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Weekly Progress
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Completion rate over the last 7 days
          </p>
        </div>
        <span className="text-xs text-slate-500 tabular-nums">
          0% – 100%
        </span>
      </div>

      <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
        {days.map((day) => {
          const barHeight = Math.max(day.percentage, day.completedCount > 0 ? 12 : 4);
          return (
            <div key={day.date} className="flex flex-col items-center h-full justify-end gap-2">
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
                  title={`${day.label}: ${day.completedCount} of ${day.totalHabits} habits`}
                />
              </div>
              <span className="text-xs font-medium text-slate-600">
                {day.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default WeeklyChart;
