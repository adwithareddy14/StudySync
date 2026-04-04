import { useState, useEffect, useCallback } from "react";
import type { UserProfile } from "@/lib/data";
import { getScheduleForUser, HOLIDAY_SCHEDULE, getDateKey, isRestDay, isSunday, isHoliday, getTodayQuote, getStreakCompliment, getCategoryColor } from "@/lib/data";
import { getCheckedTasks, setCheckedTasks, getStreak, updateStreak } from "@/lib/storage";
import { getRandomAptitudeQuestion, generateMathQuestion } from "@/lib/puzzles";
import type { AptitudeQuestion, MathQuestion } from "@/lib/puzzles";
import { incrementPuzzleStat } from "@/lib/storage";

interface Props { profile: UserProfile }

export default function Dashboard({ profile }: Props) {
  const today  = new Date();
  const dateKey = getDateKey(today);
  const restDay = isRestDay(today);
  const holidayName = isHoliday(today);
  const quote  = getTodayQuote();

  const tasks  = restDay ? HOLIDAY_SCHEDULE : getScheduleForUser(profile.dinnerSlot);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [streakData, setStreakData] = useState({ streak: 0, lastDate: "" });
  const [allDoneBanner, setAllDoneBanner] = useState(false);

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

  const doneCount = tasks.filter(t => checked[t.id]).length;
  const progress  = Math.round((doneCount / tasks.length) * 100);
  const hour = today.getHours();
  const greet = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";
  const dateLabel = today.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  function fmt(t: string) {
    const [h, m] = t.split(":").map(Number);
    const ap = h < 12 ? "AM" : "PM";
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${h12}:${String(m).padStart(2,"0")} ${ap}`;
  }

  function isNow(start: string, end: string) {
    const [sh, sm] = start.split(":").map(Number);
    let [eh, em] = end.split(":").map(Number);
    if (eh === 0 && em === 0) eh = 24;
    const now = hour * 60 + today.getMinutes();
    return now >= sh * 60 + sm && now < eh * 60 + em;
  }

  const gradients: Record<string, string> = {
    "7-8":  "from-pink-500 via-rose-400 to-orange-400",
    "8-9":  "from-indigo-600 via-violet-500 to-purple-600",
  };
  const grad = gradients[profile.dinnerSlot] ?? "from-violet-600 to-indigo-700";

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      {/* Banner */}
      {allDoneBanner && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center">
          <div className="bg-gradient-to-r from-yellow-400 to-pink-500 text-white text-xl font-bold px-8 py-5 rounded-2xl shadow-2xl animate-bounce">
            All Done! Incredible work {profile.name}! {profile.avatar}
          </div>
        </div>
      )}

      {/* Hero card */}
      <div className={`rounded-2xl p-5 text-white shadow-xl bg-gradient-to-br ${grad}`}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-white/75 text-sm">{dateLabel}</p>
            <h1 className="text-2xl font-display font-bold mt-0.5">{greet}, {profile.name}!</h1>
            {isSunday(today) && <span className="inline-block bg-white/25 text-xs font-bold px-2.5 py-0.5 rounded-full mt-1.5">Sunday — Rest Day</span>}
            {holidayName && <span className="inline-block bg-white/25 text-xs font-bold px-2.5 py-0.5 rounded-full mt-1.5">{holidayName} — Holiday</span>}
          </div>
          <span className="text-5xl">{profile.avatar}</span>
        </div>
        <div className="mt-4">
          <div className="flex justify-between text-xs text-white/80 mb-1 font-semibold">
            <span>{doneCount} / {tasks.length} blocks</span>
            <span>{progress}%</span>
          </div>
          <div className="h-3 bg-white/25 rounded-full overflow-hidden">
            <div className="h-full bg-white rounded-full transition-all duration-700" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      {/* Streak + Quote */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-amber-50 to-yellow-100 dark:from-amber-950/50 dark:to-yellow-900/30 border border-amber-200 dark:border-amber-700 rounded-2xl p-4 streak-pulse">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl">🔥</span>
            <span className="font-display font-extrabold text-amber-700 dark:text-amber-400 text-2xl">{streakData.streak}</span>
            <span className="text-amber-600 dark:text-amber-500 text-xs font-bold">day streak</span>
          </div>
          <p className="text-amber-700 dark:text-amber-400 text-xs font-semibold leading-snug">{getStreakCompliment(streakData.streak)}</p>
        </div>
        <div className="bg-gradient-to-br from-violet-50 to-purple-100 dark:from-violet-950/50 dark:to-purple-900/30 border border-purple-200 dark:border-purple-700 rounded-2xl p-4">
          <p className="text-purple-700 dark:text-purple-400 text-xs font-bold mb-1">Quote of the Day</p>
          <p className="text-purple-900 dark:text-purple-200 text-xs font-medium leading-snug italic">"{quote.text}"</p>
          <p className="text-purple-500 dark:text-purple-400 text-xs mt-1">— {quote.author}</p>
        </div>
      </div>

      {/* Quick brain section */}
      <QuickBrain profileId={profile.id} />

      {/* Schedule */}
      <div className="space-y-2">
        <h2 className="text-lg font-display font-bold text-foreground px-0.5">Today's Schedule</h2>
        <p className="text-xs text-muted-foreground px-0.5 -mt-1">Tap a block to mark it done</p>
        <div className="space-y-2">
          {tasks.map((task, i) => {
            const done   = !!checked[task.id];
            const active = isNow(task.startTime, task.endTime);
            return (
              <button
                key={task.id}
                onClick={() => toggle(task.id)}
                className={`w-full text-left rounded-2xl border-2 px-4 py-3.5 transition-all duration-200 fade-in-up group ${
                  done   ? "bg-green-50 dark:bg-green-950/30 border-green-300 dark:border-green-700" :
                  active ? "border-primary bg-primary/5 shadow-md" :
                           "bg-card border-border hover:border-primary/40 hover:shadow-sm"
                }`}
                style={{ animationDelay: `${i * 25}ms` }}
              >
                <div className="flex items-center gap-3">
                  {/* Circle checkbox */}
                  <div className={`w-7 h-7 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${done ? "bg-green-500 border-green-500 check-pop" : active ? "border-primary" : "border-muted-foreground/40 group-hover:border-primary/60"}`}>
                    {done && <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                  </div>
                  <span className="text-xl leading-none">{task.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold text-sm leading-tight ${done ? "line-through text-muted-foreground" : active ? "text-primary font-bold" : "text-foreground"}`}>
                      {task.label}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {fmt(task.startTime)} – {task.endTime === "00:00" ? "12:00 AM" : fmt(task.endTime)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    {active && !done && <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full animate-pulse">Now</span>}
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${getCategoryColor(task.category)}`}>{task.category}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Insight */}
      {doneCount > 0 && (
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-200 dark:border-emerald-700 rounded-2xl p-4">
          <h3 className="text-emerald-700 dark:text-emerald-400 font-bold text-sm mb-1">Progress Insight</h3>
          <p className="text-emerald-700 dark:text-emerald-300 text-sm">
            {progress === 100 ? `Phenomenal! Every block done. You've built an extraordinary day, ${profile.name}!` :
             progress >= 75  ? "Almost there! Finish strong — the last stretch defines the day." :
             progress >= 50  ? "Past the halfway mark! The second half is where champions are made." :
             progress >= 25  ? "Building momentum! Each tick compounds into something great." :
                               "You've started — that's the hardest part. Keep going!"}
          </p>
        </div>
      )}
    </div>
  );
}

