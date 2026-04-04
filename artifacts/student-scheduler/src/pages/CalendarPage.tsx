import { useState } from "react";
import { getDateKey, isSunday, isHoliday, SPECIAL_HOLIDAYS } from "@/lib/data";
import { getCheckedTasks } from "@/lib/storage";
import type { UserProfile } from "@/lib/data";

interface Props { profile: UserProfile }

export default function CalendarPage({ profile }: Props) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState<Date | null>(null);

  const monthStart = new Date(viewYear, viewMonth, 1);
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const startPad = monthStart.getDay();
  const monthName = monthStart.toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  function prev() { if (viewMonth === 0) { setViewYear(y=>y-1); setViewMonth(11); } else setViewMonth(m=>m-1); }
  function next() { if (viewMonth === 11) { setViewYear(y=>y+1); setViewMonth(0);  } else setViewMonth(m=>m+1); }

  const todayKey = getDateKey(today);

  const upcomingHolidays = Object.entries(SPECIAL_HOLIDAYS)
    .map(([key, name]) => { const [mm,dd] = key.split("-").map(Number); return { d: new Date(viewYear, mm-1, dd), name }; })
    .filter(h => h.d >= today)
    .sort((a,b) => a.d.getTime()-b.d.getTime())
    .slice(0, 6);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <div className="bg-gradient-to-br from-violet-600 to-indigo-700 rounded-2xl p-5 text-white shadow-xl">
        <h1 className="text-2xl font-display font-bold">Calendar</h1>
        <p className="text-white/70 text-sm mt-1">Track your days, holidays & progress</p>
      </div>

      {/* Month nav */}
      <div className="bg-card rounded-2xl border border-card-border shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b bg-muted/30">
          <button onClick={prev} className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center font-bold text-lg transition-colors text-foreground">‹</button>
          <h2 className="font-display font-bold text-sm text-foreground">{monthName}</h2>
          <button onClick={next} className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center font-bold text-lg transition-colors text-foreground">›</button>
        </div>

        <div className="grid grid-cols-7 border-b">
          {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d => (
            <div key={d} className={`py-2 text-center text-xs font-bold ${d==="Sun" ? "text-rose-500" : "text-muted-foreground"}`}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {Array.from({ length: startPad }, (_,i) => <div key={`p${i}`} className="h-12 border-r border-b border-border" />)}
          {Array.from({ length: daysInMonth }, (_,i) => {
            const day = i+1;
            const d   = new Date(viewYear, viewMonth, day);
            const key = getDateKey(d);
            const holiday = isHoliday(d);
            const sunday  = isSunday(d);
            const isToday = key === todayKey;
            const isPast  = d < new Date(today.getFullYear(), today.getMonth(), today.getDate());
            const isFuture = d > today;
            const tasks   = getCheckedTasks(profile.id, key);
            const checked = Object.values(tasks).filter(Boolean).length;
            const isSel   = selected ? getDateKey(selected) === key : false;

            let bg = "hover:bg-muted/50";
            let text = "text-foreground";
            if (isToday)       { bg = "bg-primary/15 ring-2 ring-primary ring-inset"; text = "text-primary font-bold"; }
            else if (sunday)   { bg = "bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100"; text = "text-rose-500 font-semibold"; }
            else if (holiday)  { bg = "bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100"; text = "text-amber-700 dark:text-amber-400 font-semibold"; }
            else if (isFuture) text = "text-muted-foreground";
            if (isSel && !isToday) bg += " ring-2 ring-violet-400 ring-inset";

            const dot = (checked > 0 && isPast) ? "bg-green-400" : (isPast && !sunday && !holiday) ? "bg-red-300" : "";

            return (
              <button key={day} onClick={() => setSelected(d)}
                className={`h-12 border-r border-b border-border flex flex-col items-center justify-center cursor-pointer transition-all ${bg} ${(day+startPad)%7===0?"border-r-0":""}`}>
                <span className={`text-sm leading-none ${text}`}>{day}</span>
                {dot && <span className={`w-1.5 h-1.5 rounded-full mt-0.5 ${dot}`} />}
                {holiday && <span className="text-xs leading-none">⭐</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 px-1">
        {[
          { el: <span className="w-4 h-4 rounded bg-primary/20 ring-2 ring-primary ring-inset inline-block" />, label: "Today" },
          { el: <span className="w-4 h-4 rounded bg-rose-100 dark:bg-rose-900/40 inline-block" />,              label: "Sunday" },
          { el: <span className="w-4 h-4 rounded bg-amber-100 dark:bg-amber-900/40 inline-block" />,            label: "Holiday ⭐" },
          { el: <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />,                            label: "Tasks done" },
        ].map((l,i) => (
          <div key={i} className="flex items-center gap-1.5">{l.el}<span className="text-xs text-muted-foreground">{l.label}</span></div>
        ))}
      </div>

      {/* Selected day detail */}
      {selected && (() => {
        const dk = getDateKey(selected);
        const tasks = getCheckedTasks(profile.id, dk);
        const c = Object.values(tasks).filter(Boolean).length;
        const t = Object.keys(tasks).length;
        const holiday = isHoliday(selected);
        const sunday  = isSunday(selected);
        return (
          <div className="bg-card border border-card-border rounded-2xl p-4 shadow-sm fade-in-up">
            <h3 className="font-display font-bold text-foreground">{selected.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}</h3>
            {holiday && <p className="text-amber-600 dark:text-amber-400 text-sm mt-1">Holiday: {holiday}</p>}
            {sunday && !holiday && <p className="text-rose-500 text-sm mt-1">Sunday Rest Day</p>}
            {t > 0
              ? <p className="text-muted-foreground text-sm mt-2">{c} of {t} tasks completed {c===t?"✓":""}</p>
              : <p className="text-muted-foreground text-sm mt-2">No activity recorded for this day yet.</p>}
          </div>
        );
      })()}

      {/* Upcoming holidays */}
      <div>
        <h3 className="font-display font-bold text-foreground mb-3">Upcoming Holidays</h3>
        <div className="space-y-2">
          {upcomingHolidays.map(({d, name}) => (
            <div key={name} className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/20 border border-amber-200 dark:border-amber-700 rounded-xl p-3 flex items-center gap-3">
              <span className="text-2xl">⭐</span>
              <div>
                <p className="font-bold text-amber-800 dark:text-amber-400 text-sm">{name}</p>
                <p className="text-amber-600 dark:text-amber-500 text-xs">{d.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
