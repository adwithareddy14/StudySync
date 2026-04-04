import { useState, useEffect, createContext, useContext } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { loadProfiles, saveProfiles, createProfile, updateProfile, deleteProfile, getActiveUserId, setActiveUserId } from "@/lib/storage";
import type { UserProfile, DinnerSlot } from "@/lib/data";
import { AVATAR_OPTIONS, DINNER_SLOT_LABELS } from "@/lib/data";
import Dashboard from "@/pages/Dashboard";
import CalendarPage from "@/pages/CalendarPage";
import PuzzlesPage from "@/pages/PuzzlesPage";
import TipsPage from "@/pages/TipsPage";
import TimerPage from "@/pages/TimerPage";

const queryClient = new QueryClient();

// ── Theme Context ─────────────────────────────────────────────────────────────
const ThemeCtx = createContext<{ dark: boolean; toggle: () => void }>({ dark: false, toggle: () => {} });
export const useTheme = () => useContext(ThemeCtx);

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(() => localStorage.getItem("zs_theme") === "dark");
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("zs_theme", dark ? "dark" : "light");
  }, [dark]);
  return <ThemeCtx.Provider value={{ dark, toggle: () => setDark(d => !d) }}>{children}</ThemeCtx.Provider>;
}

// ── Nav config ────────────────────────────────────────────────────────────────
type Page = "dashboard" | "calendar" | "timer" | "puzzles" | "tips";
const NAV: { id: Page; label: string; icon: string }[] = [
  { id: "dashboard", label: "Today",    icon: "🏠" },
  { id: "calendar",  label: "Calendar", icon: "📅" },
  { id: "timer",     label: "Timer",    icon: "⏱️" },
  { id: "puzzles",   label: "Puzzles",  icon: "🧩" },
  { id: "tips",      label: "Tips",     icon: "💡" },
];

