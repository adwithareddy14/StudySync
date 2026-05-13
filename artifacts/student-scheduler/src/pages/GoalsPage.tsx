import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import type { UserProfile, Goal } from "@/lib/data";
import { loadGoals, addGoal, completeGoal, deleteGoal } from "@/lib/storage";

interface Props { profile: UserProfile; }

export default function GoalsPage({ profile }: Props) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title:"", description:"", deadline:"" });

  const reload = () => setGoals(loadGoals(profile.id));
  useEffect(() => { reload(); }, [profile.id]);

  const active = goals.filter(g=>g.status==="active");
  const past   = goals.filter(g=>g.status==="completed");

  function handleAdd() {
    if (!form.title.trim()) return;
    addGoal(profile.id, { title:form.title.trim(), description:form.description, deadline:form.deadline||undefined });
    setForm({ title:"", description:"", deadline:"" }); setShowAdd(false); reload();
    toast.success("Goal set! 🎯 Stay focused!");
  }
  function handleComplete(id: string) {
    completeGoal(profile.id, id); reload();
    toast.success("+25 XP earned! 🏆", { description:"Outstanding achievement!" });
  }
  function handleDelete(id: string) {
    deleteGoal(profile.id, id); reload();
    toast.error("Goal removed");
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Goals</h1>
          <p className="text-muted-foreground text-sm">Set your sights and track long-term objectives.</p>
        </div>
        <button onClick={()=>setShowAdd(true)} className="btn-gradient flex items-center gap-2">
          <span className="text-lg leading-none">+</span> New Goal
        </button>
      </motion.div>

      {/* Add modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
            <motion.div className="bg-card border border-card-border rounded-2xl p-6 w-full max-w-md shadow-2xl"
              initial={{scale:0.95,y:20}} animate={{scale:1,y:0}} exit={{scale:0.95,y:20}}>
              <h2 className="font-display font-bold text-lg text-foreground mb-4">New Goal</h2>
              <div className="space-y-3">
                <input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="Goal title" value={form.title}
                  onChange={e=>setForm(f=>({...f,title:e.target.value}))} autoFocus
                  onKeyDown={e=>e.key==="Enter"&&handleAdd()} />
                <textarea className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none h-20"
                  placeholder="Description (optional)" value={form.description}
                  onChange={e=>setForm(f=>({...f,description:e.target.value}))} />
                <div>
                  <label className="text-xs text-muted-foreground font-semibold mb-1 block">Deadline (optional)</label>
                  <input type="date" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 [color-scheme:dark]"
                    value={form.deadline} onChange={e=>setForm(f=>({...f,deadline:e.target.value}))} />
                </div>
              </div>
              <div className="flex gap-2 mt-5">
                <button onClick={handleAdd} disabled={!form.title.trim()}
                  className="flex-1 btn-gradient disabled:opacity-40 disabled:cursor-not-allowed">
                  Add Goal
                </button>
                <button onClick={()=>setShowAdd(false)} className="px-4 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Objectives */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
          <h2 className="font-display font-bold text-base text-foreground">Active Objectives</h2>
          {active.length > 0 && <span className="text-xs bg-primary/15 text-primary px-2 py-0.5 rounded-full font-bold">{active.length}</span>}
        </div>
        <div className="bg-card border border-card-border rounded-2xl overflow-hidden">
          {active.length === 0 ? (
            <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}}
              className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-3xl mb-3">🎯</div>
              <h3 className="font-display font-bold text-foreground mb-1">No active goals</h3>
              <p className="text-muted-foreground text-sm mb-4 max-w-xs">Define what success looks like for you. Set a big goal and chase it.</p>
              <button onClick={()=>setShowAdd(true)} className="btn-gradient text-xs px-4 py-2">Set your first goal</button>
            </motion.div>
          ) : (
            <div className="divide-y divide-border">
              <AnimatePresence initial={false}>
                {active.map((g, i) => (
                  <motion.div key={g.id}
                    initial={{opacity:0,x:-12}} animate={{opacity:1,x:0}} exit={{opacity:0,scale:0.95}}
                    transition={{delay:i*0.04}}
                    className="flex items-center gap-4 px-5 py-4 hover:bg-muted/10 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground">{g.title}</p>
                      {g.description && <p className="text-xs text-muted-foreground mt-0.5 truncate">{g.description}</p>}
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-muted-foreground">Created {new Date(g.createdAt).toLocaleDateString("en-US",{month:"short",year:"numeric"})}</span>
                        {g.deadline && <span className="text-xs text-amber-400 font-semibold">📅 Due {g.deadline}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button onClick={()=>handleComplete(g.id)}
                        className="text-xs bg-primary/15 text-primary hover:bg-primary/25 px-3 py-1.5 rounded-lg font-bold transition-colors">
                        ✓ Complete
                      </button>
                      <button onClick={()=>handleDelete(g.id)}
                        className="text-muted-foreground/50 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-red-500/10">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>

      {/* Past Goals */}
      {past.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            <h2 className="font-display font-bold text-base text-foreground">Completed Goals</h2>
            <span className="text-xs bg-green-500/15 text-green-400 px-2 py-0.5 rounded-full font-bold">{past.length}</span>
          </div>
          <div className="bg-card border border-card-border rounded-2xl divide-y divide-border overflow-hidden">
            {past.map((g,i) => (
              <motion.div key={g.id} initial={{opacity:0}} animate={{opacity:1}} transition={{delay:i*0.04}}
                className="flex items-center gap-4 px-5 py-4 opacity-70 hover:opacity-90 transition-opacity">
                <div className="w-8 h-8 rounded-full bg-green-500/15 flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground line-through">{g.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Completed · +25 XP</p>
                </div>
                <button onClick={()=>handleDelete(g.id)}
                  className="text-muted-foreground/40 hover:text-red-400 transition-colors p-1">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </motion.div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
