import { useState, useEffect, useCallback, useRef } from "react";
import type { UserProfile } from "@/lib/data";
import { getScheduleForUser, HOLIDAY_SCHEDULE, getDateKey, isRestDay, isSunday, isHoliday, getTodayQuote, getStreakCompliment, getCategoryColor } from "@/lib/data";
import { getCheckedTasks, setCheckedTasks, getStreak, updateStreak, getPuzzleStats } from "@/lib/storage";
import { getRandomAptitudeQuestion, generateMathQuestion } from "@/lib/puzzles";
import type { AptitudeQuestion, MathQuestion } from "@/lib/puzzles";
import { incrementPuzzleStat } from "@/lib/storage";

interface Props { profile: UserProfile }

// ── MOOD TRACKER ──────────────────────────────────────────────────────────────
const MOODS = [
  { label: "Energised", emoji: "⚡", color: "text-yellow-400" },
  { label: "Focused",   emoji: "🎯", color: "text-blue-400" },
  { label: "Calm",      emoji: "😌", color: "text-green-400" },
  { label: "Tired",     emoji: "😴", color: "text-indigo-400" },
  { label: "Stressed",  emoji: "😤", color: "text-red-400" },
];

export default function Dashboard({ profile }: Props) {
  const today   = new Date();
  const dateKey = getDateKey(today);
  const restDay = isRestDay(today);
  const holidayName = isHoliday(today);
  const quote   = getTodayQuote();

  const tasks  = restDay ? HOLIDAY_SCHEDULE : getScheduleForUser(profile.dinnerSlot);
  const [checked, setChecked]     = useState<Record<string,boolean>>({});
  const [streakData, setStreakData]= useState({ streak: 0, lastDate: "" });
  const [allDoneBanner, setAllDoneBanner] = useState(false);
  const [mood, setMood]           = useState<string|null>(() => localStorage.getItem(`zs_mood_${dateKey}`) ?? null);
  const [moodSaved, setMoodSaved] = useState(false);

  useEffect(() => {
    setChecked(getCheckedTasks(profile.id, dateKey));
    setStreakData(getStreak(profile.id));
  }, [profile.id, dateKey]);

  const toggle = useCallback((id: string) => {
    setChecked(prev => {
      const next = { ...prev, [id]: !prev[id] };
      setCheckedTasks(profile.id, dateKey, next);
      const allDone = tasks.every(t => next[t.id]);
      if (allDone) {
        updateStreak(profile.id, dateKey, true);
        setStreakData(getStreak(profile.id));
        setAllDoneBanner(true);
        setTimeout(() => setAllDoneBanner(false), 3500);
      }
      return next;
    });
  }, [profile.id, dateKey, tasks]);

  function saveMood(m: string) {
    setMood(m);
    localStorage.setItem(`zs_mood_${dateKey}`, m);
    setMoodSaved(true);
    setTimeout(() => setMoodSaved(false), 1500);
  }

  const doneCount = tasks.filter(t => checked[t.id]).length;
  const progress  = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;
  const hour      = today.getHours();
  const greet     = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const dateLabel = today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  function fmt(t: string) {
    const [h,m] = t.split(":").map(Number);
    const ap = h < 12 ? "AM" : "PM";
    const h12 = h === 0 ? 12 : h > 12 ? h-12 : h;
    return `${h12}:${String(m).padStart(2,"0")} ${ap}`;
  }
  function isNow(start: string, end: string) {
    let [eh,em] = end.split(":").map(Number);
    if (eh===0&&em===0) eh=24;
    const now = hour*60+today.getMinutes();
    const [sh,sm] = start.split(":").map(Number);
    return now>=sh*60+sm && now<eh*60+em;
  }

  const currentTask = tasks.find(t => isNow(t.startTime, t.endTime));

  // calc focus + nap minutes from checked tasks
  const focusMin = tasks.filter(t=>t.category==="study"&&checked[t.id]).reduce((acc,t)=>{
    const [sh,sm]=t.startTime.split(":").map(Number);
    let [eh,em]=t.endTime.split(":").map(Number); if(eh===0&&em===0){eh=24;}
    return acc+(eh*60+em)-(sh*60+sm);
  },0);
  const napMin = tasks.filter(t=>t.category==="rest"&&checked[t.id]).reduce((acc,t)=>{
    const [sh,sm]=t.startTime.split(":").map(Number);
    let [eh,em]=t.endTime.split(":").map(Number); if(eh===0&&em===0){eh=24;}
    return acc+(eh*60+em)-(sh*60+sm);
  },0);
  const puzzleStats = getPuzzleStats(profile.id);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      {/* Celebration banner */}
      {allDoneBanner && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center">
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xl font-bold px-8 py-5 rounded-2xl shadow-2xl animate-bounce border border-white/20">
            🎉 All blocks complete, {profile.name}! Amazing!
          </div>
        </div>
      )}

      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          {dateLabel}
          {(isSunday(today)||holidayName) && (
            <span className="ml-2 text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full font-semibold">
              {holidayName ? `${holidayName} — Holiday` : "Sunday Rest Day"}
            </span>
          )}
        </div>
        <h1 className="text-3xl font-display font-bold text-foreground">{greet}, {profile.name}</h1>
      </div>

      {/* Quote card */}
      <div className="bg-card border border-card-border rounded-xl p-4 border-l-4 border-l-primary">
        <div className="flex items-start gap-3">
          <svg className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
          <div>
            <p className="text-foreground text-sm font-medium italic">"{quote.text}"</p>
            <p className="text-muted-foreground text-xs mt-1">— {quote.author}</p>
          </div>
        </div>
      </div>

      {/* Current block */}
      {currentTask && (
        <div className="bg-card border border-card-border rounded-xl p-4 border-l-4 border-l-primary">
          <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2">Current Block</p>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-display font-bold text-foreground flex items-center gap-2">
                {currentTask.label}
                <span className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse inline-block" />
              </h2>
              <p className="text-muted-foreground text-sm mt-0.5">
                {fmt(currentTask.startTime)} – {currentTask.endTime==="00:00"?"12:00 AM":fmt(currentTask.endTime)} • {currentTask.category}
              </p>
            </div>
            <button
              onClick={() => toggle(currentTask.id)}
              className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                checked[currentTask.id] ? "bg-primary border-primary text-primary-foreground" : "border-primary/50 hover:border-primary text-primary"
              }`}
            >
              {checked[currentTask.id]
                ? <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                : <span className="text-xl">{currentTask.icon}</span>}
            </button>
          </div>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { icon:"🎯", label:"Completion",    value:`${progress}%`,       sub:"of schedule",    color:"text-primary" },
          { icon:"✅", label:"Tasks Done",    value:`${doneCount}/${tasks.length}`, sub:"blocks ticked", color:"text-green-400" },
          { icon:"⏱", label:"Focus Time",    value:`${focusMin}m`,       sub:"study blocks",   color:"text-amber-400" },
          { icon:"🧩", label:"Puzzles Solved", value:`${puzzleStats.solved}`, sub:"all time",   color:"text-violet-400" },
        ].map((s,i) => (
          <div key={i} className="bg-card border border-card-border rounded-xl p-4 text-center">
            <div className={`text-2xl ${s.color} mb-1`}>
              <div className={`text-3xl font-display font-extrabold ${s.color}`}>{s.value}</div>
            </div>
            <p className="text-xs text-muted-foreground font-semibold">{s.label}</p>
            <p className="text-xs text-muted-foreground/60">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Mood Check-In */}
      <div className="bg-card border border-card-border rounded-xl p-4">
        <h3 className="font-display font-bold text-sm text-foreground mb-3 flex items-center gap-2">
          <span className="text-base">🧘</span> How are you feeling today?
        </h3>
        <div className="flex gap-2 flex-wrap">
          {MOODS.map(m => (
            <button key={m.label} onClick={() => saveMood(m.label)}
              className={`flex-1 min-w-[80px] flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl border-2 transition-all text-xs font-bold ${
                mood===m.label ? "border-primary bg-primary/15 " + m.color : "border-border hover:border-primary/40 text-muted-foreground"
              }`}
            >
              <span className="text-xl">{m.emoji}</span>
              {m.label}
            </button>
          ))}
        </div>
        {moodSaved && <p className="text-xs text-green-400 mt-2 font-semibold">Mood saved ✓</p>}
      </div>

      {/* Streak */}
      <div className="bg-card border border-card-border rounded-xl p-4 flex items-center gap-4 streak-pulse">
        <div className="w-12 h-12 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center flex-shrink-0">
          <span className="text-2xl">🔥</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-display font-extrabold text-foreground text-xl">{streakData.streak} <span className="text-sm font-semibold text-muted-foreground">day streak</span></p>
          <p className="text-muted-foreground text-xs">{getStreakCompliment(streakData.streak)}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <div className="h-2 w-24 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-amber-500 rounded-full transition-all duration-700" style={{ width: `${Math.min(100, streakData.streak*5)}%` }} />
          </div>
          <p className="text-xs text-muted-foreground mt-1">Next: {Math.max(0, 20-streakData.streak)} days to legend</p>
        </div>
      </div>

      {/* Quick Brain Boost */}
      <QuickBrain profileId={profile.id} />

      {/* Mind Metrics */}
      <MindMetrics doneCount={doneCount} total={tasks.length} focusMin={focusMin} streak={streakData.streak} puzzleSolved={puzzleStats.solved} />

      {/* Today's Tasks */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-display font-bold text-foreground">Today's Tasks</h2>
          <span className="text-xs text-muted-foreground">{doneCount}/{tasks.length} complete</span>
        </div>
        <div className="space-y-1.5">
          {tasks.map((task, i) => {
            const done   = !!checked[task.id];
            const active = isNow(task.startTime, task.endTime);
            return (
              <button key={task.id} onClick={() => toggle(task.id)}
                className={`w-full text-left rounded-xl border px-4 py-3 transition-all duration-200 group fade-in-up ${
                  done   ? "bg-primary/8 border-primary/25 opacity-70" :
                  active ? "bg-card border-primary shadow-sm shadow-primary/10" :
                           "bg-card border-card-border hover:border-primary/40"
                }`}
                style={{ animationDelay: `${i*20}ms` }}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${done?"bg-primary border-primary":"border-muted-foreground/40 group-hover:border-primary/60"}`}>
                    {done && <svg className="w-3.5 h-3.5 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>}
                  </div>
                  <span className="text-base leading-none flex-shrink-0">{task.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold leading-tight ${done?"line-through text-muted-foreground":active?"text-primary font-bold":"text-foreground"}`}>{task.label}</p>
                    <p className="text-xs text-muted-foreground">{fmt(task.startTime)} – {task.endTime==="00:00"?"12:00 AM":fmt(task.endTime)}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {active && !done && <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />}
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${getCategoryColor(task.category)}`}>{task.category}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Progress insight */}
      {doneCount > 0 && (
        <div className="bg-card border border-card-border rounded-xl p-4 border-l-4 border-l-green-500">
          <h3 className="text-green-400 font-bold text-sm mb-1">Progress Insight</h3>
          <p className="text-muted-foreground text-sm">
            {progress===100?"🏆 Perfect day! Every block done — you're in the top 1%!":
             progress>=75?"Almost there! The last stretch is where discipline separates you from the rest.":
             progress>=50?"Past the halfway point — you've built real momentum today.":
             progress>=25?"A solid start. Every block you tick compounds.":
             "The journey begins with a single tick. Go!"}
          </p>
        </div>
      )}
    </div>
  );
}

