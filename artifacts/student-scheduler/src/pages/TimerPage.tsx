import { useState, useEffect, useRef } from "react";

type TimerMode = "pomodoro" | "shortbreak" | "longbreak" | "nap" | "custom";

const PRESETS: { id: TimerMode; label: string; minutes: number; icon: string; color: string }[] = [
  { id: "pomodoro", label: "Pomodoro", minutes: 25, icon: "🍅", color: "from-red-500 to-rose-600" },
  { id: "shortbreak", label: "Short Break", minutes: 5, icon: "☕", color: "from-teal-500 to-emerald-600" },
  { id: "longbreak", label: "Long Break", minutes: 20, icon: "🌿", color: "from-blue-500 to-cyan-600" },
  { id: "nap", label: "Power Nap", minutes: 20, icon: "😴", color: "from-indigo-500 to-purple-600" },
  { id: "custom", label: "Custom", minutes: 30, icon: "⚙️", color: "from-amber-500 to-orange-600" },
];

export default function TimerPage() {
  const [mode, setMode] = useState<TimerMode>("pomodoro");
  const [customMin, setCustomMin] = useState(30);
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(25 * 60);
  const [finished, setFinished] = useState(false);
  const [sessions, setSessions] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const preset = PRESETS.find(p => p.id === mode)!;
  const totalSeconds = mode === "custom" ? customMin * 60 : preset.minutes * 60;

  useEffect(() => {
    setRemaining(totalSeconds);
    setRunning(false);
    setFinished(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, [mode, customMin]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setRemaining(r => {
          if (r <= 1) {
            clearInterval(intervalRef.current!);
            setRunning(false);
            setFinished(true);
            if (mode === "pomodoro") setSessions(s => s + 1);
            return 0;
          }
          return r - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, mode]);

  const reset = () => { setRemaining(totalSeconds); setRunning(false); setFinished(false); };
  const toggleRun = () => { if (finished) { reset(); } else { setRunning(r => !r); } };

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  const progress = 1 - remaining / totalSeconds;
  const circumference = 2 * Math.PI * 88;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-6">
      <div className={`bg-gradient-to-br ${preset.color} rounded-2xl p-5 text-white shadow-lg`}>
        <h1 className="text-2xl font-bold">Focus Timer</h1>
        <p className="text-white/70 text-sm mt-1">Stay on task, one session at a time</p>
        <p className="text-white/60 text-xs mt-1">{sessions} pomodoro{sessions !== 1 ? "s" : ""} completed today</p>
      </div>

      {/* Mode selector */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4">
        {PRESETS.map(p => (
          <button key={p.id} onClick={() => setMode(p.id)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold transition-all ${mode === p.id ? "bg-foreground text-background shadow" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
            {p.icon} {p.label}
          </button>
        ))}
      </div>

      {mode === "custom" && (
        <div className="flex items-center gap-3 bg-card border rounded-xl px-4 py-3">
          <label className="text-sm font-medium text-foreground">Duration (minutes):</label>
          <input type="number" min={1} max={180} value={customMin}
            onChange={e => setCustomMin(Math.max(1, Math.min(180, Number(e.target.value))))}
            className="w-20 text-center border rounded-lg px-2 py-1.5 text-sm font-bold bg-muted" />
        </div>
      )}

      {/* Clock */}
      <div className="flex flex-col items-center gap-6">
        <div className="relative w-52 h-52">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="88" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
            <circle cx="100" cy="100" r="88" fill="none"
              stroke={finished ? "hsl(var(--primary))" : running ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))"}
              strokeWidth="8" strokeLinecap="round"
              strokeDasharray={circumference} strokeDashoffset={dashOffset}
              style={{ transition: "stroke-dashoffset 1s linear" }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-bold font-mono tracking-tight text-foreground">{mm}:{ss}</span>
            <span className="text-sm text-muted-foreground mt-1">{preset.icon} {preset.label}</span>
            {finished && <span className="text-xs text-primary font-semibold mt-1 animate-bounce">Time's up!</span>}
          </div>
        </div>

        <div className="flex gap-4">
          <button onClick={toggleRun}
            className={`px-10 py-3 rounded-full font-bold text-white transition-all shadow-md text-sm ${running ? "bg-amber-500 hover:bg-amber-600" : finished ? "bg-green-500 hover:bg-green-600" : "bg-primary hover:bg-primary/90"}`}>
            {running ? "⏸ Pause" : finished ? "↺ Restart" : "▶ Start"}
          </button>
          <button onClick={reset} className="px-6 py-3 rounded-full font-semibold text-muted-foreground bg-muted hover:bg-muted/80 transition-all text-sm">Reset</button>
        </div>
      </div>

      {/* Tips for each mode */}
      <div className="bg-card border rounded-xl p-4 space-y-2">
        <p className="font-semibold text-sm text-foreground">How to use this timer</p>
        {mode === "pomodoro" && <p className="text-muted-foreground text-sm">Work with full focus for 25 minutes. No checking phones. No distractions. Just pure deep work.</p>}
        {mode === "shortbreak" && <p className="text-muted-foreground text-sm">Step away from your desk. Drink water, stretch, look out the window. Don't start any new tasks.</p>}
        {mode === "longbreak" && <p className="text-muted-foreground text-sm">Take a real break — walk around, have a snack, rest your eyes. You've earned it after 4 pomodoros.</p>}
        {mode === "nap" && <p className="text-muted-foreground text-sm">Lie down, close your eyes. 20 minutes is the perfect nap: restores alertness without grogginess. Set this timer and let go.</p>}
        {mode === "custom" && <p className="text-muted-foreground text-sm">Set any duration you need. Great for timed practice tests, revision sessions, or any custom block from your schedule.</p>}
      </div>

      {/* Session log */}
      {sessions > 0 && (
        <div className="flex gap-2 flex-wrap">
          {Array.from({ length: sessions }, (_, i) => (
            <span key={i} className="text-xl" title={`Session ${i + 1}`}>🍅</span>
          ))}
          <span className="text-xs text-muted-foreground self-end ml-1">{sessions} session{sessions !== 1 ? "s" : ""} — great work!</span>
        </div>
      )}
    </div>
  );
}
