import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import type { UserProfile, Habit } from "@/lib/data";
import { getHabitStreak, getDateKey } from "@/lib/data";
import { loadHabits, addHabit, toggleHabitCheckIn, deleteHabit } from "@/lib/storage";

interface Props { profile: UserProfile; }

const HABIT_ICONS = ["💧","🏃","📚","🧘","🥗","🛌","🎯","✍️","🧠","🎨","🎵","🌿","💪","🚴","🍎","☀️","🧹","📝","🤸","🔋"];
const PRESET_HABITS = [
  { icon:"💧", title:"Drink 8 glasses of water" },
  { icon:"🏃", title:"30 min exercise" },
  { icon:"📚", title:"Read for 20 minutes" },
  { icon:"🧘", title:"5 min meditation" },
  { icon:"✍️", title:"Journal entry" },
  { icon:"🛌", title:"Sleep by 11 PM" },
];

function todayKey() {
  const d = new Date();
  return getDateKey(d);
}

function last7Days(): string[] {
  const days = [];
  const d = new Date();
  for (let i = 6; i >= 0; i--) {
    const dd = new Date(d); dd.setDate(d.getDate()-i);
    days.push(getDateKey(dd));
  }
  return days;
}

const dayLabels = ["S","M","T","W","T","F","S"];

