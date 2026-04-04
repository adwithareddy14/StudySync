import { useState } from "react";
import { getDateKey, isSunday, isHoliday, SPECIAL_HOLIDAYS } from "@/lib/data";
import { getCheckedTasks } from "@/lib/storage";
import type { UserId } from "@/lib/data";

interface Props { userId: UserId; }

export default function CalendarPage({ userId }: Props) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState<Date | null>(null);

  const monthStart = new Date(viewYear, viewMonth, 1);
  const monthEnd = new Date(viewYear, viewMonth + 1, 0);
  const startPad = monthStart.getDay();
  const daysInMonth = monthEnd.getDate();

  const monthName = monthStart.toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  function prev() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  }
  function next() {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  }

  function getDayInfo(day: number) {
    const d = new Date(viewYear, viewMonth, day);
    const dateKey = getDateKey(d);
    const holiday = isHoliday(d);
    const sunday = isSunday(d);
    const isToday = dateKey === getDateKey(today);
    const tasks = getCheckedTasks(userId, dateKey);
    const checkedCount = Object.values(tasks).filter(Boolean).length;
    return { d, dateKey, holiday, sunday, isToday, checkedCount };
  }

  const upcomingHolidays = Object.entries(SPECIAL_HOLIDAYS)
    .map(([key, name]) => {
      const [mm, dd] = key.split("-").map(Number);
      const d = new Date(viewYear, mm - 1, dd);
      return { d, name };
    })
    .filter(h => h.d >= today)
    .sort((a, b) => a.d.getTime() - b.d.getTime())
    .slice(0, 6);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-violet-600 to-indigo-700 rounded-2xl p-5 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Calendar</h1>
        <p className="text-white/70 text-sm mt-1">Track your days, holidays & progress</p>
      </div>

      {/* Month Nav */}
      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b bg-muted/30">
          <button onClick={prev} className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center text-lg font-bold transition-colors">‹</button>
          <h2 className="font-bold text-base text-foreground">{monthName}</h2>
          <button onClick={next} className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center text-lg font-bold transition-colors">›</button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 border-b">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
            <div key={d} className={`py-2 text-center text-xs font-semibold ${d === "Sun" ? "text-rose-500" : "text-muted-foreground"}`}>{d}</div>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-7">
          {Array.from({ length: startPad }, (_, i) => (
            <div key={`pad-${i}`} className="h-12 border-r border-b" />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const { holiday, sunday, isToday, checkedCount } = getDayInfo(day);
            const d = new Date(viewYear, viewMonth, day);
            const isPast = d < new Date(today.getFullYear(), today.getMonth(), today.getDate());
            const isFuture = d > today;
            const isSel = selected ? getDateKey(selected) === getDateKey(d) : false;

            let bgClass = "hover:bg-muted/50";
            let textClass = "text-foreground";
            let dotColor = "";

            if (isToday) { bgClass = "bg-violet-100 ring-2 ring-violet-500 ring-inset"; textClass = "text-violet-800 font-bold"; }
            else if (sunday) { bgClass = "bg-rose-50 hover:bg-rose-100"; textClass = "text-rose-500 font-semibold"; }
            else if (holiday) { bgClass = "bg-amber-50 hover:bg-amber-100"; textClass = "text-amber-700 font-semibold"; }
            else if (isFuture) { textClass = "text-muted-foreground"; }

            if (isSel && !isToday) bgClass += " ring-2 ring-violet-400 ring-inset";
            if (checkedCount > 0 && isPast) dotColor = "bg-green-400";
            else if (isPast && !sunday && !holiday) dotColor = "bg-red-300";

            return (
              <button
                key={day}
                onClick={() => setSelected(d)}
                className={`h-12 border-r border-b flex flex-col items-center justify-center relative cursor-pointer transition-all ${bgClass} ${(day + startPad) % 7 === 0 ? "border-r-0" : ""}`}
              >
                <span className={`text-sm leading-none ${textClass}`}>{day}</span>
                {dotColor && <span className={`w-1 h-1 rounded-full mt-0.5 ${dotColor}`} />}
                {holiday && <span className="text-xs leading-none">⭐</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 px-1">
        {[
          { color: "bg-violet-200", label: "Today" },
          { color: "bg-rose-100 border border-rose-200", label: "Sunday" },
          { color: "bg-amber-100 border border-amber-200", label: "Holiday ⭐" },
          { color: "bg-green-400", label: "Tasks done", dot: true },
        ].map(l => (
          <div key={l.label} className="flex items-center gap-1.5">
            {l.dot ? <span className="w-2.5 h-2.5 rounded-full bg-green-400" /> : <span className={`w-4 h-4 rounded ${l.color}`} />}
            <span className="text-xs text-muted-foreground">{l.label}</span>
          </div>
        ))}
      </div>

      {/* Selected day detail */}
      {selected && (() => {
        const dateKey = getDateKey(selected);
        const tasks = getCheckedTasks(userId, dateKey);
        const checked = Object.values(tasks).filter(Boolean).length;
        const total = Object.keys(tasks).length;
        const holiday = isHoliday(selected);
        const sunday = isSunday(selected);
        return (
          <div className="bg-card border rounded-xl p-4 shadow-sm">
            <h3 className="font-bold text-foreground">
              {selected.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
            </h3>
            {holiday && <p className="text-amber-600 text-sm mt-1">Holiday: {holiday}</p>}
            {sunday && !holiday && <p className="text-rose-500 text-sm mt-1">Sunday Rest Day</p>}
            {total > 0 ? (
              <p className="text-muted-foreground text-sm mt-2">{checked} of {total} tasks completed</p>
            ) : (
              <p className="text-muted-foreground text-sm mt-2">No activity recorded for this day</p>
            )}
          </div>
        );
      })()}

      {/* Upcoming Holidays */}
      <div>
        <h3 className="font-bold text-foreground mb-3 px-1">Upcoming Holidays</h3>
        <div className="space-y-2">
          {upcomingHolidays.map(({ d, name }) => (
            <div key={name} className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-3 flex items-center gap-3">
              <span className="text-2xl">⭐</span>
              <div>
                <p className="font-semibold text-amber-800 text-sm">{name}</p>
                <p className="text-amber-600 text-xs">{d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
