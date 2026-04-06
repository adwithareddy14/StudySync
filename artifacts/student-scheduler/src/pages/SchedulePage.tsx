import { useState, useEffect } from "react";
import type { UserProfile } from "@/lib/data";
import { getScheduleForUser, HOLIDAY_SCHEDULE, isHoliday, isSunday, isRestDay, getDateKey, SPECIAL_HOLIDAYS } from "@/lib/data";
import { getCheckedTasks, setCheckedTasks } from "@/lib/storage";

interface Props { profile: UserProfile; }

const DAYS_ABBR = ["Su","Mo","Tu","We","Th","Fr","Sa"];

export default function SchedulePage({ profile }: Props) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState(today);
  const [autoPlanned, setAutoPlanned] = useState(false);
  const [checked, setChecked] = useState<Record<string,boolean>>({});

  const dk = getDateKey(selected);
  useEffect(() => {
    setChecked(getCheckedTasks(profile.id, dk));
    setAutoPlanned(false);
  }, [dk, profile.id]);

  const holiday = isHoliday(selected);
  const rest = isRestDay(selected);
  const schedule = rest ? HOLIDAY_SCHEDULE : getScheduleForUser(profile.dinnerTime);

  function toggle(id: string) {
    const next = { ...checked, [id]: !checked[id] };
    setChecked(next); setCheckedTasks(profile.id, dk, next);
  }
  function handleAutoPlan() { setAutoPlanned(true); }

  // calendar
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth+1, 0).getDate();
  const cells: (number|null)[] = [...Array(firstDay).fill(null), ...Array.from({length:daysInMonth},(_,i)=>i+1)];
  const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  const hasScheduleKeys = Object.keys(localStorage).filter(k=>k.startsWith(`zs_sched_${profile.id}_${viewYear}-${String(viewMonth+1).padStart(2,"0")}`));
  const hasScheduleDays = new Set(hasScheduleKeys.map(k=>k.split("_").at(-1)?.split("-")[2]));

  function isToday(d: number) { return d===today.getDate()&&viewMonth===today.getMonth()&&viewYear===today.getFullYear(); }
  function isSun(d: number) { return new Date(viewYear,viewMonth,d).getDay()===0; }
  function isHol(d: number) { const dt=new Date(viewYear,viewMonth,d); return !!isHoliday(dt); }

  const selectedDateStr = selected.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"});
  const completedCount = schedule.filter(s=>checked[s.id]).length;

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Schedule</h1>
        <p className="text-muted-foreground text-sm">Plan your days and view AI-generated itineraries.</p>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 flex-wrap text-xs">
        {[{color:"bg-orange-400",label:"Sunday"},{color:"bg-red-500",label:"Public Holiday"},{color:"bg-primary",label:"Today"},{color:"bg-violet-500",label:"Has Schedule"}].map(l=>(
          <div key={l.label} className="flex items-center gap-1.5"><div className={`w-2.5 h-2.5 rounded-full ${l.color}`}/><span className="text-muted-foreground">{l.label}</span></div>
        ))}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Calendar */}
        <div className="bg-card border border-card-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-base text-foreground">{monthNames[viewMonth]} {viewYear}</h2>
            <div className="flex gap-1">
              <button onClick={()=>{ if(viewMonth===0){setViewMonth(11);setViewYear(y=>y-1);}else setViewMonth(m=>m-1); }} className="w-7 h-7 rounded-full hover:bg-muted flex items-center justify-center text-muted-foreground text-xs">‹</button>
              <button onClick={()=>{ if(viewMonth===11){setViewMonth(0);setViewYear(y=>y+1);}else setViewMonth(m=>m+1); }} className="w-7 h-7 rounded-full hover:bg-muted flex items-center justify-center text-muted-foreground text-xs">›</button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 mb-2">
            {DAYS_ABBR.map(d=><div key={d} className="text-center text-xs font-semibold text-muted-foreground py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day,i)=>{
              if(!day) return <div key={i}/>;
              const isT = isToday(day); const isS = isSun(day); const isH = isHol(day);
              const hasSched = hasScheduleDays.has(String(day).padStart(2,"0"));
              const isSelected = day===selected.getDate()&&viewMonth===selected.getMonth()&&viewYear===selected.getFullYear();
              return (
                <button key={i} onClick={()=>setSelected(new Date(viewYear,viewMonth,day))}
                  className={`aspect-square w-full flex items-center justify-center text-sm rounded-full font-medium transition-all relative
                    ${isSelected?"bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/30":"hover:bg-muted/50"}
                    ${!isSelected&&isT?"ring-2 ring-primary text-primary":""}
                    ${!isSelected&&isH?"text-red-400":""}
                    ${!isSelected&&!isH&&isS?"text-orange-400":""}
                    ${!isSelected&&!isH&&!isS?"text-foreground":""}
                  `}>
                  {day}
                  {hasSched&&!isSelected&&<span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-violet-500"/>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Day detail */}
        <div className="bg-card border border-card-border rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><rect x="3" y="4" width="18" height="18" rx="2"/><path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18"/></svg>
              <h2 className="font-display font-bold text-sm text-foreground">{selectedDateStr}</h2>
            </div>
            <button onClick={handleAutoPlan} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-xs font-bold hover:opacity-90">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
              Auto-Plan Day
            </button>
          </div>

          {holiday && <div className="mb-3 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400 font-semibold">🎉 {holiday}</div>}
          {rest && !holiday && <div className="mb-3 px-3 py-2 bg-orange-500/10 border border-orange-500/20 rounded-lg text-xs text-orange-400 font-semibold">🌅 Sunday — rest day schedule</div>}

          {!autoPlanned ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
              <svg className="w-10 h-10 text-muted-foreground/30 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/></svg>
              <p className="text-sm font-semibold text-foreground">No AI schedule generated for this day.</p>
              <p className="text-xs text-muted-foreground mt-1">Generate an adaptive plan based on your active goals and tasks.</p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-1.5 min-h-0">
              <div className="text-xs text-muted-foreground mb-2">{completedCount}/{schedule.length} completed</div>
              {schedule.map(block=>(
                <div key={block.id} onClick={()=>toggle(block.id)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all ${checked[block.id]?"bg-primary/10 border border-primary/20 opacity-60":"bg-muted/20 hover:bg-muted/40 border border-transparent"}`}>
                  <span className="text-base flex-shrink-0">{block.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${checked[block.id]?"line-through text-muted-foreground":"text-foreground"}`}>{block.label}</p>
                    <p className="text-xs text-muted-foreground">{block.startTime} – {block.endTime}</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${checked[block.id]?"bg-primary border-primary":"border-muted-foreground/30"}`}>
                    {checked[block.id]&&<svg className="w-3 h-3 text-primary-foreground" fill="currentColor" viewBox="0 0 24 24"><path d="M20.285 2l-11.285 11.567-5.286-5.011-3.714 3.716 9 8.728 15-15.285z"/></svg>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
