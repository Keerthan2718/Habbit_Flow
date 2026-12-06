import { useState, useEffect } from "react";
import { X } from "lucide-react";

function GoalModal({ isOpen, onClose, onSave, habit, existingGoal, isSaving }) {
  const today = new Date().toISOString().split("T")[0];
  const nextMonthDate = new Date();
  nextMonthDate.setDate(nextMonthDate.getDate() + 30);
  const defaultEndDate = nextMonthDate.toISOString().split("T")[0];

  const [targetCount, setTargetCount] = useState(20);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(defaultEndDate);
  const [status, setStatus] = useState("In Progress");
  const [error, setError] = useState("");

  useEffect(() => {
    if (existingGoal) {
      setTargetCount(existingGoal.targetCount || 20);
      setStartDate(existingGoal.startDate || today);
      setEndDate(existingGoal.endDate || defaultEndDate);
      setStatus(existingGoal.status || "In Progress");
    } else {
      setTargetCount(20);
      setStartDate(today);
      setEndDate(defaultEndDate);
      setStatus("In Progress");
    }
    setError("");
  }, [existingGoal, isOpen, today, defaultEndDate]);

  if (!isOpen || !habit) {
    return null;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!targetCount || Number(targetCount) < 1) {
      setError("Target count must be at least 1.");
      return;
    }
    if (!startDate || !endDate || endDate < startDate) {
      setError("End date must be on or after the start date.");
      return;
    }

    onSave({
      habitId: habit._id,
      targetCount: Number(targetCount),
      startDate,
      endDate,
      status,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {existingGoal ? "Edit Habit Goal" : "Set Habit Goal"}
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">{habit.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close goal modal"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Target Completions
            </label>
            <input
              type="number"
              min="1"
              value={targetCount}
              onChange={(e) => setTargetCount(e.target.value)}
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
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          {existingGoal && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Goal Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Paused">Paused</option>
              </select>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-teal-700 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 transition-colors"
            >
              {isSaving ? "Saving..." : "Save Goal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default GoalModal;