// ── Quick Brain Boost ─────────────────────────────────────────────────────────
type QuizType = "aptitude" | "math";
function QuickBrain({ profileId }: { profileId: string }) {
  const [type, setType] = useState<QuizType>("aptitude");
  const [aq, setAq]   = useState<AptitudeQuestion>(() => getRandomAptitudeQuestion());
  const [mq, setMq]   = useState<MathQuestion>(() => generateMathQuestion("medium"));
  const [aqChosen, setAqChosen] = useState<number|null>(null);
  const [mqChosen, setMqChosen] = useState<number|null>(null);
  const [score, setScore] = useState({ c: 0, t: 0 });

  function nextAq() { setAq(getRandomAptitudeQuestion()); setAqChosen(null); }
  function nextMq() { setMq(generateMathQuestion("medium")); setMqChosen(null); }

  function pickAq(i: number) {
    if (aqChosen!==null) return;
    setAqChosen(i);
    const ok = i===aq.answer;
    incrementPuzzleStat(profileId, ok);
    setScore(s=>({ c:s.c+(ok?1:0), t:s.t+1 }));
    if (ok) setTimeout(nextAq, 800);
  }
  function pickMq(n: number) {
    if (mqChosen!==null) return;
    setMqChosen(n);
    const ok = n===mq.answer;
    incrementPuzzleStat(profileId, ok);
    setScore(s=>({ c:s.c+(ok?1:0), t:s.t+1 }));
    if (ok) setTimeout(nextMq, 600);
  }

  return (
    <div className="bg-card border border-card-border rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/20">
        <div className="flex items-center gap-2">
          <span className="text-base">🧠</span>
          <span className="font-display font-bold text-sm text-foreground">Quick Brain Boost</span>
        </div>
        <div className="flex gap-1 items-center">
          <span className="text-xs text-muted-foreground mr-1">{score.c}/{score.t}</span>
          {(["aptitude","math"] as QuizType[]).map(t=>(
            <button key={t} onClick={()=>setType(t)} className={`text-xs px-2.5 py-1 rounded-full font-semibold transition-all ${type===t?"bg-primary text-primary-foreground":"bg-muted text-muted-foreground"}`}>
              {t==="aptitude"?"Aptitude":"Math"}
            </button>
          ))}
        </div>
      </div>
      <div className="p-4">
        {type==="aptitude" && (
          <div className="space-y-3">
            <div className="flex justify-between items-start gap-2">
              <p className="font-semibold text-sm text-foreground flex-1 leading-snug">{aq.question}</p>
              <span className="text-xs bg-primary/15 text-primary px-2 py-0.5 rounded-full font-medium flex-shrink-0">{aq.category}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {aq.options.map((opt,i)=>{
                let cls="py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all text-left ";
                if(aqChosen===null) cls+="border-border bg-muted/20 hover:border-primary/50 hover:bg-primary/8 text-foreground";
                else if(i===aq.answer) cls+="border-green-500 bg-green-500/15 text-green-400";
                else if(i===aqChosen) cls+="border-red-500 bg-red-500/15 text-red-400";
                else cls+="border-border bg-muted/10 text-muted-foreground";
                return <button key={i} className={cls} onClick={()=>pickAq(i)}><span className="font-bold text-muted-foreground mr-1">{String.fromCharCode(65+i)}.</span>{opt}</button>;
              })}
            </div>
            {aqChosen!==null&&(
              <div className="space-y-2">
                <p className="text-xs text-blue-400 bg-blue-500/10 border border-blue-500/20 rounded-lg px-3 py-2">{aq.explanation}</p>
                <button onClick={nextAq} className="w-full text-xs bg-primary text-primary-foreground py-2 rounded-xl font-bold hover:opacity-90">Next Question →</button>
              </div>
            )}
          </div>
        )}
        {type==="math" && (
          <div className="space-y-3">
            <p className="text-3xl font-display font-extrabold text-foreground text-center py-2">{mq.question}</p>
            <div className="grid grid-cols-2 gap-2">
              {mq.options.map((opt,i)=>{
                let cls="py-3 rounded-xl text-lg font-bold border transition-all ";
                if(mqChosen===null) cls+="border-border bg-muted/20 hover:border-primary/50 hover:bg-primary/8 text-foreground";
                else if(opt===mq.answer) cls+="border-green-500 bg-green-500/15 text-green-400";
                else if(opt===mqChosen) cls+="border-red-500 bg-red-500/15 text-red-400";
                else cls+="border-border bg-muted/10 text-muted-foreground";
                return <button key={i} className={cls} onClick={()=>pickMq(opt)}>{opt}</button>;
              })}
            </div>
            {mqChosen!==null&&<button onClick={nextMq} className="w-full text-xs bg-primary text-primary-foreground py-2 rounded-xl font-bold hover:opacity-90">Next →</button>}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Mind Metrics — unique study/mind dashboard ─────────────────────────────────
function MindMetrics({ doneCount, total, focusMin, streak, puzzleSolved }:{
  doneCount:number; total:number; focusMin:number; streak:number; puzzleSolved:number;
}) {
  const brainScore = Math.min(100, Math.round((doneCount/Math.max(1,total))*40 + Math.min(40,focusMin/3) + Math.min(10,streak/3) + Math.min(10,puzzleSolved)));
  const level = brainScore>=85?"Elite Scholar 🏆":brainScore>=65?"Power Learner 🚀":brainScore>=45?"Rising Star ⭐":brainScore>=25?"Getting There 💪":"Just Starting 🌱";

  const tips = [
    "💧 Hydrate — your brain is 75% water. Drink a glass now.",
    "🌿 Take a 5-min walk to reset your focus for the next block.",
    "📵 Put phone face-down during study sessions for deep work.",
    "🎵 Binaural beats at 40Hz improve focus by up to 30%.",
    "✍️  Hand-writing notes boosts retention 3× vs typing.",
    "🌅 Morning light exposure improves alertness for the whole day.",
    "🧘 Box breathing (4-4-4-4) reduces stress in 60 seconds.",
    "🍌 Bananas have B6 & tryptophan — a natural brain booster.",
    "🔁 Spaced repetition: review notes after 1d, 3d, 7d, 21d.",
    "😴 A 20-min nap sharpens memory consolidation significantly.",
  ];
  const today = new Date();
  const tip = tips[(today.getDate() + today.getHours()) % tips.length];

  return (
    <div className="bg-card border border-card-border rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b bg-muted/20 flex items-center gap-2">
        <span className="text-base">🔬</span>
        <span className="font-display font-bold text-sm text-foreground">Mind Performance</span>
      </div>
      <div className="p-4 space-y-4">
        {/* Brain score */}
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 flex-shrink-0">
            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 56 56">
              <circle cx="28" cy="28" r="24" fill="none" stroke="hsl(var(--muted))" strokeWidth="5" />
              <circle cx="28" cy="28" r="24" fill="none" stroke="hsl(var(--primary))" strokeWidth="5"
                strokeDasharray={`${2*Math.PI*24}`}
                strokeDashoffset={`${2*Math.PI*24*(1-brainScore/100)}`}
                strokeLinecap="round" className="transition-all duration-1000" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-display font-extrabold text-foreground">{brainScore}</span>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold text-foreground">{level}</p>
            <p className="text-muted-foreground text-xs">Brain Score — updates as you tick blocks & solve puzzles</p>
            <div className="flex gap-2 mt-2">
              {["Tasks","Focus","Streak","Puzzles"].map((l,i)=>(
                <div key={l} className="text-center">
                  <div className="text-xs font-bold text-primary">{[Math.round(doneCount/Math.max(1,total)*40),Math.min(40,Math.round(focusMin/3)),Math.min(10,Math.round(streak/3)),Math.min(10,puzzleSolved)][i]}</div>
                  <div className="text-xs text-muted-foreground">{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Daily insight */}
        <div className="bg-muted/30 rounded-xl p-3 border border-border">
          <p className="text-xs font-bold text-primary mb-1 uppercase tracking-wide">Study Science Tip</p>
          <p className="text-sm text-foreground font-medium">{tip}</p>
        </div>
      </div>
    </div>
  );
}
