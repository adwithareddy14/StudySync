import { useState, createContext, useContext } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { loadProfiles, updateProfile, deleteProfile, getSession, clearSession, purgeDefaultUsers } from "@/lib/storage";
import type { UserProfile } from "@/lib/data";
import LoginPage from "@/pages/LoginPage";
import Dashboard from "@/pages/Dashboard";
import TasksPage from "@/pages/TasksPage";
import GoalsPage from "@/pages/GoalsPage";
import HabitsPage from "@/pages/HabitsPage";
import SchedulePage from "@/pages/SchedulePage";
import AnalyticsPage from "@/pages/AnalyticsPage";
import PuzzlesPage from "@/pages/PuzzlesPage";
import FocusPage from "@/pages/FocusPage";
import SettingsPage from "@/pages/SettingsPage";

const queryClient = new QueryClient();

const ThemeCtx = createContext<{dark:boolean;toggle:()=>void}>({dark:true,toggle:()=>{}});
export const useTheme = () => useContext(ThemeCtx);

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(() => localStorage.getItem("zs_theme") !== "light");
  const toggle = () => setDark(d => {
    const next = !d;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("zs_theme", next ? "dark" : "light");
    return next;
  });
  if (typeof document !== "undefined") document.documentElement.classList.toggle("dark", dark);
  return <ThemeCtx.Provider value={{dark, toggle}}>{children}</ThemeCtx.Provider>;
}

type Page = "dashboard"|"tasks"|"goals"|"habits"|"schedule"|"analytics"|"puzzles"|"focus"|"settings";

const NAV_ITEMS: {id:Page;label:string;icon:React.ReactNode}[] = [
  {id:"dashboard", label:"Dashboard", icon:<DashIcon/>},
  {id:"tasks",     label:"Tasks",     icon:<TaskIcon/>},
  {id:"goals",     label:"Goals",     icon:<GoalIcon/>},
  {id:"habits",    label:"Habits",    icon:<HabitIcon/>},
  {id:"schedule",  label:"Schedule",  icon:<CalIcon/>},
  {id:"analytics", label:"Analytics", icon:<ChartIcon/>},
  {id:"puzzles",   label:"Puzzles",   icon:<PuzzleIcon/>},
  {id:"focus",     label:"Focus",     icon:<ClockIcon/>},
];

function resolveSession(): UserProfile | null {
  purgeDefaultUsers();
  const id = getSession();
  if (!id) return null;
  return loadProfiles().find(p => p.id === id) ?? null;
}

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: "easeOut" } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.18, ease: "easeIn" } },
};

