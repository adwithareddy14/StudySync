import { useState, useEffect, createContext, useContext } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { loadProfiles, createProfile, updateProfile, deleteProfile, getActiveUserId, setActiveUserId } from "@/lib/storage";
import type { UserProfile, DinnerTime } from "@/lib/data";
import { AVATAR_OPTIONS, DEFAULT_DINNER_TIME, formatDinnerTime } from "@/lib/data";
import Dashboard from "@/pages/Dashboard";
import TasksPage from "@/pages/TasksPage";
import GoalsPage from "@/pages/GoalsPage";
import SchedulePage from "@/pages/SchedulePage";
import AnalyticsPage from "@/pages/AnalyticsPage";
import PuzzlesPage from "@/pages/PuzzlesPage";
import FocusPage from "@/pages/FocusPage";
import SettingsPage from "@/pages/SettingsPage";

const queryClient = new QueryClient();

const ThemeCtx = createContext<{ dark:boolean; toggle:()=>void }>({ dark:true, toggle:()=>{} });
export const useTheme = () => useContext(ThemeCtx);

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(() => localStorage.getItem("zs_theme") !== "light");
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("zs_theme", dark ? "dark" : "light");
  }, [dark]);
  return <ThemeCtx.Provider value={{ dark, toggle:()=>setDark(d=>!d) }}>{children}</ThemeCtx.Provider>;
}

type Page = "dashboard"|"tasks"|"goals"|"schedule"|"analytics"|"puzzles"|"focus"|"settings";

const NAV_MAIN: { id:Page; label:string; icon:React.ReactNode }[] = [
  { id:"dashboard", label:"Dashboard", icon:<DashIcon/> },
  { id:"tasks",     label:"Tasks",     icon:<TaskIcon/> },
  { id:"goals",     label:"Goals",     icon:<GoalIcon/> },
  { id:"schedule",  label:"Schedule",  icon:<CalIcon/> },
  { id:"analytics", label:"Analytics", icon:<ChartIcon/> },
  { id:"puzzles",   label:"Puzzles",   icon:<PuzzleIcon/> },
  { id:"focus",     label:"Focus",     icon:<ClockIcon/> },
];