// ── Main App ──────────────────────────────────────────────────────────────────
function AppContent() {
  const { dark, toggle } = useTheme();
  const [page, setPage] = useState<Page>("dashboard");
  const [profiles, setProfiles] = useState<UserProfile[]>(() => loadProfiles());
  const [activeId, setActiveId] = useState<string>(() => {
    const id = getActiveUserId();
    const all = loadProfiles();
    return all.find(p => p.id === id) ? id : all[0]?.id ?? "user_1";
  });
  const [showUserPanel, setShowUserPanel] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const activeProfile = profiles.find(p => p.id === activeId) ?? profiles[0];

  const refresh = () => setProfiles(loadProfiles());

  function switchUser(id: string) {
    setActiveId(id);
    setActiveUserId(id);
    setShowUserPanel(false);
  }

  function handleAdd(name: string, avatar: string, slot: DinnerSlot) {
    createProfile(name, avatar, slot);
    refresh();
    setShowAddForm(false);
  }

  function handleUpdate(id: string, name: string, avatar: string, slot: DinnerSlot) {
    updateProfile(id, { name, avatar, dinnerSlot: slot });
    refresh();
    setEditingId(null);
  }

  function handleDelete(id: string) {
    if (profiles.length <= 1) return;
    deleteProfile(id);
    const remaining = loadProfiles();
    if (activeId === id) switchUser(remaining[0].id);
    refresh();
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* ── Vertical Sidebar ── */}
      <aside className="w-[72px] md:w-44 flex flex-col bg-sidebar border-r border-sidebar-border flex-shrink-0 h-full">
        {/* App name */}
        <div className="px-3 py-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌟</span>
            <span className="hidden md:block font-display font-extrabold text-sm text-foreground leading-tight">Zenith<br/>Study</span>
          </div>
        </div>

        {/* Nav items — vertical */}
        <nav className="flex flex-col gap-1 px-2 py-3 flex-1">
          {NAV.map(n => (
            <button
              key={n.id}
              onClick={() => setPage(n.id)}
              className={`flex flex-col md:flex-row items-center md:items-center gap-1 md:gap-3 px-2 md:px-3 py-3 rounded-xl text-xs md:text-sm font-semibold transition-all w-full text-left ${
                page === n.id
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
              }`}
            >
              <span className="text-xl md:text-base leading-none">{n.icon}</span>
              <span className="leading-tight">{n.label}</span>
            </button>
          ))}
        </nav>

        {/* Bottom: user + theme */}
        <div className="px-2 py-3 border-t border-sidebar-border space-y-1">
          {/* Theme toggle */}
          <button
            onClick={toggle}
            className="flex flex-col md:flex-row items-center md:items-center gap-1 md:gap-3 px-2 md:px-3 py-2.5 rounded-xl text-xs md:text-sm font-semibold text-sidebar-foreground hover:bg-sidebar-accent/60 transition-all w-full"
          >
            <span className="text-xl md:text-base leading-none">{dark ? "☀️" : "🌙"}</span>
            <span className="leading-tight hidden md:block">{dark ? "Light" : "Dark"}</span>
          </button>

          {/* Active user */}
          <button
            onClick={() => { setShowUserPanel(v => !v); setShowAddForm(false); setEditingId(null); }}
            className="flex flex-col md:flex-row items-center md:items-center gap-1 md:gap-2 px-2 md:px-3 py-2.5 rounded-xl hover:bg-sidebar-accent/60 transition-all w-full"
          >
            <span className="text-2xl leading-none">{activeProfile?.avatar ?? "👤"}</span>
            <span className="text-xs font-bold text-sidebar-foreground truncate hidden md:block max-w-[80px]">{activeProfile?.name ?? "User"}</span>
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="flex-1 overflow-y-auto relative">
        {page === "dashboard" && activeProfile && <Dashboard profile={activeProfile} />}
        {page === "calendar"  && activeProfile && <CalendarPage profile={activeProfile} />}
        {page === "timer"     && <TimerPage />}
        {page === "puzzles"   && activeProfile && <PuzzlesPage profile={activeProfile} />}
        {page === "tips"      && <TipsPage />}
      </main>

      {/* ── User panel overlay ── */}
      {showUserPanel && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={() => { setShowUserPanel(false); setShowAddForm(false); setEditingId(null); }} />
          <div className="fixed bottom-4 left-[80px] md:left-48 z-50 w-80 bg-card border border-card-border rounded-2xl shadow-2xl overflow-hidden slide-in">
            <div className="p-4 border-b bg-muted/30 flex items-center justify-between">
              <p className="font-display font-bold text-sm text-foreground">Members</p>
              <button onClick={() => { setShowAddForm(true); setEditingId(null); }} className="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-full font-bold hover:opacity-90 transition-opacity">+ Add</button>
            </div>

            {/* Profile list */}
            <div className="max-h-72 overflow-y-auto">
              {profiles.map(p => (
                editingId === p.id
                  ? <ProfileEditRow key={p.id} profile={p} onSave={(n, a, s) => handleUpdate(p.id, n, a, s)} onCancel={() => setEditingId(null)} />
                  : (
                    <div key={p.id} className={`flex items-center gap-3 px-4 py-3 hover:bg-muted/40 transition-colors ${activeId === p.id ? "bg-primary/8" : ""}`}>
                      <button onClick={() => switchUser(p.id)} className="flex items-center gap-3 flex-1 min-w-0 text-left">
                        <span className="text-2xl">{p.avatar}</span>
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-foreground truncate">{p.name}</p>
                          <p className="text-xs text-muted-foreground">Dinner {DINNER_SLOT_LABELS[p.dinnerSlot]}</p>
                        </div>
                        {activeId === p.id && <span className="ml-auto text-primary text-sm font-bold flex-shrink-0">✓</span>}
                      </button>
                      <div className="flex gap-1 flex-shrink-0">
                        <button onClick={() => { setEditingId(p.id); setShowAddForm(false); }} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground text-xs">✏️</button>
                        {profiles.length > 1 && <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-400 text-xs">🗑️</button>}
                      </div>
                    </div>
                  )
              ))}
            </div>

            {/* Add form */}
            {showAddForm && (
              <AddProfileForm
                onAdd={handleAdd}
                onCancel={() => setShowAddForm(false)}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ── Profile Add Form ──────────────────────────────────────────────────────────
function AddProfileForm({ onAdd, onCancel }: { onAdd: (n: string, a: string, s: DinnerSlot) => void; onCancel: () => void }) {
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(AVATAR_OPTIONS[0]);
  const [slot, setSlot] = useState<DinnerSlot>("7-8");
  return (
    <ProfileFormFields
      title="New Member"
      name={name} setName={setName}
      avatar={avatar} setAvatar={setAvatar}
      slot={slot} setSlot={setSlot}
      onSubmit={() => onAdd(name, avatar, slot)}
      onCancel={onCancel}
      submitLabel="Add Member"
    />
  );
}

function ProfileEditRow({ profile, onSave, onCancel }: { profile: UserProfile; onSave: (n: string, a: string, s: DinnerSlot) => void; onCancel: () => void }) {
  const [name, setName] = useState(profile.name);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [slot, setSlot] = useState<DinnerSlot>(profile.dinnerSlot);
  return (
    <ProfileFormFields
      title="Edit Member"
      name={name} setName={setName}
      avatar={avatar} setAvatar={setAvatar}
      slot={slot} setSlot={setSlot}
      onSubmit={() => onSave(name, avatar, slot)}
      onCancel={onCancel}
      submitLabel="Save"
    />
  );
}

function ProfileFormFields({ title, name, setName, avatar, setAvatar, slot, setSlot, onSubmit, onCancel, submitLabel }: {
  title: string; name: string; setName: (v: string) => void;
  avatar: string; setAvatar: (v: string) => void;
  slot: DinnerSlot; setSlot: (v: DinnerSlot) => void;
  onSubmit: () => void; onCancel: () => void; submitLabel: string;
}) {
  return (
    <div className="border-t bg-muted/10 p-4 space-y-3">
      <p className="font-display font-bold text-sm text-foreground">{title}</p>
      <input
        className="w-full border border-border rounded-xl px-3 py-2 text-sm bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
        placeholder="Name"
        value={name}
        onChange={e => setName(e.target.value)}
        maxLength={24}
      />
      <div>
        <p className="text-xs text-muted-foreground mb-1.5 font-semibold">Avatar</p>
        <div className="flex flex-wrap gap-1.5">
          {AVATAR_OPTIONS.map(a => (
            <button key={a} onClick={() => setAvatar(a)}
              className={`text-xl w-9 h-9 rounded-lg flex items-center justify-center transition-all ${avatar === a ? "bg-primary/20 ring-2 ring-primary" : "hover:bg-muted"}`}>
              {a}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs text-muted-foreground mb-1.5 font-semibold">Dinner time</p>
        <div className="flex gap-2">
          {(["7-8", "8-9"] as DinnerSlot[]).map(s => (
            <button key={s} onClick={() => setSlot(s)}
              className={`flex-1 py-2 rounded-xl text-xs font-bold border-2 transition-all ${slot === s ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/50"}`}>
              {DINNER_SLOT_LABELS[s]}
            </button>
          ))}
        </div>
      </div>
      <div className="flex gap-2 pt-1">
        <button onClick={onSubmit} disabled={!name.trim()} className="flex-1 bg-primary text-primary-foreground py-2.5 rounded-xl text-sm font-bold hover:opacity-90 disabled:opacity-40 transition-opacity">{submitLabel}</button>
        <button onClick={onCancel} className="px-4 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
