import { useState, useEffect, createContext, useContext } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { loadProfiles, createProfile, updateProfile, deleteProfile, getActiveUserId, setActiveUserId } from "@/lib/storage";
import type { UserProfile, DinnerTime } from "@/lib/data";
import { AVATAR_OPTIONS, DEFAULT_DINNER_TIME, formatDinnerTime } from "@/lib/data";
import Dashboard from "@/pages/Dashboard";
import CalendarPage from "@/pages/CalendarPage";
import PuzzlesPage from "@/pages/PuzzlesPage";
import TipsPage from "@/pages/TipsPage";
import TimerPage from "@/pages/TimerPage";

const queryClient = new QueryClient();

// ── Theme ─────────────────────────────────────────────────────────────────────
const ThemeCtx = createContext<{ dark: boolean; toggle: () => void }>({ dark: true, toggle: () => {} });
export const useTheme = () => useContext(ThemeCtx);

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(() => localStorage.getItem("zs_theme") !== "light");
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("zs_theme", dark ? "dark" : "light");
  }, [dark]);
  return <ThemeCtx.Provider value={{ dark, toggle: () => setDark(d => !d) }}>{children}</ThemeCtx.Provider>;
}

// ── Nav ───────────────────────────────────────────────────────────────────────
type Page = "dashboard" | "calendar" | "timer" | "puzzles" | "tips";
const NAV: { id: Page; label: string; icon: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: "⊞" },
  { id: "calendar",  label: "Calendar",  icon: "📅" },
  { id: "timer",     label: "Timers",    icon: "⏱" },
  { id: "puzzles",   label: "Puzzles",   icon: "🧩" },
  { id: "tips",      label: "Tips",      icon: "💡" },
];

