import { useState, useEffect } from "react";
import type { UserProfile, ScheduleBlock } from "@/lib/data";
import { getDateKey, BLOCK_CATEGORIES } from "@/lib/data";
import { loadScheduleBlocks, addScheduleBlock, toggleScheduleBlock, deleteScheduleBlock } from "@/lib/storage";

interface Props { profile: UserProfile; }

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS   = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

export default function SchedulePage({ profile }: Props) {
  const today = new Date();
  const [viewYear,  setViewYear]  = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selected,  setSelected]  = useState<Date>(today);
  const [blocks,    setBlocks]    = useState<ScheduleBlock[]>([]);
  const [showForm,  setShowForm]  = useState(false);
  const [form, setForm] = useState({ title:"", startTime:"09:00", endTime:"10:00", category:"study" as ScheduleBlock["category"] });
  const [formErr, setFormErr] = useState("");

  const selKey = getDateKey(selected);

  useEffect(() => {
    setBlocks(loadScheduleBlocks(profile.id, selKey));
  }, [profile.id, selKey]);

  function reload() { setBlocks(loadScheduleBlocks(profile.id, selKey)); }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault(); setFormErr("");
    if (!form.title.trim()) { setFormErr("Please enter a title."); return; }
    if (form.startTime >= form.endTime) { setFormErr("End time must be after start time."); return; }
    addScheduleBlock(profile.id, selKey, { title:form.title.trim(), startTime:form.startTime, endTime:form.endTime, category:form.category });
    setForm({ title:"", startTime:"09:00", endTime:"10:00", category:"study" });
    setShowForm(false); reload();
  }

  function handleToggle(id: string) { toggleScheduleBlock(profile.id, selKey, id); reload(); }
  function handleDelete(id: string) { deleteScheduleBlock(profile.id, selKey, id); reload(); }

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth+1, 0).getDate();
  const todayKey = getDateKey(today);

  function prevMonth() { if (viewMonth===0) { setViewMonth(11); setViewYear(y=>y-1); } else setViewMonth(m=>m-1); }
  function nextMonth() { if (viewMonth===11) { setViewMonth(0); setViewYear(y=>y+1); } else setViewMonth(m=>m+1); }

  const selDateStr = selected.toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric", year:"numeric" });
  const done = blocks.filter(b=>b.completed).length;

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Schedule</h1>
        <p className="text-muted-foreground text-sm">Build and manage your own daily time blocks.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2 bg-card border border-card-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <button onClick={prevMonth} className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
            </button>
            <h2 className="font-display font-bold text-sm text-foreground">{MONTHS[viewMonth]} {viewYear}</h2>
            <button onClick={nextMonth} className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
            </button>
          </div>

          <div className="grid grid-cols-7 mb-1">
            {DAYS.map(d => <div key={d} className="text-center text-xs font-bold text-muted-foreground py-1">{d}</div>)}
          </div>

          <div className="grid grid-cols-7 gap-0.5">
            {Array.from({length: firstDay}).map((_,i) => <div key={`e${i}`}/>)}
            {Array.from({length: daysInMonth}).map((_,i) => {
              const day = i+1;
              const d = new Date(viewYear, viewMonth, day);
              const dk = getDateKey(d);
              const isToday = dk === todayKey;
              const isSel   = dk === selKey;
              const isSun   = d.getDay() === 0;
              return (
                <button key={day} onClick={() => setSelected(d)}
                  className={`aspect-square flex items-center justify-center rounded-lg text-xs font-semibold transition-all
                    ${isSel   ? "bg-primary text-primary-foreground shadow-md shadow-primary/30"
                    : isToday ? "bg-primary/20 text-primary font-bold"
                    : isSun   ? "text-red-400 hover:bg-red-500/10"
                    : "text-foreground hover:bg-muted/50"}`}>
                  {day}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-1.5 mt-4 pt-3 border-t border-border">
            <div className="flex items-center gap-2 text-xs text-muted-foreground"><div className="w-3 h-3 rounded bg-primary"/><span>Today / Selected</span></div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground"><div className="w-3 h-3 rounded bg-red-400/40 border border-red-400"/><span>Sunday</span></div>
          </div>
        </div>

        {/* Blocks panel */}
        <div className="lg:col-span-3 bg-card border border-card-border rounded-xl overflow-hidden flex flex-col" style={{minHeight:"500px"}}>
          <div className="p-5 border-b border-border flex items-start justify-between gap-3 flex-shrink-0">
            <div>
              <h2 className="font-display font-bold text-sm text-foreground">{selDateStr}</h2>
              {blocks.length > 0 && <p className="text-xs text-muted-foreground mt-0.5">{done}/{blocks.length} completed</p>}
            </div>
            <button onClick={() => setShowForm(s=>!s)}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-bold hover:opacity-90 transition-opacity flex-shrink-0">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg>
              Add Block
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleAdd} className="p-5 border-b border-border bg-muted/10 space-y-4 flex-shrink-0">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">New Schedule Block</p>
              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1 block">Title</label>
                <input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground/50"
                  placeholder="e.g. Study Mathematics, Morning Run, Lunch break…"
                  value={form.title} onChange={e => setForm(f=>({...f, title:e.target.value}))} autoFocus maxLength={60}/>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Start Time</label>
                  <input type="time" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 [color-scheme:dark]"
                    value={form.startTime} onChange={e => setForm(f=>({...f, startTime:e.target.value}))}/>
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">End Time</label>
                  <input type="time" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 [color-scheme:dark]"
                    value={form.endTime} onChange={e => setForm(f=>({...f, endTime:e.target.value}))}/>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Category</label>
                <div className="flex flex-wrap gap-1.5">
                  {BLOCK_CATEGORIES.map(c => (
                    <button type="button" key={c.id} onClick={() => setForm(f=>({...f, category:c.id}))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${form.category===c.id ? c.color+" ring-1 ring-current" : "border-border text-muted-foreground hover:bg-muted/30"}`}>
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
              {formErr && <p className="text-red-400 text-xs">{formErr}</p>}
              <div className="flex gap-2">
                <button type="submit" className="bg-primary text-primary-foreground px-5 py-2 rounded-lg text-sm font-bold hover:opacity-90">Add Block</button>
                <button type="button" onClick={() => { setShowForm(false); setFormErr(""); }} className="text-sm text-muted-foreground hover:text-foreground px-4 py-2 rounded-lg hover:bg-muted/30">Cancel</button>
              </div>
            </form>
          )}

          <div className="flex-1 overflow-y-auto p-5 space-y-2">
            {blocks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <svg className="w-12 h-12 text-muted-foreground/30 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}><rect x="3" y="4" width="18" height="18" rx="2"/><path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18"/><path strokeLinecap="round" strokeLinejoin="round" d="M12 14v4M10 16h4"/></svg>
                <p className="text-muted-foreground text-sm font-medium">No schedule blocks yet</p>
                <p className="text-muted-foreground/60 text-xs mt-1">Click "Add Block" to plan your day your way</p>
              </div>
            ) : (
              blocks.map(b => {
                const catDef = BLOCK_CATEGORIES.find(c=>c.id===b.category);
                return (
                  <div key={b.id} className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${b.completed ? "opacity-55 bg-muted/10 border-border" : "border-border hover:border-primary/30"}`}>
                    <button onClick={() => handleToggle(b.id)}
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${b.completed ? "bg-primary border-primary" : "border-primary/50 hover:border-primary"}`}>
                      {b.completed && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold ${b.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>{b.title}</p>
                      <p className="text-xs text-muted-foreground">{b.startTime} – {b.endTime}</p>
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border flex-shrink-0 ${catDef?.color ?? "bg-muted text-muted-foreground border-border"}`}>{catDef?.label ?? b.category}</span>
                    <button onClick={() => handleDelete(b.id)} className="text-muted-foreground/50 hover:text-red-400 transition-colors flex-shrink-0">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {blocks.length > 0 && (
            <div className="px-5 pb-5 flex-shrink-0">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5"><span>Day Progress</span><span>{done}/{blocks.length} blocks</span></div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all duration-500" style={{width:`${blocks.length > 0 ? Math.round(done/blocks.length*100) : 0}%`}}/>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
