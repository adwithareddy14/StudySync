import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import type { UserProfile, Task } from "@/lib/data";
import { getTodayQuote, getDailyTip, getLevel } from "@/lib/data";
import { getUserStats, loadTasks, completeTask } from "@/lib/storage";

interface Props { profile: UserProfile; onNavigate: (p: any) => void; }

function useLiveClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(()=>setNow(new Date()),1000); return ()=>clearInterval(t); }, []);
  return now;
}

const stagger = {
  container: { hidden:{}, show:{ transition:{ staggerChildren:0.07 } } },
  item:       { hidden:{opacity:0,y:18}, show:{opacity:1,y:0,transition:{ease:"easeOut",duration:0.35}} },
};

export default function Dashboard({ profile, onNavigate }: Props) {
  const now   = useLiveClock();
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

  const lv         = getLevel(stats.xp);
  const allTasks   = loadTasks(profile.id);
  const todayStr   = new Date().toISOString().slice(0,10);
  const todayDone  = allTasks.filter(t=>t.completed && t.completedAt?.startsWith(todayStr)).length;
  const todayTotal = allTasks.filter(t=>t.createdAt.startsWith(todayStr)||t.completedAt?.startsWith(todayStr)).length;
  const todayPct   = todayTotal>0 ? Math.round(todayDone/todayTotal*100) : 0;

  const timeStr = now.toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:true});
  const dateStr = now.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"});
  const mm = Math.floor(timerSec/60); const ss = timerSec%60;
  const timerPct = Math.round(((25*60-timerSec)/(25*60))*100);

  function handleComplete(taskId: string) {
    completeTask(profile.id, taskId);
    setTasks(loadTasks(profile.id).filter(t=>!t.completed));
    setStats(getUserStats(profile.id));
    toast.success("+10 XP earned! 🎯");
  }

  const hour = now.getHours();
  const greeting = hour<12 ? "Good morning" : hour<17 ? "Good afternoon" : "Good evening";

  return (
    <div className="flex flex-col h-full relative overflow-hidden">
      {/* Ambient gradient blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="blob-1 absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-[0.04]"
          style={{background:"radial-gradient(circle,#7c3aed,transparent)"}}/>
        <div className="blob-2 absolute -bottom-32 -right-16 w-80 h-80 rounded-full opacity-[0.04]"
          style={{background:"radial-gradient(circle,#3b82f6,transparent)"}}/>
        <div className="blob-3 absolute top-1/2 left-1/2 w-64 h-64 rounded-full opacity-[0.025]"
          style={{background:"radial-gradient(circle,#22c55e,transparent)"}}/>
      </div>

      {/* Top bar */}
      <div className="flex items-start justify-between px-8 py-4 border-b border-border flex-shrink-0 relative z-10">
        <div>
          <p className="text-muted-foreground text-sm italic max-w-xs">"{quote.text}"</p>
          <p className="text-muted-foreground text-xs mt-0.5">— {quote.author}</p>
        </div>
        <div className="text-right flex-shrink-0 ml-6">
          <p className="text-foreground font-display font-bold text-lg tabular-nums">{timeStr}</p>
          <p className="text-muted-foreground text-xs">{dateStr}</p>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6 relative z-10">

        {/* Hero greeting */}
        <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}}>
          <h1 className="text-2xl font-display font-bold text-foreground">
            {greeting}, <span className="text-primary">{profile.name.split(" ")[0]}</span> {profile.avatar}
          </h1>
          <p className="text-muted-foreground text-sm">
            {todayPct > 0
              ? `You're ${todayPct}% through today's tasks. Keep the momentum!`
              : "Your command center for today. Let's make it count."}
          </p>
        </motion.div>

        {/* Stats row */}
        <motion.div variants={stagger.container} initial="hidden" animate="show"
          className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label:"STREAK",  value:stats.streak, sub:"day streak", icon:"🔥", color:"text-orange-400", bg:"bg-orange-500/10" },
            { label:"LEVEL",   value:lv.level,     sub:`${stats.xp} XP`,       icon:"🏆", color:"text-yellow-400", bg:"bg-yellow-500/10" },
            { label:"TODAY",   value:`${todayPct}%`,sub:"tasks done",           icon:"⚡", color:"text-primary",    bg:"bg-primary/10" },
            { label:"TO LEVEL", value:lv.needed-lv.current, sub:"XP needed",   icon:"🌟", color:"text-violet-400", bg:"bg-violet-500/10" },
          ].map(s=>(
            <motion.div key={s.label} variants={stagger.item}
              className="bg-card border border-card-border rounded-2xl p-4 card-hover cursor-default">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-muted-foreground tracking-widest">{s.label}</span>
                <span className={`w-7 h-7 rounded-lg ${s.bg} flex items-center justify-center text-sm`}>{s.icon}</span>
              </div>
              <p className={`text-2xl font-display font-extrabold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.sub}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Level progress */}
        <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.2}}
          className="bg-card border border-card-border rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-bold text-foreground">Level {lv.level} → Level {lv.level+1}</span>
            <span className="text-xs text-muted-foreground">{lv.current} / {lv.needed} XP</span>
          </div>
          <div className="h-2.5 bg-muted rounded-full overflow-hidden">
            <motion.div className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
              initial={{width:0}} animate={{width:`${lv.progress}%`}} transition={{duration:1,ease:"easeOut",delay:0.3}}/>
          </div>
        </motion.div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left: Current Task */}
          <motion.div initial={{opacity:0,x:-16}} animate={{opacity:1,x:0}} transition={{delay:0.25}}
            className="bg-card border border-card-border rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-primary/15 flex items-center justify-center">
                  <svg className="w-3.5 h-3.5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="10"/></svg>
                </div>
                <span className="font-bold text-sm text-foreground">Current Tasks</span>
              </div>
              {tasks.length > 0 && (
                <span className="text-xs bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full">{tasks.length}</span>
              )}
            </div>
            {tasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="text-3xl mb-2">✅</div>
                <p className="text-muted-foreground text-sm font-medium">All clear!</p>
                <p className="text-muted-foreground text-xs">Add tasks to see them here.</p>
                <button onClick={()=>onNavigate("tasks")} className="mt-2 text-primary text-xs font-semibold hover:underline">+ Add task</button>
              </div>
            ) : tasks.slice(0,3).map(t=>(
              <div key={t.id} className="flex items-center gap-3 p-3 bg-muted/20 rounded-xl group hover:bg-muted/30 transition-colors">
                <button onClick={()=>handleComplete(t.id)}
                  className="w-5 h-5 rounded-full border-2 border-primary/40 hover:border-primary flex-shrink-0 flex items-center justify-center transition-colors group-hover:border-primary">
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{t.title}</p>
                  <p className="text-xs text-muted-foreground">{t.category} · {t.priority}</p>
                </div>
                <span className="text-xs text-primary font-bold">+10 XP</span>
              </div>
            ))}
            {tasks.length > 3 && (
              <button onClick={()=>onNavigate("tasks")} className="text-xs text-primary hover:underline font-semibold">View all {tasks.length} tasks →</button>
            )}
          </motion.div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Daily Tip */}
            <motion.div initial={{opacity:0,x:16}} animate={{opacity:1,x:0}} transition={{delay:0.3}}
              className="bg-card border border-card-border rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-lg bg-amber-500/15 flex items-center justify-center text-sm">💡</div>
                <span className="font-bold text-sm text-foreground">Daily Tip</span>
              </div>
              <p className="text-sm text-foreground leading-relaxed">{tip.text}</p>
              <span className="inline-block mt-2 text-xs bg-primary/15 text-primary px-2 py-0.5 rounded-full font-semibold">{tip.category}</span>
            </motion.div>

            {/* Quick Focus */}
            <motion.div initial={{opacity:0,x:16}} animate={{opacity:1,x:0}} transition={{delay:0.35}}
              className="bg-card border border-card-border rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-primary/15 flex items-center justify-center">⏳</div>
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
                  className="btn-gradient flex items-center gap-2 text-xs px-5 py-2">
                  {running
                    ? <><svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>Pause</>
                    : <><svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>Start</>}
                </button>
                <button onClick={()=>{setRunning(false);setTimerSec(25*60);setTimerDone(false);}}
                  className="w-8 h-8 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center text-muted-foreground">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                </button>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1"><span>Progress</span><span>{timerPct}%</span></div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-1000" style={{width:`${timerPct}%`}}/>
                </div>
              </div>
            </motion.div>

            {/* Full Focus Room link */}
            <motion.button initial={{opacity:0,x:16}} animate={{opacity:1,x:0}} transition={{delay:0.4}}
              onClick={()=>onNavigate("focus")}
              className="w-full bg-card border border-card-border rounded-2xl p-4 text-left hover:border-primary/40 transition-all card-hover group">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-xl flex-shrink-0">🎧</div>
                <div className="flex-1">
                  <p className="font-bold text-sm text-foreground">Full Focus Room</p>
                  <p className="text-xs text-muted-foreground">Ambient sounds, custom timer & more</p>
                </div>
                <svg className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
              </div>
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
