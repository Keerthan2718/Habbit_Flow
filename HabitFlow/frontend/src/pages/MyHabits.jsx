import { useState } from "react";
import { Plus, Search, Pencil, Trash2, Check, Target } from "lucide-react";
import HabitModal from "../components/HabitModal";
import GoalModal from "../components/GoalModal";

function getTodayString() {
  return new Date().toISOString().split("T")[0];
}

function MyHabits({
  habits,
  categories,
  completions,
  goals,
  onCreateHabit,
  onUpdateHabit,
  onDeleteHabit,
  onToggleCompletion,
  onSaveGoal,
  onDeleteGoal,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [goalHabit, setGoalHabit] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const today = getTodayString();

  const completedTodayIds = new Set(
    completions
      .filter((item) => item.date === today && item.completed)
      .map((item) => item.habitId?._id || item.habitId)
  );

  // Filter habits by search text and selected category
  const filteredHabits = habits.filter((habit) => {
    const matchesSearch =
      habit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (habit.description || "").toLowerCase().includes(searchTerm.toLowerCase());

    const categoryName = habit.categoryId?.name || "";
    const matchesCategory =
      selectedCategory === "All" || categoryName === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  function openAddModal() {
    setEditingHabit(null);
    setIsHabitModalOpen(true);
  }

  function openEditModal(habit) {
    setEditingHabit(habit);
    setIsHabitModalOpen(true);
  }

  async function handleSaveHabit(formData) {
    setIsSaving(true);
    try {
      if (editingHabit) {
        await onUpdateHabit(editingHabit._id, formData);
      } else {
        await onCreateHabit(formData);
      }
      setIsHabitModalOpen(false);
      setEditingHabit(null);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSaveGoalForm(goalData) {
    setIsSaving(true);
    try {
      const existingGoal = goals.find(
        (g) => (g.habitId?._id || g.habitId) === goalData.habitId
      );
      await onSaveGoal(goalData, existingGoal?._id);
      setGoalHabit(null);
    } finally {
      setIsSaving(false);
    }
  }

  function getCategoryAccent(name) {
    const map = {
      Health: "bg-emerald-50 text-emerald-800 border-emerald-200",
      Fitness: "bg-sky-50 text-sky-800 border-sky-200",
      Learning: "bg-violet-50 text-violet-800 border-violet-200",
      Productivity: "bg-amber-50 text-amber-800 border-amber-200",
      Personal: "bg-rose-50 text-rose-800 border-rose-200",
    };
    return map[name] || "bg-slate-50 text-slate-700 border-slate-200";
  }

  return (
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
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-700 text-sm font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add Habit</span>
        </button>
      </div>

      {/* Search and Category Filters */}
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

      {/* Habits Grid */}
      {filteredHabits.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center">
          <p className="text-base font-medium text-slate-800">
            {habits.length === 0 ? "No habits added yet" : "No matching habits found"}
          </p>
          <p className="text-sm text-slate-500 mt-1 mb-5">
            {habits.length === 0
              ? "Click Add Habit to save your first habit to MongoDB."
              : "Try adjusting your search text or category filter."}
          </p>
          {habits.length === 0 && (
            <button
              type="button"
              onClick={openAddModal}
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
            const categoryName = habit.categoryId?.name || "General";
            const createdDate = new Date(habit.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            });

            const activeGoal = goals.find(
              (g) => (g.habitId?._id || g.habitId) === habit._id
            );

            const goalCompletions = activeGoal
              ? completions.filter(
                  (c) =>
                    (c.habitId?._id || c.habitId) === habit._id &&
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
                        {categoryName} · {habit.frequency} · Created {createdDate}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-lg border shrink-0 ${getCategoryAccent(
                        categoryName
                      )}`}
                    >
                      {categoryName}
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
                        onClick={() => onDeleteGoal(activeGoal._id)}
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
                      onToggleCompletion(habit._id, today, !isCompletedToday)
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
                      onClick={() => setGoalHabit(habit)}
                      title="Set goal"
                      className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                    >
                      <Target className="w-3.5 h-3.5" />
                      <span>Goal</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(habit)}
                      title="Edit habit"
                      className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    {confirmDeleteId === habit._id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeleteHabit(habit._id);
                            setConfirmDeleteId(null);
                          }}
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
                        title="Delete habit"
                        className="p-2 rounded-xl text-slate-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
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

      <HabitModal
        isOpen={isHabitModalOpen}
        onClose={() => {
          setIsHabitModalOpen(false);
          setEditingHabit(null);
        }}
        onSave={handleSaveHabit}
        categories={categories}
        editingHabit={editingHabit}
        isSaving={isSaving}
      />

      <GoalModal
        isOpen={Boolean(goalHabit)}
        onClose={() => setGoalHabit(null)}
        onSave={handleSaveGoalForm}
        habit={goalHabit}
        existingGoal={
          goalHabit
            ? goals.find((g) => (g.habitId?._id || g.habitId) === goalHabit._id)
            : null
        }
        isSaving={isSaving}
      />
    </div>
  );
}

export default MyHabits;
