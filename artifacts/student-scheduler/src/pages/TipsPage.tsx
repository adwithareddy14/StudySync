import { useState } from "react";

type TipCategory = "focus" | "sleep" | "study" | "wellbeing";

const TIPS: Record<TipCategory, { title: string; icon: string; color: string; items: { heading: string; body: string }[] }> = {
  focus: {
    title: "Focus & Concentration",
    icon: "🎯",
    color: "from-violet-500 to-purple-600",
    items: [
      { heading: "Pomodoro Technique", body: "Study for 25 minutes, then take a 5-minute break. After 4 sessions, take a 20-minute break. This prevents burnout and maintains sharp focus." },
      { heading: "Remove Distractions First", body: "Put your phone in another room or use app blockers before you start. You can't fight distractions — remove them entirely." },
      { heading: "Single-tasking wins", body: "Multitasking reduces quality by 40%. Open one book, one subject, one goal at a time. Close all other tabs." },
      { heading: "Body-doubling", body: "Study with another person silently (even virtually). The social pressure of another person working keeps you accountable." },
      { heading: "Cold water trick", body: "Splash cold water on your face before a study session. It activates the mammalian diving reflex and sharpens alertness instantly." },
      { heading: "Your peak hours", body: "Identify if you're a morning or evening person. Your peak cognitive hours give you 30% more retention — guard that time fiercely." },
    ]
  },
  sleep: {
    title: "Sleep & Recovery",
    icon: "🌙",
    color: "from-indigo-600 to-blue-700",
    items: [
      { heading: "7–8 hrs is non-negotiable", body: "Sleep is when your brain consolidates everything you studied. Losing 1 hour of sleep for 2 weeks equals performance equal to 2 days without sleep." },
      { heading: "Power nap (20 min)", body: "A 20-minute nap between 4:30–5 PM (as in your schedule) boosts alertness by 30% without grogginess. Set an alarm — sleeping past 25 min causes sleep inertia." },
      { heading: "No screens 30 min before bed", body: "Blue light suppresses melatonin by 50%. Switch to low lighting, journaling, or light reading after 11 PM." },
      { heading: "Same sleep time daily", body: "Your circadian rhythm is a biological clock. Irregular sleep times confuse it and reduce deep (REM) sleep quality significantly." },
      { heading: "Cool room = better sleep", body: "Sleep quality peaks at 16–19°C. A fan or open window can make a significant difference to how refreshed you feel in the morning." },
      { heading: "Don't study in bed", body: "Your brain associates bed with sleep. Studying there weakens both associations. Have a dedicated study spot — even if it's just a chair." },
    ]
  },
  study: {
    title: "Study Strategies",
    icon: "📚",
    color: "from-emerald-500 to-teal-600",
    items: [
      { heading: "Active recall > re-reading", body: "Instead of reading your notes again, close the book and try to recall everything from memory. This is the most powerful learning technique known to science." },
      { heading: "Spaced repetition", body: "Review a topic after 1 day, then 3 days, then a week, then a month. Each time, the memory strengthens. Apps like Anki automate this." },
      { heading: "Feynman technique", body: "After learning something, explain it out loud as if teaching a 10-year-old. Gaps in your explanation reveal gaps in your understanding." },
      { heading: "Mind maps for complex topics", body: "For subjects with many interconnected ideas, draw a visual map rather than bullet points. Spatial memory is powerful for recall." },
      { heading: "Study the hard stuff first", body: "Your willpower depletes as the day goes on. Tackle the most difficult subject when you're freshest — the first 30 minutes of a session." },
      { heading: "Teach to learn", body: "Explain topics to each other (Adwitha & Honey). Peer teaching dramatically increases retention and exposes what you haven't fully grasped." },
    ]
  },
  wellbeing: {
    title: "Mind & Wellbeing",
    icon: "🌿",
    color: "from-rose-500 to-pink-600",
    items: [
      { heading: "2 minutes of deep breathing", body: "Box breathing: inhale 4s → hold 4s → exhale 4s → hold 4s. Repeat 4 times. This activates the parasympathetic nervous system and calms exam anxiety immediately." },
      { heading: "Hydrate consistently", body: "A 2% drop in hydration reduces cognitive performance by up to 10%. Keep a water bottle at your desk and drink before you feel thirsty." },
      { heading: "Celebrate small wins", body: "Each tick on your schedule is a win. Acknowledge it consciously. Dopamine from small victories fuels motivation for the next task." },
      { heading: "Limit caffeine after 2 PM", body: "Caffeine has a half-life of 5–6 hours. Tea/coffee at 3 PM still has half its strength at 9 PM, directly reducing sleep quality." },
      { heading: "Movement every hour", body: "Stand up, stretch, or walk for 2 minutes every hour. Sitting still for long periods reduces blood flow to the brain — even a short walk reverses this." },
      { heading: "Progress not perfection", body: "A bad day doesn't erase your streak or your potential. Missing one session is a comma, not a full stop. Just show up tomorrow." },
    ]
  }
};

export default function TipsPage() {
  const [active, setActive] = useState<TipCategory>("focus");
  const data = TIPS[active];

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <div className={`bg-gradient-to-br ${data.color} rounded-2xl p-5 text-white shadow-lg transition-all duration-300`}>
        <div className="flex items-center gap-3">
          <span className="text-4xl">{data.icon}</span>
          <div>
            <h1 className="text-2xl font-bold">{data.title}</h1>
            <p className="text-white/70 text-sm mt-0.5">Science-backed tips for students</p>
          </div>
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4">
        {(Object.entries(TIPS) as [TipCategory, typeof TIPS[TipCategory]][]).map(([key, val]) => (
          <button key={key}
            onClick={() => setActive(key)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all ${active === key ? "bg-foreground text-background shadow" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
            <span>{val.icon}</span> {val.title.split(" ")[0]}
          </button>
        ))}
      </div>

      {/* Tips list */}
      <div className="space-y-3">
        {data.items.map((tip, i) => (
          <TipCard key={`${active}-${i}`} tip={tip} index={i} />
        ))}
      </div>

      {/* Bottom note */}
      <div className="bg-muted/40 rounded-xl p-4 text-center">
        <p className="text-muted-foreground text-xs">These tips are designed specifically for your schedule. Consistency is the key — small daily improvements compound into extraordinary results.</p>
      </div>
    </div>
  );
}

function TipCard({ tip, index }: { tip: { heading: string; body: string }; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      onClick={() => setOpen(o => !o)}
      className="w-full text-left bg-card border rounded-xl p-4 hover:shadow-sm transition-all fade-in-up"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold flex-shrink-0">{index + 1}</span>
          <p className="font-semibold text-sm text-foreground">{tip.heading}</p>
        </div>
        <span className={`text-muted-foreground text-lg transition-transform duration-200 ${open ? "rotate-90" : ""}`}>›</span>
      </div>
      {open && <p className="text-muted-foreground text-sm mt-3 leading-relaxed pl-10">{tip.body}</p>}
    </button>
  );
}