function AppContent() {
  const {dark, toggle} = useTheme();
  const [user, setUser] = useState<UserProfile|null>(() => resolveSession());
  const [page, setPage] = useState<Page>("dashboard");

  function handleLogin(profile: UserProfile) { setUser(profile); setPage("dashboard"); }
  function handleLogout() { clearSession(); setUser(null); }

  function handleUpdate(name:string, avatar:string, password:string, grade:string, school:string) {
    if (!user) return;
    updateProfile(user.id, {name, avatar, password, grade, school});
    const updated = loadProfiles().find(p=>p.id===user.id);
    if (updated) setUser(updated);
  }

  function handleDelete() {
    if (!user) return;
    deleteProfile(user.id);
    handleLogout();
  }

  if (!user) return <LoginPage onLogin={handleLogin} />;

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Toaster position="top-right" richColors closeButton />

      {/* Sidebar */}
      <aside className="w-[58px] md:w-[158px] flex flex-col bg-sidebar border-r border-sidebar-border flex-shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-3 py-4">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary/30"
            style={{background:"linear-gradient(135deg,#7c3aed,#3b82f6)"}}>
            <span className="text-white font-display font-extrabold text-sm">S</span>
          </div>
          <span className="hidden md:block font-display font-bold text-sm text-foreground">StudySync</span>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-0.5 px-2 pt-1 flex-1 overflow-y-auto">
          {NAV_ITEMS.map(n => {
            const active = page === n.id;
            return (
              <button key={n.id} onClick={() => setPage(n.id)}
                className={`flex items-center gap-2.5 px-2 md:px-3 py-2.5 rounded-xl text-sm font-medium transition-all w-full text-left
                  ${active ? "bg-primary/20 text-primary shadow-sm" : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"}`}>
                <span className={`flex-shrink-0 ${active ? "text-primary" : ""}`}>{n.icon}</span>
                <span className="hidden md:block">{n.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="px-2 pb-4 pt-2 space-y-0.5 border-t border-sidebar-border">
          <button onClick={() => setPage("settings")}
            className={`flex items-center gap-2.5 px-2 md:px-3 py-2.5 rounded-xl text-sm font-medium transition-all w-full text-left
              ${page==="settings" ? "bg-primary/20 text-primary" : "text-muted-foreground hover:bg-sidebar-accent/50"}`}>
            <GearIcon/><span className="hidden md:block">Settings</span>
          </button>
          <button onClick={toggle}
            className="flex items-center gap-2.5 px-2 md:px-3 py-2 rounded-xl text-xs font-medium text-muted-foreground hover:bg-sidebar-accent/50 transition-all w-full text-left">
            <span className="text-sm">{dark ? "☀️" : "🌙"}</span>
            <span className="hidden md:block">{dark ? "Light" : "Dark"}</span>
          </button>
          <button onClick={handleLogout}
            className="flex items-center gap-2.5 px-2 md:px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:bg-red-500/10 hover:text-red-400 transition-all w-full text-left">
            <LogoutIcon/><span className="hidden md:block">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main with page transition */}
      <main className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div key={page} variants={pageVariants} initial="initial" animate="animate" exit="exit"
            className="h-full">
            {page==="dashboard"  && <Dashboard   profile={user} onNavigate={p=>setPage(p)}/>}
            {page==="tasks"      && <TasksPage    profile={user}/>}
            {page==="goals"      && <GoalsPage    profile={user}/>}
            {page==="habits"     && <HabitsPage   profile={user}/>}
            {page==="schedule"   && <SchedulePage  profile={user}/>}
            {page==="analytics"  && <AnalyticsPage profile={user}/>}
            {page==="puzzles"    && <PuzzlesPage   profile={user}/>}
            {page==="focus"      && <FocusPage     profile={user}/>}
            {page==="settings"   && <SettingsPage  profile={user} onUpdate={handleUpdate} onDelete={handleDelete} onLogout={handleLogout}/>}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function DashIcon()   { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>; }
function TaskIcon()   { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>; }
function GoalIcon()   { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>; }
function HabitIcon()  { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"/><path strokeLinecap="round" strokeLinejoin="round" d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z"/></svg>; }
function CalIcon()    { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><rect x="3" y="4" width="18" height="18" rx="2"/><path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18"/></svg>; }
function ChartIcon()  { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M18 20V10m-6 10V4m-6 16v-6"/></svg>; }
function PuzzleIcon() { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M9 3.5A1.5 1.5 0 1112 3.5V5h3a2 2 0 012 2v3h1.5a1.5 1.5 0 110 3H17v3a2 2 0 01-2 2h-3v1.5a1.5 1.5 0 11-3 0V19H6a2 2 0 01-2-2v-3H2.5a1.5 1.5 0 110-3H4V7a2 2 0 012-2h3V3.5z"/></svg>; }
function ClockIcon()  { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><circle cx="12" cy="12" r="10"/><path strokeLinecap="round" d="M12 6v6l4 2"/></svg>; }
function GearIcon()   { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><circle cx="12" cy="12" r="3"/></svg>; }
function LogoutIcon() { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>; }

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider><AppContent /></ThemeProvider>
    </QueryClientProvider>
  );
}