// ── App ───────────────────────────────────────────────────────────────────────
function AppContent() {
  const { dark, toggle } = useTheme();
  const [page, setPage]       = useState<Page>("dashboard");
  const [profiles, setProfiles] = useState<UserProfile[]>(() => loadProfiles());
  const [activeId, setActiveId] = useState<string>(() => {
    const id  = getActiveUserId();
    const all = loadProfiles();
    return all.find(p => p.id === id) ? id : all[0]?.id ?? "user_1";
  });
  const [showPanel, setShowPanel]     = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId]     = useState<string | null>(null);

  const activeProfile = profiles.find(p => p.id === activeId) ?? profiles[0];
  const refresh = () => setProfiles(loadProfiles());

  function switchUser(id: string) { setActiveId(id); setActiveUserId(id); setShowPanel(false); }
  function handleAdd(name: string, avatar: string, dt: DinnerTime)  { createProfile(name, avatar, dt); refresh(); setShowAddForm(false); }
  function handleUpdate(id: string, name: string, avatar: string, dt: DinnerTime) { updateProfile(id, { name, avatar, dinnerTime: dt }); refresh(); setEditingId(null); }
  function handleDelete(id: string) {
    if (profiles.length <= 1) return;
    deleteProfile(id);
    const rem = loadProfiles();
    if (activeId === id) switchUser(rem[0].id);
    refresh();
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">

      {/* Sidebar */}
      <aside className="w-[64px] md:w-56 flex flex-col bg-sidebar border-r border-sidebar-border flex-shrink-0 h-full">

        {/* Logo */}
        <div className="flex items-center gap-3 px-3 md:px-4 py-5 border-b border-sidebar-border">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary/30">
            <span className="text-primary-foreground font-display font-extrabold text-sm">S</span>
          </div>
          <span className="hidden md:block font-display font-extrabold text-base text-foreground">StudySync</span>
        </div>

        {/* User card */}
        <button onClick={() => { setShowPanel(v=>!v); setShowAddForm(false); setEditingId(null); }}
          className="flex items-center gap-2.5 mx-2 my-3 px-2 md:px-3 py-2.5 rounded-xl hover:bg-sidebar-accent/50 border border-sidebar-border transition-all group">
          <div className="w-8 h-8 rounded-full bg-primary/70 flex items-center justify-center text-primary-foreground text-base font-bold flex-shrink-0">
            {activeProfile?.avatar ?? "U"}
          </div>
          <div className="hidden md:block flex-1 min-w-0 text-left">
            <p className="text-sm font-bold text-sidebar-foreground truncate">{activeProfile?.name ?? "User"}</p>
            <p className="text-xs text-muted-foreground truncate">Dinner {formatDinnerTime(activeProfile?.dinnerTime ?? DEFAULT_DINNER_TIME).split("–")[0].trim()}</p>
          </div>
          <svg className="hidden md:block w-4 h-4 text-muted-foreground flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd"/>
          </svg>
        </button>

        {/* Nav */}
        <nav className="flex flex-col gap-1 px-2 py-1 flex-1">
          {NAV.map(n => {
            const active = page === n.id;
            return (
              <button key={n.id} onClick={() => setPage(n.id)}
                className={`flex items-center gap-3 px-2 md:px-3 py-3 rounded-xl text-sm font-semibold transition-all w-full text-left ${active ? "bg-primary text-primary-foreground shadow-md shadow-primary/25" : "text-sidebar-foreground hover:bg-sidebar-accent/50"}`}>
                <span className="text-base leading-none w-5 text-center flex-shrink-0">{n.icon}</span>
                <span className="hidden md:block">{n.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Theme toggle */}
        <div className="px-2 pb-4 pt-2 border-t border-sidebar-border">
          <button onClick={toggle} className="flex items-center gap-3 px-2 md:px-3 py-2.5 rounded-xl text-sm font-semibold text-sidebar-foreground hover:bg-sidebar-accent/50 transition-all w-full">
            <span className="text-base leading-none w-5 text-center flex-shrink-0">{dark ? "☀️" : "🌙"}</span>
            <span className="hidden md:block">{dark ? "Light mode" : "Dark mode"}</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto relative">
        {page === "dashboard" && activeProfile && <Dashboard profile={activeProfile} />}
        {page === "calendar"  && activeProfile && <CalendarPage profile={activeProfile} />}
        {page === "timer"     && <TimerPage />}
        {page === "puzzles"   && activeProfile && <PuzzlesPage profile={activeProfile} />}
        {page === "tips"      && <TipsPage />}
      </main>

      {/* User panel */}
      {showPanel && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={() => { setShowPanel(false); setShowAddForm(false); setEditingId(null); }} />
          <div className="fixed top-16 left-[72px] md:left-60 z-50 w-80 bg-card border border-card-border rounded-2xl shadow-2xl overflow-hidden slide-in">
            <div className="px-4 py-3 border-b bg-muted/20 flex items-center justify-between">
              <p className="font-display font-bold text-sm text-foreground">Members</p>
              <button onClick={() => { setShowAddForm(true); setEditingId(null); }}
                className="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-full font-bold hover:opacity-90">+ Add member</button>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {profiles.map(p => (
                editingId === p.id
                  ? <ProfileEditRow key={p.id} profile={p} onSave={(n,a,d)=>handleUpdate(p.id,n,a,d)} onCancel={()=>setEditingId(null)} />
                  : (
                    <div key={p.id} className={`flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors ${activeId===p.id?"bg-primary/8":""}`}>
                      <button onClick={()=>switchUser(p.id)} className="flex items-center gap-3 flex-1 min-w-0 text-left">
                        <div className="w-9 h-9 rounded-full bg-primary/60 flex items-center justify-center text-primary-foreground text-base font-bold flex-shrink-0">{p.avatar}</div>
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-foreground truncate">{p.name}</p>
                          <p className="text-xs text-muted-foreground">Dinner at {formatDinnerTime(p.dinnerTime)}</p>
                        </div>
                        {activeId===p.id && <span className="ml-auto text-primary text-sm font-bold flex-shrink-0">✓</span>}
                      </button>
                      <div className="flex gap-1 flex-shrink-0">
                        <button onClick={()=>{setEditingId(p.id);setShowAddForm(false);}} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground text-xs">✏️</button>
                        {profiles.length>1 && <button onClick={()=>handleDelete(p.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive text-xs">🗑️</button>}
                      </div>
                    </div>
                  )
              ))}
            </div>
            {showAddForm && <AddProfileForm onAdd={handleAdd} onCancel={()=>setShowAddForm(false)} />}
          </div>
        </>
      )}
    </div>
  );
}

// ── Profile forms ─────────────────────────────────────────────────────────────
function AddProfileForm({ onAdd, onCancel }: { onAdd:(n:string,a:string,d:DinnerTime)=>void; onCancel:()=>void }) {
  const [name,setName]   = useState("");
  const [avatar,setAvatar] = useState(AVATAR_OPTIONS[0]);
  const [dt,setDt]       = useState<DinnerTime>(DEFAULT_DINNER_TIME);
  return <ProfileFormFields title="New Member" name={name} setName={setName} avatar={avatar} setAvatar={setAvatar} dinnerTime={dt} setDinnerTime={setDt} onSubmit={()=>onAdd(name,avatar,dt)} onCancel={onCancel} submitLabel="Add Member" />;
}

function ProfileEditRow({ profile, onSave, onCancel }: { profile:UserProfile; onSave:(n:string,a:string,d:DinnerTime)=>void; onCancel:()=>void }) {
  const [name,setName]   = useState(profile.name);
  const [avatar,setAvatar] = useState(profile.avatar);
  const [dt,setDt]       = useState<DinnerTime>(profile.dinnerTime ?? DEFAULT_DINNER_TIME);
  return <ProfileFormFields title="Edit Member" name={name} setName={setName} avatar={avatar} setAvatar={setAvatar} dinnerTime={dt} setDinnerTime={setDt} onSubmit={()=>onSave(name,avatar,dt)} onCancel={onCancel} submitLabel="Save" />;
}

function ProfileFormFields({ title, name, setName, avatar, setAvatar, dinnerTime, setDinnerTime, onSubmit, onCancel, submitLabel }: {
  title:string; name:string; setName:(v:string)=>void;
  avatar:string; setAvatar:(v:string)=>void;
  dinnerTime:DinnerTime; setDinnerTime:(v:DinnerTime)=>void;
  onSubmit:()=>void; onCancel:()=>void; submitLabel:string;
}) {
  return (
    <div className="border-t bg-muted/10 p-4 space-y-3">
      <p className="font-display font-bold text-sm text-foreground">{title}</p>

      <input className="w-full border border-border rounded-xl px-3 py-2 text-sm bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
        placeholder="Name" value={name} onChange={e=>setName(e.target.value)} maxLength={24} />

      {/* Avatar picker */}
      <div>
        <p className="text-xs text-muted-foreground mb-1.5 font-semibold">Avatar</p>
        <div className="flex flex-wrap gap-1.5">
          {AVATAR_OPTIONS.map(a => (
            <button key={a} onClick={()=>setAvatar(a)} className={`text-xl w-9 h-9 rounded-lg flex items-center justify-center transition-all ${avatar===a?"bg-primary/25 ring-2 ring-primary":"hover:bg-muted"}`}>{a}</button>
          ))}
        </div>
      </div>

      {/* Dinner time — free time picker */}
      <div>
        <p className="text-xs text-muted-foreground mb-1.5 font-semibold">Dinner time</p>
        <div className="flex items-center gap-3">
          <input
            type="time"
            value={dinnerTime}
            onChange={e => setDinnerTime(e.target.value)}
            className="flex-1 border border-border rounded-xl px-3 py-2 text-sm bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 [color-scheme:dark]"
          />
          <span className="text-xs text-muted-foreground">= 1 hour dinner</span>
        </div>
        <p className="text-xs text-muted-foreground mt-1.5">
          Schedule adjusts automatically around your chosen time
        </p>
      </div>

      <div className="flex gap-2 pt-1">
        <button onClick={onSubmit} disabled={!name.trim()} className="flex-1 bg-primary text-primary-foreground py-2.5 rounded-xl text-sm font-bold hover:opacity-90 disabled:opacity-40">{submitLabel}</button>
        <button onClick={onCancel} className="px-4 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:bg-muted">Cancel</button>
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