function AppContent() {
  const { dark, toggle } = useTheme();
  const [page, setPage] = useState<Page>("dashboard");
  const [profiles, setProfiles] = useState<UserProfile[]>(() => loadProfiles());
  const [activeId, setActiveId] = useState<string>(() => {
    const id = getActiveUserId(); const all = loadProfiles();
    return all.find(p=>p.id===id) ? id : all[0]?.id ?? "user_1";
  });
  const [showPanel, setShowPanel] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string|null>(null);

  const activeProfile = profiles.find(p=>p.id===activeId) ?? profiles[0];
  const refresh = () => setProfiles(loadProfiles());

  function switchUser(id: string) { setActiveId(id); setActiveUserId(id); setShowPanel(false); }
  function handleAdd(n:string,a:string,d:DinnerTime) { createProfile(n,a,d); refresh(); setShowAdd(false); }
  function handleUpdate(id:string,n:string,a:string,d:DinnerTime) { updateProfile(id,{name:n,avatar:a,dinnerTime:d}); refresh(); setEditId(null); }
  function handleDelete(id:string) {
    if(profiles.length<=1) return; deleteProfile(id);
    const rem=loadProfiles(); if(activeId===id) switchUser(rem[0].id); refresh();
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[60px] md:w-[155px] flex flex-col bg-sidebar border-r border-sidebar-border flex-shrink-0 h-full">
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-3 py-4 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary/30">
            <span className="text-white font-display font-extrabold text-sm">S</span>
          </div>
          <span className="hidden md:block font-display font-bold text-sm text-foreground">StudySync</span>
        </div>

        {/* Main nav */}
        <nav className="flex flex-col gap-0.5 px-2 pt-2 flex-1">
          {NAV_MAIN.map(n => {
            const active = page===n.id;
            return (
              <button key={n.id} onClick={()=>setPage(n.id)}
                className={`flex items-center gap-3 px-2 md:px-3 py-2.5 rounded-lg text-sm font-medium transition-all w-full text-left ${active?"bg-primary/20 text-primary":"text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"}`}>
                <span className={`flex-shrink-0 ${active?"text-primary":"text-muted-foreground"}`}>{n.icon}</span>
                <span className="hidden md:block">{n.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="px-2 pb-4 pt-2 space-y-0.5 border-t border-sidebar-border flex-shrink-0">
          <button onClick={()=>setPage("settings")}
            className={`flex items-center gap-3 px-2 md:px-3 py-2.5 rounded-lg text-sm font-medium transition-all w-full text-left ${page==="settings"?"bg-primary/20 text-primary":"text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"}`}>
            <GearIcon/><span className="hidden md:block">Settings</span>
          </button>
          <button onClick={()=>{setShowPanel(v=>!v); setShowAdd(false); setEditId(null);}}
            className="flex items-center gap-3 px-2 md:px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-all w-full text-left">
            <UserIcon/><span className="hidden md:block truncate">{activeProfile?.name ?? "User"}</span>
          </button>
          <button onClick={toggle}
            className="flex items-center gap-3 px-2 md:px-3 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:bg-sidebar-accent/50 transition-all w-full text-left">
            <span className="text-sm">{dark?"☀️":"🌙"}</span>
            <span className="hidden md:block">{dark?"Light":"Dark"}</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto relative">
        {page==="dashboard"  && activeProfile && <Dashboard  profile={activeProfile} onNavigate={setPage} />}
        {page==="tasks"      && activeProfile && <TasksPage   profile={activeProfile} />}
        {page==="goals"      && activeProfile && <GoalsPage   profile={activeProfile} />}
        {page==="schedule"   && activeProfile && <SchedulePage profile={activeProfile} />}
        {page==="analytics"  && activeProfile && <AnalyticsPage profile={activeProfile} />}
        {page==="puzzles"    && activeProfile && <PuzzlesPage profile={activeProfile} />}
        {page==="focus"      && <FocusPage />}
        {page==="settings"   && <SettingsPage profile={activeProfile} profiles={profiles} onSwitch={switchUser} onAdd={handleAdd} onUpdate={handleUpdate} onDelete={handleDelete} />}
      </main>

      {/* User switcher panel */}
      {showPanel && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={()=>{setShowPanel(false);setShowAdd(false);setEditId(null);}} />
          <div className="fixed bottom-16 left-[68px] md:left-[163px] z-50 w-72 bg-card border border-card-border rounded-xl shadow-2xl overflow-hidden slide-in">
            <div className="px-4 py-3 border-b bg-muted/20 flex items-center justify-between">
              <p className="font-bold text-sm text-foreground">Switch Member</p>
              <button onClick={()=>{setShowAdd(true);setEditId(null);}} className="text-xs bg-primary text-primary-foreground px-2.5 py-1 rounded-full font-bold hover:opacity-90">+ Add</button>
            </div>
            <div className="max-h-56 overflow-y-auto">
              {profiles.map(p=>(
                editId===p.id
                  ? <InlineEditRow key={p.id} profile={p} onSave={(n,a,d)=>handleUpdate(p.id,n,a,d)} onCancel={()=>setEditId(null)} />
                  : (
                    <div key={p.id} className={`flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors ${activeId===p.id?"bg-primary/8":""}`}>
                      <button onClick={()=>switchUser(p.id)} className="flex items-center gap-3 flex-1 min-w-0 text-left">
                        <span className="text-xl">{p.avatar}</span>
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-foreground truncate">{p.name}</p>
                          <p className="text-xs text-muted-foreground">Dinner {p.dinnerTime}</p>
                        </div>
                        {activeId===p.id && <span className="ml-auto text-primary font-bold text-xs flex-shrink-0">✓</span>}
                      </button>
                      <button onClick={()=>{setEditId(p.id);setShowAdd(false);}} className="text-muted-foreground hover:text-foreground text-xs p-1">✏️</button>
                      {profiles.length>1 && <button onClick={()=>handleDelete(p.id)} className="text-destructive hover:text-red-400 text-xs p-1">🗑️</button>}
                    </div>
                  )
              ))}
            </div>
            {showAdd && <AddForm onAdd={handleAdd} onCancel={()=>setShowAdd(false)} />}
          </div>
        </>
      )}
    </div>
  );
}

// ── Profile forms ─────────────────────────────────────────────────────────────
function AddForm({ onAdd, onCancel }: { onAdd:(n:string,a:string,d:DinnerTime)=>void; onCancel:()=>void }) {
  const [n,setN]=useState(""); const [a,setA]=useState(AVATAR_OPTIONS[0]); const [d,setD]=useState<DinnerTime>(DEFAULT_DINNER_TIME);
  return <FormFields title="New Member" name={n} setName={setN} avatar={a} setAvatar={setA} dt={d} setDt={setD} onSubmit={()=>onAdd(n,a,d)} onCancel={onCancel} submitLabel="Add" />;
}
function InlineEditRow({ profile,onSave,onCancel }:{profile:UserProfile;onSave:(n:string,a:string,d:DinnerTime)=>void;onCancel:()=>void}) {
  const [n,setN]=useState(profile.name); const [a,setA]=useState(profile.avatar); const [d,setD]=useState<DinnerTime>(profile.dinnerTime??DEFAULT_DINNER_TIME);
  return <FormFields title="Edit" name={n} setName={setN} avatar={a} setAvatar={setA} dt={d} setDt={setD} onSubmit={()=>onSave(n,a,d)} onCancel={onCancel} submitLabel="Save" />;
}
function FormFields({title,name,setName,avatar,setAvatar,dt,setDt,onSubmit,onCancel,submitLabel}:{
  title:string;name:string;setName:(v:string)=>void;avatar:string;setAvatar:(v:string)=>void;dt:DinnerTime;setDt:(v:DinnerTime)=>void;onSubmit:()=>void;onCancel:()=>void;submitLabel:string;
}) {
  return (
    <div className="border-t bg-muted/10 p-3 space-y-2.5">
      <p className="font-bold text-sm text-foreground">{title}</p>
      <input className="w-full border border-border rounded-lg px-3 py-1.5 text-sm bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} maxLength={24} />
      <div className="flex flex-wrap gap-1">
        {AVATAR_OPTIONS.slice(0,10).map(av=>(
          <button key={av} onClick={()=>setAvatar(av)} className={`text-lg w-8 h-8 rounded-md flex items-center justify-center ${avatar===av?"bg-primary/25 ring-2 ring-primary":"hover:bg-muted"}`}>{av}</button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">Dinner:</span>
        <input type="time" value={dt} onChange={e=>setDt(e.target.value)} className="flex-1 border border-border rounded-lg px-2 py-1 text-xs bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 [color-scheme:dark]" />
      </div>
      <div className="flex gap-2">
        <button onClick={onSubmit} disabled={!name.trim()} className="flex-1 bg-primary text-primary-foreground py-1.5 rounded-lg text-xs font-bold hover:opacity-90 disabled:opacity-40">{submitLabel}</button>
        <button onClick={onCancel} className="px-3 py-1.5 rounded-lg text-xs text-muted-foreground hover:bg-muted">Cancel</button>
      </div>
    </div>
  );
}

// ── SVG Icons ─────────────────────────────────────────────────────────────────
function DashIcon()   { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>; }
function TaskIcon()   { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>; }
function GoalIcon()   { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>; }
function CalIcon()    { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><rect x="3" y="4" width="18" height="18" rx="2"/><path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18"/></svg>; }
function ChartIcon()  { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M18 20V10m-6 10V4m-6 16v-6"/></svg>; }
function PuzzleIcon() { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M9 3.5A1.5 1.5 0 1112 3.5V5h3a2 2 0 012 2v3h1.5a1.5 1.5 0 110 3H17v3a2 2 0 01-2 2h-3v1.5a1.5 1.5 0 11-3 0V19H6a2 2 0 01-2-2v-3H2.5a1.5 1.5 0 110-3H4V7a2 2 0 012-2h3V3.5z"/></svg>; }
function ClockIcon()  { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><circle cx="12" cy="12" r="10"/><path strokeLinecap="round" d="M12 6v6l4 2"/></svg>; }
function GearIcon()   { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><circle cx="12" cy="12" r="3"/></svg>; }
function UserIcon()   { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>; }

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider><AppContent /></ThemeProvider>
    </QueryClientProvider>
  );
}