export default function HabitsPage({ profile }: Props) {
  const [habits, setHabits] = useState<Habit[]>(() => loadHabits(profile.id));
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newIcon, setNewIcon] = useState(HABIT_ICONS[0]);

  const today = todayKey();
  const week = last7Days();
  const reload = () => setHabits(loadHabits(profile.id));

  function handleAdd() {
    if (!newTitle.trim()) return;
    addHabit(profile.id, { title: newTitle.trim(), icon: newIcon });
    setNewTitle(""); setNewIcon(HABIT_ICONS[0]); setShowAdd(false); reload();
    toast.success("Habit added! Keep it up 🌱");
  }

  function handleToggle(habitId: string) {
    toggleHabitCheckIn(profile.id, habitId, today);
    reload();
    const h = loadHabits(profile.id).find(x=>x.id===habitId);
    if (h?.checkIns.includes(today)) toast.success("Habit checked in! 🔥");
  }

  function handleDelete(habitId: string) {
    deleteHabit(profile.id, habitId); reload();
    toast.error("Habit removed");
  }

  function addPreset(p: { icon: string; title: string }) {
    addHabit(profile.id, p); reload();
    toast.success(`"${p.title}" added! 🌱`);
  }

  const completedToday = habits.filter(h => h.checkIns.includes(today)).length;
  const pct = habits.length > 0 ? Math.round(completedToday/habits.length*100) : 0;

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Habit Tracker</h1>
          <p className="text-muted-foreground text-sm">Build streaks, build yourself.</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-gradient flex items-center gap-2">
          <span className="text-lg leading-none">+</span> New Habit
        </button>
      </motion.div>

      {/* Today's summary bar */}
      {habits.length > 0 && (
        <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:0.05}}
          className="bg-card border border-card-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-display font-bold text-foreground">Today's Progress</p>
              <p className="text-muted-foreground text-xs">{completedToday} of {habits.length} habits done</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-display font-extrabold text-primary">{pct}%</p>
            </div>
          </div>
          <div className="h-2.5 bg-muted rounded-full overflow-hidden">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary"
              initial={{width:0}} animate={{width:`${pct}%`}} transition={{duration:0.8,ease:"easeOut"}}/>
          </div>
          {pct === 100 && (
            <p className="text-center text-green-400 text-sm font-bold mt-3">🎉 All habits done today! Incredible!</p>
          )}
        </motion.div>
      )}

      {/* Add habit modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
            <motion.div className="bg-card border border-card-border rounded-2xl p-6 w-full max-w-md shadow-2xl"
              initial={{scale:0.95,y:20}} animate={{scale:1,y:0}} exit={{scale:0.95,y:20}}>
              <h2 className="font-display font-bold text-lg text-foreground mb-4">Add Habit</h2>

              {/* Icon picker */}
              <div className="mb-4">
                <label className="text-xs font-semibold text-muted-foreground mb-2 block">Icon</label>
                <div className="flex flex-wrap gap-1.5">
                  {HABIT_ICONS.map(ic => (
                    <button key={ic} onClick={() => setNewIcon(ic)}
                      className={`text-lg w-9 h-9 rounded-lg transition-all flex items-center justify-center
                        ${newIcon===ic ? "bg-primary/25 ring-2 ring-primary scale-110" : "border border-border hover:bg-muted/40"}`}>
                      {ic}
                    </button>
                  ))}
                </div>
              </div>

              <input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 mb-3"
                placeholder="e.g. Drink 8 glasses of water" value={newTitle}
                onChange={e=>setNewTitle(e.target.value)} autoFocus
                onKeyDown={e=>e.key==="Enter"&&handleAdd()} maxLength={60}/>

              {/* Preset suggestions */}
              <div className="mb-4">
                <p className="text-xs font-semibold text-muted-foreground mb-2">Quick add:</p>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_HABITS.map(p => (
                    <button key={p.title} onClick={() => { setNewTitle(p.title); setNewIcon(p.icon); }}
                      className="text-xs flex items-center gap-1 px-2.5 py-1 rounded-full border border-border hover:border-primary/40 hover:bg-primary/5 transition-all">
                      <span>{p.icon}</span><span>{p.title.split(" ").slice(0,3).join(" ")}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <button onClick={handleAdd} disabled={!newTitle.trim()}
                  className="flex-1 btn-gradient disabled:opacity-40 disabled:cursor-not-allowed">
                  Add Habit
                </button>
                <button onClick={()=>{setShowAdd(false);setNewTitle("");}}
                  className="px-4 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted transition-colors">
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Habits grid */}
      {habits.length === 0 ? (
        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}
          className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center text-4xl mb-4">🔥</div>
          <h3 className="text-lg font-display font-bold text-foreground mb-2">No habits yet</h3>
          <p className="text-muted-foreground text-sm mb-6 max-w-xs">Start tracking daily habits to build powerful streaks and become the best version of yourself.</p>
          <button onClick={() => setShowAdd(true)} className="btn-gradient">Add your first habit</button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {habits.map((h, i) => {
              const streak = getHabitStreak(h);
              const checkedToday = h.checkIns.includes(today);
              const weekDays = week.map(d => ({ key:d, done:h.checkIns.includes(d) }));
              const todayIdx = new Date().getDay();

              return (
                <motion.div key={h.id}
                  initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} exit={{opacity:0,scale:0.95}}
                  transition={{delay:i*0.04}}
                  className={`bg-card border rounded-2xl p-5 card-hover relative overflow-hidden
                    ${checkedToday ? "border-primary/30" : "border-card-border"}`}>
                  {checkedToday && (
                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary to-secondary rounded-t-2xl"/>
                  )}
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0
                      ${checkedToday ? "bg-primary/20" : "bg-muted/40"}`}>
                      {h.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold text-sm text-foreground truncate">{h.title}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs font-bold text-orange-400 flex items-center gap-1">
                          🔥 {streak} day streak
                        </span>
                        <span className="text-xs text-muted-foreground">{h.checkIns.length} total</span>
                      </div>
                      {/* 7-day dots */}
                      <div className="flex items-center gap-1 mt-2.5">
                        {weekDays.map((wd, wi) => (
                          <div key={wd.key} className="flex flex-col items-center gap-0.5">
                            <div className={`w-5 h-5 rounded-full transition-all
                              ${wd.done ? "bg-primary shadow-md shadow-primary/30" : "bg-muted/50 border border-border"}
                              ${wi === 6 && !wd.done ? "ring-2 ring-primary/30" : ""}`}/>
                            <span className="text-[9px] text-muted-foreground/60">
                              {dayLabels[(todayIdx - (6-wi) + 7) % 7]}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <button onClick={() => handleToggle(h.id)}
                        className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all
                          ${checkedToday
                            ? "bg-primary border-primary text-white shadow-lg shadow-primary/30"
                            : "border-muted-foreground/30 hover:border-primary text-transparent"}`}>
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20.285 2l-11.285 11.567-5.286-5.011-3.714 3.716 9 8.728 15-15.285z"/>
                        </svg>
                      </button>
                      <button onClick={() => handleDelete(h.id)}
                        className="text-muted-foreground/40 hover:text-red-400 transition-colors p-0.5">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Preset quick-add strip (if has habits but < 4) */}
      {habits.length > 0 && habits.length < 8 && (
        <div className="bg-card border border-card-border rounded-xl p-4">
          <p className="text-xs font-semibold text-muted-foreground mb-3">Suggested habits:</p>
          <div className="flex flex-wrap gap-2">
            {PRESET_HABITS.filter(p => !habits.find(h=>h.title===p.title)).map(p => (
              <button key={p.title} onClick={() => addPreset(p)}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-border hover:border-primary/40 hover:bg-primary/5 transition-all text-muted-foreground hover:text-foreground">
                <span>{p.icon}</span><span>{p.title}</span><span className="text-primary font-bold">+</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
