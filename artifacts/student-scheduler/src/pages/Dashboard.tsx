import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import type { UserProfile, Task } from "@/lib/data";
import { getTodayQuote, getDailyTip, getLevel, getGradeLevel, GRADE_META } from "@/lib/data";
import { getUserStats, loadTasks, completeTask } from "@/lib/storage";

interface Props { profile: UserProfile; onNavigate: (p: string) => void; }

function useLiveClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(()=>setNow(new Date()),1000); return ()=>clearInterval(t); }, []);
  return now;
}

const stagger = {
  container: { hidden:{}, show:{ transition:{ staggerChildren:0.07 } } },
  item: { hidden:{opacity:0,y:18}, show:{opacity:1,y:0,transition:{ease:"easeOut",duration:0.35}} },
};

export default function Dashboard({ profile, onNavigate }: Props) {
  const now      = useLiveClock();
  const quote    = getTodayQuote();
  const tip      = getDailyTip();
  const grade    = getGradeLevel(profile.grade);
  const gradeMeta = GRADE_META[grade];

  const [stats, setStats]       = useState(() => getUserStats(profile.id));
  const [tasks, setTasks]       = useState<Task[]>(() => loadTasks(profile.id).filter(t=>!t.completed));
  const [timerSec, setTimerSec] = useState(25*60);
  const [running, setRunning]   = useState(false);
  const [timerDone, setTimerDone] = useState(false);

  useEffect(() => {
    setStats(getUserStats(profile.id));
    setTasks(loadTasks(profile.id).filter(t=>!t.completed));
  }, [profile.id]);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(()=>{
      setTimerSec(s=>{
        if(s<=1){ clearInterval(t); setRunning(false); setTimerDone(true); return 0; }
        return s-1;
      });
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
  const dateStr = now.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"});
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
      {/* Ambient blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="blob-1 absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full opacity-[0.05]"
          style={{background:"radial-gradient(circle,#7c3aed,transparent)"}}/>
        <div className="blob-2 absolute -bottom-40 -right-20 w-[450px] h-[450px] rounded-full opacity-[0.04]"
          style={{background:"radial-gradient(circle,#3b82f6,transparent)"}}/>
        <div className="blob-3 absolute top-1/2 right-1/4 w-[300px] h-[300px] rounded-full opacity-[0.03]"
          style={{background:"radial-gradient(circle,#22c55e,transparent)"}}/>
      </div>

      {/* Top bar */}
      <div className="flex items-center justify-between px-8 py-4 border-b border-border/50 flex-shrink-0 relative z-10 backdrop-blur-sm">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-lg flex-shrink-0">💬</span>
          <p className="text-muted-foreground text-xs italic truncate max-w-xs">"{quote.text}" — {quote.author}</p>
        </div>
        <div className="text-right flex-shrink-0 ml-4">
          <p className="text-foreground font-display font-bold text-base tabular-nums">{timeStr}</p>
          <p className="text-muted-foreground text-xs">{dateStr}</p>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6 relative z-10">

        {/* Hero greeting */}
        <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}}
          className="rounded-3xl p-6 relative overflow-hidden"
          style={{background:"linear-gradient(135deg,rgba(124,58,237,0.12),rgba(59,130,246,0.08))"}}>
          <div className="absolute inset-0 rounded-3xl border border-primary/10"/>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-muted-foreground text-xs font-semibold uppercase tracking-widest mb-1">
                {gradeMeta.emoji} {gradeMeta.label}
              </p>
              <h1 className="text-2xl font-display font-extrabold text-foreground leading-tight">
                {greeting},{" "}
                <span style={{background:"linear-gradient(135deg,#a78bfa,#60a5fa)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text"}}>
                  {profile.name.split(" ")[0]}
                </span>{" "}{profile.avatar}
              </h1>
              <p className="text-muted-foreground text-sm mt-1">{gradeMeta.greetingSuffix}</p>
              {profile.school && (
                <p className="text-xs text-muted-foreground/60 mt-0.5">📍 {profile.school}</p>
              )}
            </div>
            {todayTotal > 0 && (
              <div className="text-center flex-shrink-0 glass rounded-2xl px-4 py-3">
                <p className="text-3xl font-display font-extrabold" style={{background:"linear-gradient(135deg,#a78bfa,#60a5fa)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text"}}>
                  {todayPct}%
                </p>
                <p className="text-xs text-muted-foreground font-medium">today</p>
              </div>
            )}
          </div>
          {todayTotal > 0 && (
            <div className="mt-4">
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <motion.div className="h-full rounded-full"
                  style={{background:"linear-gradient(90deg,#7c3aed,#3b82f6)"}}
                  initial={{width:0}} animate={{width:`${todayPct}%`}} transition={{duration:1,ease:"easeOut",delay:0.3}}/>
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">{todayDone} of {todayTotal} tasks done today</p>
            </div>
          )}
        </motion.div>

        {/* Stats row */}
        <motion.div variants={stagger.container} initial="hidden" animate="show"
          className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label:"STREAK",   value:stats.streak, sub:"day streak",       icon:"🔥", grad:"from-orange-500/20 to-red-500/10",    text:"text-orange-400" },
            { label:"LEVEL",    value:lv.level,     sub:`${stats.xp} XP`,   icon:"🏆", grad:"from-yellow-500/20 to-amber-500/10",  text:"text-yellow-400" },
            { label:"TASKS",    value:tasks.length, sub:"still pending",    icon:"✅", grad:"from-primary/20 to-secondary/10",     text:"text-primary" },
            { label:"XP TO LV", value:lv.needed-lv.current, sub:"needed",   icon:"⭐", grad:"from-violet-500/20 to-purple-500/10", text:"text-violet-400" },
          ].map(s=>(
            <motion.div key={s.label} variants={stagger.item}
              className={`rounded-2xl p-4 card-hover cursor-default relative overflow-hidden border border-border/50 bg-gradient-to-br ${s.grad}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-muted-foreground tracking-widest">{s.label}</span>
                <span className="text-lg">{s.icon}</span>
              </div>
              <p className={`text-2xl font-display font-extrabold ${s.text}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Level XP bar */}
        <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.25}}
          className="bg-card border border-card-border rounded-2xl p-4 shadow-sm shadow-black/5">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm"
                style={{background:"linear-gradient(135deg,#7c3aed,#3b82f6)"}}>
                <span className="text-white font-bold text-xs">{lv.level}</span>
              </div>
              <span className="text-sm font-bold text-foreground">Level {lv.level} → {lv.level+1}</span>
            </div>
            <span className="text-xs text-muted-foreground">{lv.current} / {lv.needed} XP</span>
          </div>
          <div className="h-2.5 bg-muted/60 rounded-full overflow-hidden">
            <motion.div className="h-full rounded-full"
              style={{background:"linear-gradient(90deg,#7c3aed,#3b82f6)"}}
              initial={{width:0}} animate={{width:`${lv.progress}%`}} transition={{duration:1,ease:"easeOut",delay:0.4}}/>
          </div>
          <div className="flex justify-between mt-1.5">
            <p className="text-xs text-muted-foreground">{lv.needed-lv.current} XP until next level</p>
            <p className="text-xs text-primary font-semibold">{lv.progress}%</p>
          </div>
        </motion.div>

        {/* Two-col layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Left: Pending Tasks */}
          <motion.div initial={{opacity:0,x:-16}} animate={{opacity:1,x:0}} transition={{delay:0.3}}
            className="bg-card border border-card-border rounded-2xl p-5 shadow-sm shadow-black/5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-primary/15 flex items-center justify-center">
                  <svg className="w-3.5 h-3.5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                </div>
                <span className="font-bold text-sm text-foreground">Pending Tasks</span>
              </div>
              {tasks.length > 0 && <span className="text-xs bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full">{tasks.length}</span>}
            </div>
            {tasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="w-14 h-14 rounded-2xl bg-green-500/10 flex items-center justify-center text-2xl mb-2">✅</div>
                <p className="text-muted-foreground text-sm font-medium">All clear — great work!</p>
                <button onClick={()=>onNavigate("tasks")} className="mt-2 text-primary text-xs font-bold hover:underline">+ Add new task</button>
              </div>
            ) : (
              <>
                {tasks.slice(0,4).map(t=>(
                  <div key={t.id} className="flex items-center gap-3 p-3 bg-muted/20 rounded-xl group hover:bg-muted/30 transition-all hover:shadow-sm">
                    <button onClick={()=>handleComplete(t.id)}
                      className="w-5 h-5 rounded-full border-2 border-primary/40 hover:border-primary flex-shrink-0 flex items-center justify-center transition-all group-hover:scale-110 group-hover:border-primary"/>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{t.title}</p>
                      <p className="text-xs text-muted-foreground">{t.category} · {t.priority} priority</p>
                    </div>
                    <span className="text-xs text-primary font-bold flex-shrink-0">+10 XP</span>
                  </div>
                ))}
                {tasks.length > 4 && (
                  <button onClick={()=>onNavigate("tasks")} className="text-xs text-primary hover:underline font-bold w-full text-center pt-1">
                    View all {tasks.length} tasks →
                  </button>
                )}
              </>
            )}
          </motion.div>

          {/* Right col */}
          <div className="space-y-4">
            {/* Grade-specific tip */}
            <motion.div initial={{opacity:0,x:16}} animate={{opacity:1,x:0}} transition={{delay:0.32}}
              className="rounded-2xl p-4 border border-border/50 relative overflow-hidden shadow-sm shadow-black/5"
              style={{background:"linear-gradient(135deg,rgba(124,58,237,0.07),rgba(59,130,246,0.05))"}}>
              <div className="absolute inset-0 rounded-2xl border border-primary/8"/>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-base">{gradeMeta.emoji}</span>
                <span className="font-bold text-xs text-muted-foreground uppercase tracking-widest">{gradeMeta.label} Tip</span>
              </div>
              <p className="text-sm text-foreground leading-relaxed font-medium">
                {gradeMeta.tips[new Date().getDay() % gradeMeta.tips.length]}
              </p>
              <div className="mt-2">
                <span className="text-xs bg-primary/15 text-primary px-2.5 py-0.5 rounded-full font-semibold">{gradeMeta.focus}</span>
              </div>
            </motion.div>

            {/* Daily Tip */}
            <motion.div initial={{opacity:0,x:16}} animate={{opacity:1,x:0}} transition={{delay:0.36}}
              className="bg-card border border-card-border rounded-2xl p-4 shadow-sm shadow-black/5">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-lg bg-amber-500/15 flex items-center justify-center text-sm">💡</div>
                <span className="font-bold text-xs text-muted-foreground uppercase tracking-widest">Daily Tip</span>
              </div>
              <p className="text-sm text-foreground leading-relaxed">{tip.text}</p>
              <span className="inline-block mt-2 text-xs bg-amber-500/10 text-amber-400 px-2.5 py-0.5 rounded-full font-semibold">{tip.category}</span>
            </motion.div>

            {/* Quick Focus Pomodoro */}
            <motion.div initial={{opacity:0,x:16}} animate={{opacity:1,x:0}} transition={{delay:0.4}}
              className="bg-card border border-card-border rounded-2xl p-5 shadow-sm shadow-black/5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-primary/15 flex items-center justify-center">⏳</div>
                <div>
                  <span className="font-bold text-sm text-foreground">Quick Pomodoro</span>
                  <p className="text-xs text-muted-foreground">25-minute deep focus</p>
                </div>
              </div>
              <p className="text-4xl font-display font-extrabold text-foreground text-center tabular-nums mb-1">
                {String(mm).padStart(2,"0")}:{String(ss).padStart(2,"0")}
              </p>
              {timerDone && <p className="text-center text-xs text-green-400 font-bold mb-2">Session complete! +15 XP 🎉</p>}
              <div className="h-1.5 bg-muted/60 rounded-full overflow-hidden mb-3">
                <div className="h-full rounded-full transition-all duration-1000"
                  style={{width:`${timerPct}%`,background:"linear-gradient(90deg,#7c3aed,#3b82f6)"}}/>
              </div>
              <div className="flex items-center justify-center gap-2">
                <button onClick={()=>{setRunning(r=>!r);setTimerDone(false);}}
                  className="btn-gradient flex items-center gap-2 text-sm px-5 py-2 rounded-xl hover:scale-105 transition-transform">
                  {running
                    ? <><svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>Pause</>
                    : <><svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>Start</>}
                </button>
                <button onClick={()=>{setRunning(false);setTimerSec(25*60);setTimerDone(false);}}
                  className="w-8 h-8 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center text-muted-foreground hover:scale-105 transition-all">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                </button>
                <button onClick={()=>onNavigate("focus")}
                  className="w-8 h-8 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center text-muted-foreground hover:scale-105 transition-all" title="Full Focus Room">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Quick nav strip */}
        <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.45}}
          className="grid grid-cols-3 md:grid-cols-6 gap-2.5">
          {[
            {id:"tasks",    icon:"✅", label:"Tasks"},
            {id:"habits",   icon:"🔥", label:"Habits"},
            {id:"schedule", icon:"📅", label:"Schedule"},
            {id:"analytics",icon:"📊", label:"Analytics"},
            {id:"puzzles",  icon:"🧩", label:"Puzzles"},
            {id:"focus",    icon:"🎧", label:"Focus"},
          ].map(n=>(
            <button key={n.id} onClick={()=>onNavigate(n.id)}
              className="bg-card border border-card-border rounded-2xl p-3 flex flex-col items-center gap-1.5 text-center card-hover hover:border-primary/30 hover:bg-primary/5 transition-all group shadow-sm shadow-black/5">
              <span className="text-xl">{n.icon}</span>
              <span className="text-xs font-semibold text-muted-foreground group-hover:text-foreground transition-colors">{n.label}</span>
            </button>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
