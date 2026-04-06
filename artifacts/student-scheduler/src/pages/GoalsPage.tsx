import { useState, useEffect } from "react";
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
    if(!form.title.trim()) return;
    addGoal(profile.id, { title:form.title.trim(), description:form.description, deadline:form.deadline||undefined });
    setForm({ title:"", description:"", deadline:"" }); setShowAdd(false); reload();
  }
  function handleComplete(id: string) { completeGoal(profile.id, id); reload(); }
  function handleDelete(id: string) { deleteGoal(profile.id, id); reload(); }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Goals</h1>
          <p className="text-muted-foreground text-sm">Set your sights and track long-term objectives.</p>
        </div>
        <button onClick={()=>setShowAdd(true)} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-bold hover:opacity-90">
          <span className="text-lg leading-none">+</span> New Goal
        </button>
      </div>

      {/* Add modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-card-border rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="font-display font-bold text-lg text-foreground mb-4">New Goal</h2>
            <div className="space-y-3">
              <input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" placeholder="Goal title" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} autoFocus onKeyDown={e=>e.key==="Enter"&&handleAdd()} />
              <textarea className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none h-20" placeholder="Description (optional)" value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} />
              <div>
                <label className="text-xs text-muted-foreground font-semibold mb-1 block">Deadline (optional)</label>
                <input type="date" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 [color-scheme:dark]" value={form.deadline} onChange={e=>setForm(f=>({...f,deadline:e.target.value}))} />
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={handleAdd} disabled={!form.title.trim()} className="flex-1 bg-primary text-primary-foreground py-2.5 rounded-lg text-sm font-bold hover:opacity-90 disabled:opacity-40">Add Goal</button>
              <button onClick={()=>setShowAdd(false)} className="px-4 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-muted">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Active Objectives */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
          <h2 className="font-display font-bold text-base text-foreground">Active Objectives</h2>
        </div>
        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          {active.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <svg className="w-12 h-12 text-muted-foreground/30 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2z"/></svg>
              <p className="text-muted-foreground text-sm">You don't have any active goals right now.</p>
              <button onClick={()=>setShowAdd(true)} className="mt-2 text-primary text-sm font-semibold hover:underline">Set one up</button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {active.map(g=>(
                <div key={g.id} className="flex items-center gap-4 px-5 py-4 hover:bg-muted/10 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-foreground">{g.title}</p>
                    {g.description && <p className="text-xs text-muted-foreground mt-0.5 truncate">{g.description}</p>}
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-muted-foreground">Created {new Date(g.createdAt).toLocaleDateString("en-US",{month:"short",year:"numeric"})}</span>
                      {g.deadline && <span className="text-xs text-amber-400">Due {g.deadline}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={()=>handleComplete(g.id)} className="text-xs bg-primary/15 text-primary hover:bg-primary/25 px-3 py-1.5 rounded-lg font-bold transition-colors">Complete</button>
                    <button onClick={()=>handleDelete(g.id)} className="text-muted-foreground hover:text-red-400 transition-colors p-1">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Past Goals */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-5 h-5 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2z"/></svg>
          <h2 className="font-display font-bold text-base text-foreground">Past Goals</h2>
        </div>
        {past.length === 0
          ? <p className="text-muted-foreground text-sm py-4">No completed goals yet.</p>
          : (
            <div className="bg-card border border-card-border rounded-xl divide-y divide-border overflow-hidden">
              {past.map(g=>(
                <div key={g.id} className="flex items-center gap-4 px-5 py-4 opacity-70">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-foreground">{g.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Created {new Date(g.createdAt).toLocaleDateString("en-US",{month:"short",year:"numeric"})}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs bg-green-500/15 text-green-400 px-3 py-1 rounded-full font-bold">completed</span>
                    <button onClick={()=>handleDelete(g.id)} className="text-muted-foreground hover:text-red-400 transition-colors p-1">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        }
      </section>
    </div>
  );
}
