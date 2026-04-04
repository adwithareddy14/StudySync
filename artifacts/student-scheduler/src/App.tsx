import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getCurrentUser, setCurrentUser } from "@/lib/storage";
import { USERS, UserId } from "@/lib/data";
import Dashboard from "@/pages/Dashboard";
import CalendarPage from "@/pages/CalendarPage";
import PuzzlesPage from "@/pages/PuzzlesPage";
import TipsPage from "@/pages/TipsPage";
import TimerPage from "@/pages/TimerPage";

const queryClient = new QueryClient();

type Page = "dashboard" | "calendar" | "puzzles" | "tips" | "timer";

const NAV: { id: Page; label: string; icon: string }[] = [
  { id: "dashboard", label: "Today", icon: "🏠" },
  { id: "calendar", label: "Calendar", icon: "📅" },
  { id: "timer", label: "Timer", icon: "⏱️" },
  { id: "puzzles", label: "Puzzles", icon: "🧩" },
  { id: "tips", label: "Tips", icon: "💡" },
];

function AppContent() {
  const [page, setPage] = useState<Page>("dashboard");
  const [userId, setUserId] = useState<UserId>(() => getCurrentUser());
  const [showUserPicker, setShowUserPicker] = useState(false);

  const user = USERS[userId];

  useEffect(() => { setCurrentUser(userId); }, [userId]);

  const switchUser = (id: UserId) => { setUserId(id); setShowUserPicker(false); };

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-[600px] mx-auto relative">
      {/* Top bar */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border flex items-center px-4 py-3">
        <div className="flex-1">
          <h1 className="text-base font-bold text-foreground leading-tight">StudySync</h1>
          <p className="text-xs text-muted-foreground">{new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</p>
        </div>
        <button
          onClick={() => setShowUserPicker(v => !v)}
          className="flex items-center gap-2 bg-muted hover:bg-muted/80 px-3 py-2 rounded-xl transition-colors"
        >
          <span className="text-xl">{user.avatar}</span>
          <div className="text-left">
            <p className="text-xs font-bold text-foreground leading-tight">{user.name}</p>
            <p className="text-xs text-muted-foreground leading-tight">{userId === "user1" ? "User 1" : "User 2"}</p>
          </div>
          <span className="text-muted-foreground text-xs ml-1">▾</span>
        </button>
      </header>

      {/* User picker dropdown */}
      {showUserPicker && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setShowUserPicker(false)} />
          <div className="absolute top-16 right-4 z-50 bg-card border border-border rounded-2xl shadow-xl overflow-hidden w-56">
            <div className="p-3 border-b bg-muted/30">
              <p className="text-xs font-semibold text-muted-foreground">Switch Profile</p>
            </div>
            {(Object.entries(USERS) as [UserId, typeof USERS[UserId]][]).map(([id, u]) => (
              <button
                key={id}
                onClick={() => switchUser(id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors ${userId === id ? "bg-primary/5" : ""}`}
              >
                <span className="text-2xl">{u.avatar}</span>
                <div>
                  <p className="font-bold text-sm text-foreground">{u.name}</p>
                  <p className="text-xs text-muted-foreground">{id === "user1" ? "Dinner: 7–8 PM" : "Dinner: 8–9 PM"}</p>
                </div>
                {userId === id && <span className="ml-auto text-primary text-sm">✓</span>}
              </button>
            ))}
          </div>
        </>
      )}

      {/* Page content */}
      <main className="flex-1 overflow-y-auto pb-20">
        {page === "dashboard" && <Dashboard userId={userId} />}
        {page === "calendar" && <CalendarPage userId={userId} />}
        {page === "timer" && <TimerPage />}
        {page === "puzzles" && <PuzzlesPage userId={userId} />}
        {page === "tips" && <TipsPage />}
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[600px] bg-card/95 backdrop-blur border-t border-border z-40">
        <div className="flex">
          {NAV.map(n => (
            <button
              key={n.id}
              onClick={() => setPage(n.id)}
              className={`flex-1 py-3 flex flex-col items-center gap-0.5 transition-colors ${page === n.id ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              <span className={`text-xl leading-none transition-transform duration-150 ${page === n.id ? "scale-110" : ""}`}>{n.icon}</span>
              <span className={`text-[10px] font-semibold leading-none ${page === n.id ? "text-primary" : "text-muted-foreground"}`}>{n.label}</span>
              {page === n.id && <span className="w-4 h-0.5 bg-primary rounded-full mt-0.5" />}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