// ── Quick Brain Widget ─────────────────────────────────────────────────────────
type QuizType = "aptitude" | "math";
function QuickBrain({ profileId }: { profileId: string }) {
  const [type, setType] = useState<QuizType>("aptitude");
  const [aq, setAq] = useState<AptitudeQuestion>(() => getRandomAptitudeQuestion());
  const [mq, setMq] = useState<MathQuestion>(() => generateMathQuestion("medium"));
  const [aqChosen, setAqChosen] = useState<number | null>(null);
  const [mqChosen, setMqChosen] = useState<number | null>(null);
  const [score, setScore] = useState({ c: 0, t: 0 });

  function nextAq() { setAq(getRandomAptitudeQuestion()); setAqChosen(null); }
  function nextMq() { setMq(generateMathQuestion("medium")); setMqChosen(null); }

  function pickAq(i: number) {
    if (aqChosen !== null) return;
    setAqChosen(i);
    const ok = i === aq.answer;
    incrementPuzzleStat(profileId, ok);
    setScore(s => ({ c: s.c + (ok ? 1 : 0), t: s.t + 1 }));
    if (ok) setTimeout(nextAq, 900);
  }

  function pickMq(n: number) {
    if (mqChosen !== null) return;
    setMqChosen(n);
    const ok = n === mq.answer;
    incrementPuzzleStat(profileId, ok);
    setScore(s => ({ c: s.c + (ok ? 1 : 0), t: s.t + 1 }));
    if (ok) setTimeout(nextMq, 600);
  }

  return (
    <div className="bg-card border border-card-border rounded-2xl overflow-hidden shadow-sm">
      <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/30">
        <div className="flex items-center gap-2">
          <span className="text-base">🧠</span>
          <span className="font-display font-bold text-sm text-foreground">Quick Brain Boost</span>
        </div>
        <div className="flex gap-1 items-center">
          <span className="text-xs text-muted-foreground">{score.c}/{score.t}</span>
          {(["aptitude", "math"] as QuizType[]).map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`text-xs px-2.5 py-1 rounded-full font-semibold transition-all ${type === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              {t === "aptitude" ? "Aptitude" : "Math"}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4">
        {type === "aptitude" && (
          <div className="space-y-3">
            <div className="flex justify-between items-start">
              <p className="font-semibold text-sm text-foreground flex-1 mr-2 leading-snug">{aq.question}</p>
              <span className="text-xs bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full font-medium flex-shrink-0">{aq.category}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {aq.options.map((opt, i) => {
                let cls = "py-2.5 px-3 rounded-xl text-xs font-semibold border-2 transition-all text-left ";
                if (aqChosen === null) cls += "border-border bg-card hover:border-primary/50 hover:bg-primary/5 text-foreground";
                else if (i === aq.answer) cls += "border-green-400 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400";
                else if (i === aqChosen) cls += "border-red-400 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400";
                else cls += "border-border bg-muted/30 text-muted-foreground";
                return <button key={i} className={cls} onClick={() => pickAq(i)}><span className="font-bold text-muted-foreground mr-1">{String.fromCharCode(65+i)}.</span>{opt}</button>;
              })}
            </div>
            {aqChosen !== null && (
              <div className="space-y-2">
                <p className="text-xs text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg px-3 py-2">{aq.explanation}</p>
                <button onClick={nextAq} className="w-full text-xs bg-primary text-primary-foreground py-2 rounded-xl font-bold hover:opacity-90">Next Question →</button>
              </div>
            )}
          </div>
        )}

        {type === "math" && (
          <div className="space-y-3">
            <p className="text-2xl font-display font-extrabold text-foreground text-center py-2 font-mono">{mq.question}</p>
            <div className="grid grid-cols-2 gap-2">
              {mq.options.map((opt, i) => {
                let cls = "py-3 rounded-xl text-base font-bold border-2 transition-all ";
                if (mqChosen === null) cls += "border-border bg-card hover:border-primary/50 hover:bg-primary/5 text-foreground";
                else if (opt === mq.answer) cls += "border-green-400 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400";
                else if (opt === mqChosen) cls += "border-red-400 bg-red-50 dark:bg-red-900/30 text-red-600";
                else cls += "border-border bg-muted/30 text-muted-foreground";
                return <button key={i} className={cls} onClick={() => pickMq(opt)}>{opt}</button>;
              })}
            </div>
            {mqChosen !== null && (
              <button onClick={nextMq} className="w-full text-xs bg-primary text-primary-foreground py-2 rounded-xl font-bold hover:opacity-90">Next →</button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
