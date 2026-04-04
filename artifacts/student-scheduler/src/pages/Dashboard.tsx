import { useState, useEffect, useCallback } from "react";
import { DAILY_SCHEDULES, HOLIDAY_SCHEDULE, USERS, UserId, getDateKey, isRestDay, isSunday, isHoliday, getTodayQuote, getStreakCompliment, getCategoryColor } from "@/lib/data";
import { getCheckedTasks, setCheckedTasks, getStreak, updateStreak } from "@/lib/storage";

interface Props { userId: UserId; }

export default function Dashboard({ userId }: Props) {
  const today = new Date();
  const dateKey = getDateKey(today);
  const restDay = isRestDay(today);
  const holidayName = isHoliday(today);
  const user = USERS[userId];
  const quote = getTodayQuote();

  const tasks = restDay ? HOLIDAY_SCHEDULE : DAILY_SCHEDULES[userId];
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [streakData, setStreakData] = useState({ streak: 0, lastDate: "" });
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    setChecked(getCheckedTasks(userId, dateKey));
    setStreakData(getStreak(userId));
  }, [userId, dateKey]);

  const toggle = useCallback((id: string) => {
    setChecked(prev => {
      const next = { ...prev, [id]: !prev[id] };
      setCheckedTasks(userId, dateKey, next);
      const allDone = tasks.every(t => next[t.id]);
      if (allDone) {
        updateStreak(userId, dateKey, true);
        setStreakData(getStreak(userId));
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3000);
      }
      return next;
    });
  }, [userId, dateKey, tasks]);

  const doneCount = tasks.filter(t => checked[t.id]).length;
  const progress = Math.round((doneCount / tasks.length) * 100);

  const dateLabel = today.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  function formatTime(t: string) {
    const [h, m] = t.split(":").map(Number);
    const ampm = h < 12 ? "AM" : "PM";
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
  }

  const currentHour = today.getHours();
  const currentMin = today.getMinutes();

  function isCurrentTask(start: string, end: string) {
    const [sh, sm] = start.split(":").map(Number);
    let [eh, em] = end.split(":").map(Number);
    if (eh === 0 && em === 0) { eh = 24; }
    const nowMin = currentHour * 60 + currentMin;
    const startMin = sh * 60 + sm;
    const endMin = eh * 60 + em;
    return nowMin >= startMin && nowMin < endMin;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      {showConfetti && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center">
          <div className="bg-gradient-to-r from-yellow-400 to-pink-500 text-white text-2xl font-bold px-8 py-4 rounded-2xl shadow-2xl animate-bounce">
            All Done! Amazing! {user.avatar}
          </div>
        </div>
      )}

      {/* Date & User Banner */}
      <div className={`rounded-2xl p-5 text-white shadow-lg ${userId === "user1" ? "bg-gradient-to-br from-pink-500 via-rose-400 to-orange-400" : "bg-gradient-to-br from-indigo-600 via-violet-500 to-purple-600"}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/80 text-sm font-medium">{dateLabel}</p>
            <h1 className="text-2xl font-bold mt-1">
              Good {currentHour < 12 ? "Morning" : currentHour < 17 ? "Afternoon" : "Evening"}, {user.name}!
            </h1>
            {isSunday(today) && <span className="inline-block bg-white/25 text-white text-xs font-semibold px-2 py-0.5 rounded-full mt-1">Sunday — Rest Day</span>}
            {holidayName && <span className="inline-block bg-white/25 text-white text-xs font-semibold px-2 py-0.5 rounded-full mt-1">{holidayName} — Holiday</span>}
          </div>
          <div className="text-5xl">{user.avatar}</div>
        </div>

        {/* Progress */}
        <div className="mt-4">
          <div className="flex justify-between text-sm text-white/90 mb-1">
            <span>{doneCount} / {tasks.length} tasks</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2.5 bg-white/25 rounded-full overflow-hidden">
            <div className="h-full bg-white rounded-full transition-all duration-700" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      {/* Streak + Quote row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-amber-50 to-yellow-100 border border-amber-200 rounded-xl p-4 streak-pulse">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl">🔥</span>
            <span className="font-bold text-amber-700 text-xl">{streakData.streak}</span>
            <span className="text-amber-600 text-sm font-medium">day streak</span>
          </div>
          <p className="text-amber-700 text-xs font-medium leading-snug">{getStreakCompliment(streakData.streak)}</p>
        </div>
        <div className="bg-gradient-to-br from-violet-50 to-purple-100 border border-purple-200 rounded-xl p-4">
          <p className="text-purple-800 text-xs font-semibold mb-1">Quote of the Day</p>
          <p className="text-purple-900 text-xs font-medium leading-snug italic">"{quote.text}"</p>
          <p className="text-purple-500 text-xs mt-1">— {quote.author}</p>
        </div>
      </div>

      {/* Schedule */}
      <div className="space-y-2">
        <h2 className="text-lg font-bold text-foreground px-1">Today's Schedule</h2>
        <p className="text-xs text-muted-foreground px-1 -mt-1">Tick each block as you complete it</p>
        {tasks.map((task, i) => {
          const done = !!checked[task.id];
          const active = isCurrentTask(task.startTime, task.endTime);
          return (
            <button
              key={task.id}
              onClick={() => toggle(task.id)}
              className={`w-full text-left rounded-xl border-2 p-4 transition-all duration-200 fade-in-up ${
                done
                  ? "bg-green-50 border-green-300 opacity-80"
                  : active
                  ? "border-purple-400 bg-purple-50 shadow-md"
                  : "bg-card border-border hover:border-purple-300 hover:shadow-sm"
              }`}
              style={{ animationDelay: `${i * 30}ms` }}
            >
              <div className="flex items-center gap-3">
                {/* Checkbox */}
                <div className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${done ? "bg-green-500 border-green-500 check-pop" : "border-gray-300"}`}>
                  {done && <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                </div>
                <span className="text-xl">{task.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className={`font-semibold text-sm ${done ? "line-through text-muted-foreground" : active ? "text-purple-800" : "text-foreground"}`}>
                    {task.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatTime(task.startTime)} – {task.endTime === "00:00" ? "12:00 AM" : formatTime(task.endTime)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {active && !done && <span className="text-xs font-bold text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full animate-pulse">Now</span>}
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${getCategoryColor(task.category)}`}>{task.category}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Improvement tips based on completion */}
      {doneCount > 0 && (
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-4">
          <h3 className="text-emerald-800 font-bold text-sm mb-2">Progress Insights</h3>
          {progress === 100 ? (
            <p className="text-emerald-700 text-sm">Phenomenal! You've completed every block today. Your consistency is building something extraordinary. Keep this up!</p>
          ) : progress >= 75 ? (
            <p className="text-emerald-700 text-sm">Almost there! You're doing brilliantly. Just a few more blocks left — finish strong and claim today!</p>
          ) : progress >= 50 ? (
            <p className="text-emerald-700 text-sm">Great halfway point! Stay consistent — the second half of the day is where champions are made.</p>
          ) : progress >= 25 ? (
            <p className="text-emerald-700 text-sm">Good start! Keep building the momentum. Each tick is a small win that adds up to a big day.</p>
          ) : (
            <p className="text-emerald-700 text-sm">You've started — and that's what counts! Focus on one block at a time.</p>
          )}
        </div>
      )}
    </div>
  );
}
