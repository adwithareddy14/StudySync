import { useState, useEffect } from "react";
import type { UserProfile } from "@/lib/data";
import { getTodayQuote, getDailyTip, getLevel } from "@/lib/data";
import { getUserStats, loadTasks, completeTask } from "@/lib/storage";
import type { Task } from "@/lib/data";

interface Props { profile: UserProfile; onNavigate: (p: any) => void; }

function useLiveClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(()=>setNow(new Date()),1000); return ()=>clearInterval(t); }, []);
  return now;
}

export default function Dashboard({ profile, onNavigate }: Props) {
  const now = useLiveClock();
  const quote = getTodayQuote();
  const tip   = getDailyTip();
  const [stats, setStats]       = useState(() => getUserStats(profile.id));
  const [tasks, setTasks]       = useState<Task[]>(() => loadTasks(profile.id).filter(t=>!t.completed));
  const [timerSec, setTimerSec] = useState(25*60);
  const [running, setRunning]   = useState(false);
  const [timerDone, setTimerDone] = useState(false);

  useEffect(() => { setStats(getUserStats(profile.id)); setTasks(loadTasks(profile.id).filter(t=>!t.completed)); }, [profile.id]);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(()=>{
      setTimerSec(s=>{ if(s<=1){ clearInterval(t); setRunning(false); setTimerDone(true); return 0; } return s-1; });
    },1000);
    return ()=>clearInterval(t);
  }, [running]);

  const lv = getLevel(stats.xp);
  const todayDone = loadTasks(profile.id).filter(t=>t.completed && t.completedAt?.startsWith(new Date().toISOString().slice(0,10))).length;
  const todayTotal = loadTasks(profile.id).filter(t=>t.createdAt.startsWith(new Date().toISOString().slice(0,10))||t.completedAt?.startsWith(new Date().toISOString().slice(0,10))).length;
  const todayPct = todayTotal > 0 ? Math.round(todayDone/todayTotal*100) : 0;
  const xpNext = lv.needed - lv.current;

  const timeStr = now.toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:true});
  const dateStr = now.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"});
  const mm = Math.floor(timerSec/60); const ss = timerSec%60;
  const timerPct = Math.round(((25*60-timerSec)/(25*60))*100);

  function handleComplete(taskId: string) {
    completeTask(profile.id, taskId);
    setTasks(loadTasks(profile.id).filter(t=>!t.completed));
    setStats(getUserStats(profile.id));
  }

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="flex items-start justify-between px-8 py-4 border-b border-border flex-shrink-0">
        <div>
          <p className="text-muted-foreground text-sm italic">"{quote.text}"</p>
          <p className="text-muted-foreground text-xs mt-0.5">— {quote.author}</p>
        </div>
        <div className="text-right flex-shrink-0 ml-6">
          <p className="text-foreground font-display font-bold text-lg tabular-nums">{timeStr}</p>
          <p className="text-muted-foreground text-xs">{dateStr}</p>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm">Your command center for today.</p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label:"STREAK",  value:stats.streak, sub:"days",         icon:<span className="text-orange-400">🔥</span> },
            { label:"LEVEL",   value:lv.level,     sub:`${stats.xp} XP total`, icon:<span className="text-yellow-400">🏆</span> },
            { label:"TODAY",   value:`${todayPct}%`,sub:"done today",  icon:<span className="text-primary">⭐</span> },
            { label:"XP NEXT", value:xpNext,       sub:"XP to level up",icon:<span className="text-violet-400">⭐</span> },
          ].map((s,i)=>(
            <div key={i} className="bg-card border border-card-border rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-muted-foreground tracking-widest">{s.label}</span>
                {s.icon}
              </div>
              <p className="text-2xl font-display font-extrabold text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.sub}</p>
            </div>
          ))}
        </div>

        {/* Level progress */}
        <div className="bg-card border border-card-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-bold text-foreground">Level {lv.level} Progress</span>
            <span className="text-xs text-muted-foreground">{lv.current} / {lv.needed} XP</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all duration-700" style={{width:`${lv.progress}%`}} />
          </div>
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left: Current Task */}
          <div className="bg-card border border-card-border rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10"/></svg>
              <span className="font-bold text-sm text-foreground">Current Task</span>
            </div>
            {tasks.length === 0
              ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <svg className="w-10 h-10 text-muted-foreground/40 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  <p className="text-muted-foreground text-sm">No pending tasks. Add some in Tasks.</p>
                </div>
              )
              : tasks.slice(0,3).map(t=>(
                <div key={t.id} className="flex items-center gap-3 p-3 bg-muted/20 rounded-lg">
                  <button onClick={()=>handleComplete(t.id)} className="w-5 h-5 rounded-full border-2 border-primary/50 hover:border-primary flex items-center justify-center flex-shrink-0 transition-colors">
                    <span className="sr-only">Complete</span>
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{t.title}</p>
                    <p className="text-xs text-muted-foreground">{t.category} · {t.priority} priority</p>
                  </div>
                  <span className="text-xs text-primary font-bold">+{10} XP</span>
                </div>
              ))
            }
            {tasks.length > 3 && (
              <button onClick={()=>onNavigate("tasks")} className="text-xs text-primary hover:underline font-semibold">View all {tasks.length} tasks →</button>
            )}
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Daily Tip */}
            <div className="bg-card border border-card-border rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10"/><path strokeLinecap="round" d="M12 16v-4M12 8h.01"/></svg>
                <span className="font-bold text-sm text-foreground">Daily Tip</span>
              </div>
              <p className="text-sm text-foreground">{tip.text}</p>
              <span className="inline-block mt-2 text-xs bg-primary/15 text-primary px-2 py-0.5 rounded-full font-semibold">{tip.category}</span>
            </div>

            {/* Quick Focus */}
            <div className="bg-card border border-card-border rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10"/><path strokeLinecap="round" d="M12 6v6l4 2"/></svg>
                <div>
                  <span className="font-bold text-sm text-foreground">Quick Focus</span>
                  <p className="text-xs text-muted-foreground">25-minute Pomodoro</p>
                </div>
              </div>
              <p className="text-4xl font-display font-extrabold text-foreground text-center tabular-nums my-2">
                {String(mm).padStart(2,"0")}:{String(ss).padStart(2,"0")}
              </p>
              {timerDone && <p className="text-center text-xs text-green-400 font-bold mb-2">Session complete! +15 XP 🎉</p>}
              <div className="flex items-center justify-center gap-2 mb-3">
                <button onClick={()=>{setRunning(r=>!r);setTimerDone(false);}}
                  className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2 rounded-full text-sm font-bold hover:opacity-90 transition-opacity">
                  {running
                    ? <><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>Pause</>
                    : <><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>Start</>
                  }
                </button>
                <button onClick={()=>{setRunning(false);setTimerSec(25*60);setTimerDone(false);}} className="w-8 h-8 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center text-muted-foreground">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                </button>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1"><span>Progress</span><span>{timerPct}%</span></div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{width:`${timerPct}%`}} />
                </div>
              </div>
            </div>

            {/* Full Focus Room link */}
            <button onClick={()=>onNavigate("focus")} className="w-full bg-card border border-card-border rounded-xl p-4 text-left hover:border-primary/40 transition-colors group">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10"/><path strokeLinecap="round" d="M12 6v6l4 2"/></svg>
                <div className="flex-1">
                  <p className="font-bold text-sm text-foreground">Full Focus Room</p>
                  <p className="text-xs text-muted-foreground">Ambient sounds, timers & more</p>
                </div>
                <svg className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
