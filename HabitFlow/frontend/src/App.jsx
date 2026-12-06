import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import { Menu } from "lucide-react";

import Sidebar from "./components/Sidebar";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import MyHabits from "./pages/MyHabits";
import History from "./pages/History";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";

// Shared Axios instance configured for the HabitFlow Express backend
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
  headers: {
    "X-Requested-With": "XMLHttpRequest",
  },
});

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const [habits, setHabits] = useState([]);
  const [categories, setCategories] = useState([]);
  const [completions, setCompletions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Attach in-memory JWT token to outgoing requests when present
  useEffect(() => {
    const interceptorId = api.interceptors.request.use((config) => {
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
    return () => {
      api.interceptors.request.eject(interceptorId);
    };
  }, [token]);

  // Check if user already has an active session cookie on initial load
  useEffect(() => {
    async function checkSession() {
      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
      } catch {
        setUser(null);
      } finally {
        setIsCheckingAuth(false);
      }
    }
    checkSession();
  }, []);

  // Load all user data from MongoDB when logged in
  useEffect(() => {
    if (!user) {
      return;
    }

    async function loadAllData() {
      setIsLoadingData(true);
      try {
        const [catRes, habitRes, compRes, goalRes, remRes] = await Promise.all([
          api.get("/categories"),
          api.get("/habits"),
          api.get("/completions"),
          api.get("/goals"),
          api.get("/reminders"),
        ]);

        setCategories(catRes.data);
        setHabits(habitRes.data);
        setCompletions(compRes.data);
        setGoals(goalRes.data);
        setReminders(remRes.data);
      } catch (error) {
        console.error("Failed to load data from backend:", error);
      } finally {
        setIsLoadingData(false);
      }
    }

    loadAllData();
  }, [user]);

  function handleAuthSuccess(loggedInUser, newToken) {
    setToken(newToken);
    setUser(loggedInUser);
  }

  async function handleLogout() {
    try {
      await api.post("/auth/logout");
    } catch {
      // Ignore logout network error and clear local state
    }
    setToken(null);
    setUser(null);
    setHabits([]);
    setCompletions([]);
    setGoals([]);
    setReminders([]);
  }

  async function handleCreateHabit(habitData) {
    const response = await api.post("/habits", habitData);
    setHabits((prev) => [response.data, ...prev]);
  }

  async function handleUpdateHabit(habitId, habitData) {
    const response = await api.put(`/habits/${habitId}`, habitData);
    setHabits((prev) =>
      prev.map((h) => (h._id === habitId ? response.data : h))
    );
  }

  async function handleDeleteHabit(habitId) {
    await api.delete(`/habits/${habitId}`);
    setHabits((prev) => prev.filter((h) => h._id !== habitId));
    setCompletions((prev) =>
      prev.filter((c) => (c.habitId?._id || c.habitId) !== habitId)
    );
    setGoals((prev) =>
      prev.filter((g) => (g.habitId?._id || g.habitId) !== habitId)
    );
    setReminders((prev) =>
      prev.filter((r) => (r.habitId?._id || r.habitId) !== habitId)
    );
  }

  async function handleToggleCompletion(habitId, date, completed) {
    const response = await api.post("/completions", {
      habitId,
      date,
      completed,
    });
    const savedRecord = response.data;

    setCompletions((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          (item.habitId?._id || item.habitId) === habitId && item.date === date
      );

      if (existingIndex !== -1) {
        const updated = [...prev];
        updated[existingIndex] = savedRecord;
        return updated;
      }
      return [savedRecord, ...prev];
    });
  }

  async function handleSaveGoal(goalData, existingGoalId) {
    if (existingGoalId) {
      const response = await api.put(`/goals/${existingGoalId}`, goalData);
      setGoals((prev) =>
        prev.map((g) => (g._id === existingGoalId ? response.data : g))
      );
    } else {
      const response = await api.post("/goals", goalData);
      setGoals((prev) => [response.data, ...prev]);
    }
  }

  async function handleDeleteGoal(goalId) {
    await api.delete(`/goals/${goalId}`);
    setGoals((prev) => prev.filter((g) => g._id !== goalId));
  }

  async function handleUpdateProfile(newName) {
    const response = await api.put("/auth/profile", { name: newName });
    setUser(response.data.user);
  }

  async function handleCreateReminder(reminderData) {
    const response = await api.post("/reminders", reminderData);
    setReminders((prev) => [response.data, ...prev]);
  }

  async function handleUpdateReminder(reminderId, updates) {
    const response = await api.put(`/reminders/${reminderId}`, updates);
    setReminders((prev) =>
      prev.map((r) => (r._id === reminderId ? response.data : r))
    );
  }

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-sm text-slate-500">Loading HabitFlow...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthPage api={api} onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar
        user={user}
        onLogout={handleLogout}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex-1 lg:pl-64 min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden sticky top-0 z-20 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open navigation menu"
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-base font-bold text-slate-900">HabitFlow</span>
          <div className="w-9" />
        </header>

        <main className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  habits={habits}
                  completions={completions}
                  onToggleCompletion={handleToggleCompletion}
                  isLoading={isLoadingData}
                />
              }
            />
            <Route
              path="/habits"
              element={
                <MyHabits
                  habits={habits}
                  categories={categories}
                  completions={completions}
                  goals={goals}
                  onCreateHabit={handleCreateHabit}
                  onUpdateHabit={handleUpdateHabit}
                  onDeleteHabit={handleDeleteHabit}
                  onToggleCompletion={handleToggleCompletion}
                  onSaveGoal={handleSaveGoal}
                  onDeleteGoal={handleDeleteGoal}
                />
              }
            />
            <Route
              path="/history"
              element={
                <History
                  habits={habits}
                  completions={completions}
                  onToggleCompletion={handleToggleCompletion}
                />
              }
            />
            <Route
              path="/analytics"
              element={
                <Analytics
                  habits={habits}
                  categories={categories}
                  completions={completions}
                  goals={goals}
                />
              }
            />
            <Route
              path="/settings"
              element={
                <Settings
                  user={user}
                  habits={habits}
                  reminders={reminders}
                  onUpdateProfile={handleUpdateProfile}
                  onCreateReminder={handleCreateReminder}
                  onUpdateReminder={handleUpdateReminder}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
