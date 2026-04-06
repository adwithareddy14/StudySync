import { useState, useEffect } from "react";
import type { UserProfile, Task } from "@/lib/data";
import { loadTasks, addTask, completeTask, deleteTask } from "@/lib/storage";

interface Props { profile: UserProfile; }
type Tab = "pending"|"completed"|"all";
const CATEGORIES: Task["category"][] = ["Study","Exercise","Work","Personal","Health"];
const PRIORITIES: Task["priority"][] = ["low","medium","high"];

export default function TasksPage({ profile }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [tab, setTab] = useState<Tab>("pending");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title:"", category:"Study" as Task["category"], priority:"medium" as Task["priority"], description:"", dueDate:"" });

  const reload = () => setTasks(loadTasks(profile.id));
  useEffect(() => { reload(); }, [profile.id]);

  const filtered = tasks.filter(t => tab==="pending" ? !t.completed : tab==="completed" ? t.completed : true);

  function handleAdd() {
    if(!form.title.trim()) return;
    addTask(profile.id, { title:form.title.trim(), category:form.category, priority:form.priority, description:form.description, dueDate:form.dueDate||undefined });
    setForm({ title:"", category:"Study", priority:"medium", description:"", dueDate:"" });
    setShowAdd(false); reload();
  }
  function handleComplete(id: string) { completeTask(profile.id, id); reload(); }
  function handleDelete(id: string) { deleteTask(profile.id, id); reload(); }

  const priorityColor = (p: Task["priority"]) => p==="high"?"text-red-400 bg-red-500/10":p==="medium"?"text-amber-400 bg-amber-500/10":"text-green-400 bg-green-500/10";
  const catColor = (c: Task["category"]) => ({Study:"bg-blue-500/10 text-blue-400",Exercise:"bg-green-500/10 text-green-400",Work:"bg-violet-500/10 text-violet-400",Personal:"bg-pink-500/10 text-pink-400",Health:"bg-cyan-500/10 text-cyan-400"}[c]);

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Tasks</h1>
          <p className="text-muted-foreground text-sm">Manage your daily action items.</p>
        </div>
        <button onClick={()=>setShowAdd(true)} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-bold hover:opacity-90 transition-opacity">
          <span className="text-lg leading-none">+</span> New Task
        </button>
      </div>

      {/* Add task modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-card-border rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="font-display font-bold text-lg text-foreground mb-4">New Task</h2>
            <div className="space-y-3">
              <input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" placeholder="Task title" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} autoFocus onKeyDown={e=>e.key==="Enter"&&handleAdd()} />
              <textarea className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none h-20" placeholder="Description (optional)" value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground font-semibold mb-1 block">Category</label>
                  <select className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value as Task["category"]}))}>
                    {CATEGORIES.map(c=><option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground font-semibold mb-1 block">Priority</label>
                  <select className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value as Task["priority"]}))}>
                    {PRIORITIES.map(p=><option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-semibold mb-1 block">Due date (optional)</label>
                <input type="date" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 [color-scheme:dark]" value={form.dueDate} onChange={e=>setForm(f=>({...f,dueDate:e.target.value}))} />
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={handleAdd} disabled={!form.title.trim()} className="flex-1 bg-primary text-primary-foreground py-2.5 rounded-lg text-sm font-bold hover:opacity-90 disabled:opacity-40">Add Task</button>
              <button onClick={()=>setShowAdd(false)} className="px-4 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-muted">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Tabs + count */}
      <div className="flex items-center justify-between">
        <div className="flex gap-0 bg-muted/30 border border-border rounded-lg p-1">
          {(["pending","completed","all"] as Tab[]).map(t=>(
            <button key={t} onClick={()=>setTab(t)} className={`px-4 py-1.5 rounded-md text-sm font-semibold capitalize transition-all ${tab===t?"bg-card text-foreground shadow-sm":"text-muted-foreground hover:text-foreground"}`}>
              {t==="all"?"All Tasks":t==="pending"?"Pending":"Completed"}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" d="M3 6h18M6 12h12M9 18h6"/></svg>
          {filtered.length} tasks
        </div>
      </div>

      {/* Task list */}
      <div className="bg-card border border-card-border rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <svg className="w-12 h-12 text-muted-foreground/30 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            <p className="text-muted-foreground text-sm">No tasks found in this view.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map(t=>(
              <div key={t.id} className={`flex items-center gap-4 px-5 py-4 hover:bg-muted/10 transition-colors ${t.completed?"opacity-60":""}`}>
                <button onClick={()=>!t.completed&&handleComplete(t.id)} className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${t.completed?"bg-primary border-primary text-primary-foreground":"border-muted-foreground/40 hover:border-primary"}`}>
                  {t.completed && <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M20.285 2l-11.285 11.567-5.286-5.011-3.714 3.716 9 8.728 15-15.285z"/></svg>}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold text-foreground ${t.completed?"line-through":""}`}>{t.title}</p>
                  {t.description && <p className="text-xs text-muted-foreground mt-0.5 truncate">{t.description}</p>}
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${catColor(t.category)}`}>{t.category}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize ${priorityColor(t.priority)}`}>{t.priority}</span>
                    {t.dueDate && <span className="text-xs text-muted-foreground">Due: {t.dueDate}</span>}
                    {t.completedAt && <span className="text-xs text-green-400 font-semibold">+10 XP</span>}
                  </div>
                </div>
                <button onClick={()=>handleDelete(t.id)} className="text-muted-foreground hover:text-red-400 transition-colors p-1 flex-shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
