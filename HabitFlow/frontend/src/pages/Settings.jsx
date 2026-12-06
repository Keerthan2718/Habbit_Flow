import { useState, useEffect } from "react";
import { Bell, User, Plus } from "lucide-react";

const ALL_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Settings({
  user,
  habits,
  reminders,
  onUpdateProfile,
  onCreateReminder,
  onUpdateReminder,
}) {
  const [name, setName] = useState(user?.name || "");
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [selectedHabitId, setSelectedHabitId] = useState("");
  const [reminderTime, setReminderTime] = useState("08:00");
  const [reminderDays, setReminderDays] = useState([...ALL_DAYS]);
  const [reminderMessage, setReminderMessage] = useState("");
  const [isSavingReminder, setIsSavingReminder] = useState(false);

  useEffect(() => {
    setName(user?.name || "");
  }, [user]);

  useEffect(() => {
    if (!selectedHabitId && habits.length > 0) {
      setSelectedHabitId(habits[0]._id);
    }
  }, [habits, selectedHabitId]);

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setProfileMessage("");
    setProfileError("");

    if (!name.trim()) {
      setProfileError("Name cannot be empty.");
      return;
    }

    setIsSavingProfile(true);
    try {
      await onUpdateProfile(name.trim());
      setProfileMessage("Profile name updated successfully.");
    } catch (err) {
      setProfileError(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setIsSavingProfile(false);
    }
  }

  function toggleDay(day) {
    if (reminderDays.includes(day)) {
      if (reminderDays.length > 1) {
        setReminderDays(reminderDays.filter((d) => d !== day));
      }
    } else {
      setReminderDays([...reminderDays, day]);
    }
  }

  async function handleCreateReminder(event) {
    event.preventDefault();
    setReminderMessage("");

    if (!selectedHabitId) {
      return;
    }

    setIsSavingReminder(true);
    try {
      await onCreateReminder({
        habitId: selectedHabitId,
        reminderTime,
        reminderDays,
        enabled: true,
      });
      setReminderMessage("Reminder saved to MongoDB.");
    } finally {
      setIsSavingReminder(false);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your account profile and habit reminder preferences
        </p>
      </div>

      {/* Account Profile Section */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <User className="w-5 h-5 text-teal-700" />
          <h2 className="text-base font-semibold text-slate-900">
            Account Profile
          </h2>
        </div>

        {profileMessage && (
          <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-sm text-emerald-800">
            {profileMessage}
          </div>
        )}

        {profileError && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
            {profileError}
          </div>
        )}

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500 cursor-not-allowed"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSavingProfile}
            className="px-5 py-2.5 rounded-xl bg-teal-700 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 transition-colors"
          >
            {isSavingProfile ? "Saving..." : "Update Name"}
          </button>
        </form>
      </div>

      {/* Reminder Settings Section */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-6">
        <div className="flex items-center gap-2.5">
          <Bell className="w-5 h-5 text-teal-700" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Reminder Settings
            </h2>
            <p className="text-xs text-slate-500">
              Save your preferred habit reminder times and days in MongoDB
            </p>
          </div>
        </div>

        {reminderMessage && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-sm text-emerald-800">
            {reminderMessage}
          </div>
        )}

        {habits.length === 0 ? (
          <p className="text-sm text-slate-500">
            Create a habit first on the My Habits page to configure reminders.
          </p>
        ) : (
          <form onSubmit={handleCreateReminder} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Habit
                </label>
                <select
                  value={selectedHabitId}
                  onChange={(e) => setSelectedHabitId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                >
                  {habits.map((habit) => (
                    <option key={habit._id} value={habit._id}>
                      {habit.name}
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
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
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
                  const isSelected = reminderDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        isSelected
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
              disabled={isSavingReminder}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{isSavingReminder ? "Saving..." : "Save Reminder"}</span>
            </button>
          </form>
        )}

        {/* Saved reminders list */}
        <div className="pt-4 border-t border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">
            Saved Reminders
          </h3>

          {reminders.length === 0 ? (
            <p className="text-sm text-slate-500">No reminders saved yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {reminders.map((item) => (
                <div
                  key={item._id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {item.habitId?.name || "Habit"}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {item.reminderTime} · {item.reminderDays.join(", ")}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateReminder(item._id, { enabled: !item.enabled })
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
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Settings;
