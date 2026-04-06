export type DinnerTime = string;

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  dinnerTime: DinnerTime;
  createdAt: string;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  category: "Study" | "Exercise" | "Work" | "Personal" | "Health";
  priority: "low" | "medium" | "high";
  completed: boolean;
  dueDate?: string;
  createdAt: string;
  completedAt?: string;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description?: string;
  deadline?: string;
  status: "active" | "completed";
  createdAt: string;
  completedAt?: string;
}

export interface FocusSession {
  id: string;
  userId: string;
  duration: number; // minutes
  completedAt: string;
}

export const AVATAR_OPTIONS = [
  "🌸","🎯","⭐","🦋","🌙","🔥","🎨","🌿","🦁","🐬",
  "🌺","🎵","🦊","💎","🌈","🚀","🍀","🦅","🌻","🐻",
];

export const DEFAULT_DINNER_TIME = "19:00";

export const XP_PER_TASK = 10;
export const XP_PER_PUZZLE = 5;
export const XP_PER_FOCUS = 15;

export const LEVEL_THRESHOLDS = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200, 4000];

export function getLevel(xp: number): { level: number; current: number; needed: number; progress: number } {
  let level = 1;
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) { level = i + 1; break; }
  }
  const current = xp - (LEVEL_THRESHOLDS[level - 1] ?? 0);
  const needed = level < LEVEL_THRESHOLDS.length
    ? LEVEL_THRESHOLDS[level] - (LEVEL_THRESHOLDS[level - 1] ?? 0)
    : 1000;
  return { level, current, needed, progress: Math.round((current / needed) * 100) };
}

export function formatDinnerTime(dt: DinnerTime): string {
  const [h, m] = dt.split(":").map(Number);
  const ap = h < 12 ? "AM" : "PM";
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  const eh = h + 1; const eap = eh < 12 ? "AM" : "PM"; const eh12 = eh > 12 ? eh - 12 : eh;
  return `${h12}:${String(m).padStart(2,"0")} ${ap} – ${eh12}:${String(m).padStart(2,"0")} ${eap}`;
}

export interface ScheduleTask {
  id: string; label: string; startTime: string; endTime: string;
  category: "sleep"|"meal"|"college"|"travel"|"rest"|"study"|"fun"|"ready"; icon: string;
}

function toMin(hhmm: string): number { const [h,m]=hhmm.split(":").map(Number); return h*60+m; }
function fromMin(total: number): string {
  const t=((total%1440)+1440)%1440;
  return `${String(Math.floor(t/60)).padStart(2,"0")}:${String(t%60).padStart(2,"0")}`;
}

export function getScheduleForUser(dinnerTime: DinnerTime = DEFAULT_DINNER_TIME): ScheduleTask[] {
  const dMin = Math.max(17*60, Math.min(22*60, toMin(dinnerTime)));
  const dStart = fromMin(dMin); const dEnd = fromMin(dMin+60);
  const blocks: ScheduleTask[] = [
    { id:"sleep",     label:"Sleep & rest",          startTime:"01:00", endTime:"08:00", category:"sleep",   icon:"🌙" },
    { id:"ready",     label:"Get ready for college", startTime:"08:00", endTime:"08:40", category:"ready",   icon:"🪥" },
    { id:"breakfast", label:"Breakfast",             startTime:"08:40", endTime:"09:20", category:"meal",    icon:"🍳" },
    { id:"college",   label:"College classes",       startTime:"09:00", endTime:"12:50", category:"college", icon:"🏫" },
    { id:"lunch",     label:"Lunch break",           startTime:"12:50", endTime:"13:30", category:"meal",    icon:"🥗" },
    { id:"afternoon", label:"Afternoon classes",     startTime:"13:30", endTime:"16:00", category:"college", icon:"📚" },
    { id:"travel",    label:"Travel back home",      startTime:"16:00", endTime:"16:30", category:"travel",  icon:"🚌" },
    { id:"nap",       label:"Rest & nap time",       startTime:"16:30", endTime:"17:00", category:"rest",    icon:"😴" },
  ];
  if (dMin > 17*60) blocks.push({ id:"study1", label:"Study session 1", startTime:"17:00", endTime:dStart, category:"study", icon:"✏️" });
  blocks.push({ id:"dinner", label:"Dinner", startTime:dStart, endTime:dEnd, category:"meal", icon:"🍽️" });
  blocks.push({ id:"study2", label:"Study session 2", startTime:dEnd, endTime:"23:30", category:"study", icon:"📖" });
  blocks.push({ id:"winddown", label:"Wind down & relax", startTime:"23:30", endTime:"00:00", category:"rest", icon:"🧘" });
  blocks.push({ id:"fun", label:"Fun time", startTime:"00:00", endTime:"01:00", category:"fun", icon:"🎮" });
  return blocks;
}

export const HOLIDAY_SCHEDULE: ScheduleTask[] = [
  { id:"sleep",    label:"Sleep in",                    startTime:"01:00", endTime:"09:00", category:"sleep", icon:"🌙" },
  { id:"morning",  label:"Morning routine & breakfast", startTime:"09:00", endTime:"10:00", category:"ready", icon:"☀️" },
  { id:"relax1",   label:"Relax — personal time",      startTime:"10:00", endTime:"13:00", category:"rest",  icon:"🌿" },
  { id:"lunch",    label:"Lunch",                       startTime:"13:00", endTime:"14:00", category:"meal",  icon:"🥗" },
  { id:"optstudy", label:"Optional light study",        startTime:"14:00", endTime:"16:00", category:"study", icon:"📚" },
  { id:"fun",      label:"Fun & leisure",               startTime:"16:00", endTime:"19:00", category:"fun",   icon:"🎮" },
  { id:"dinner",   label:"Dinner",                      startTime:"19:00", endTime:"20:00", category:"meal",  icon:"🍽️" },
  { id:"family",   label:"Family & personal time",      startTime:"20:00", endTime:"23:00", category:"rest",  icon:"🏡" },
  { id:"sleep2",   label:"Sleep",                       startTime:"23:00", endTime:"01:00", category:"sleep", icon:"🌙" },
];

export const SPECIAL_HOLIDAYS: Record<string,string> = {
  "01-01":"New Year's Day","01-14":"Pongal / Makar Sankranti","01-26":"Republic Day",
  "03-17":"Holi","04-14":"Ambedkar Jayanti / Tamil New Year","05-01":"Labour Day",
  "08-15":"Independence Day","10-02":"Gandhi Jayanti","10-24":"Dussehra",
  "11-13":"Diwali","11-14":"Children's Day","12-25":"Christmas Day",
};

export function isHoliday(date: Date): string|null {
  const mm=String(date.getMonth()+1).padStart(2,"0"); const dd=String(date.getDate()).padStart(2,"0");
  return SPECIAL_HOLIDAYS[`${mm}-${dd}`]||null;
}
export function isSunday(date: Date) { return date.getDay()===0; }
export function isRestDay(date: Date) { return isSunday(date)||!!isHoliday(date); }
export function getDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
}

export const DAILY_TIPS = [
  { text:"Physical exercise increases cognitive performance by 20-30%. Move daily.", category:"Health" },
  { text:"Spaced repetition: review notes after 1d, 3d, 7d, 21d for long-term retention.", category:"Study" },
  { text:"The Pomodoro technique — 25 min focus + 5 min break — doubles productivity.", category:"Focus" },
  { text:"Hand-writing notes boosts retention 3× compared to typing.", category:"Study" },
  { text:"Sleep consolidates memory. 7-9 hours is not optional for students.", category:"Health" },
  { text:"20-min nap after studying improves recall by up to 60%.", category:"Health" },
  { text:"Binaural beats at 40Hz can improve focus for some learners.", category:"Focus" },
  { text:"Hydrate first — your brain is 75% water. Drink a glass before studying.", category:"Health" },
  { text:"Teaching what you learned to someone else is the deepest form of learning.", category:"Study" },
  { text:"Box breathing (4-4-4-4) reduces cortisol and restores focus in 60 seconds.", category:"Focus" },
  { text:"Morning sunlight exposure sets your circadian rhythm for a productive day.", category:"Health" },
  { text:"Set a specific start time for study, not just a duration. It triples follow-through.", category:"Focus" },
  { text:"Interleave subjects: alternate between topics instead of massing one at a time.", category:"Study" },
  { text:"Eliminate phone notifications during deep work. Every interruption costs 23 minutes.", category:"Focus" },
];

export function getDailyTip() {
  const day = Math.floor(Date.now()/86400000);
  return DAILY_TIPS[day % DAILY_TIPS.length];
}

export const QUOTES = [
  { text:"Discipline is the bridge between goals and accomplishment.", author:"Jim Rohn" },
  { text:"The secret of getting ahead is getting started.", author:"Mark Twain" },
  { text:"It always seems impossible until it's done.", author:"Nelson Mandela" },
  { text:"The future depends on what you do today.", author:"Mahatma Gandhi" },
  { text:"Hard work beats talent when talent doesn't work hard.", author:"Tim Notke" },
  { text:"Success is the sum of small efforts, repeated day in and day out.", author:"Robert Collier" },
  { text:"Don't watch the clock; do what it does. Keep going.", author:"Sam Levenson" },
  { text:"Believe you can and you're halfway there.", author:"Theodore Roosevelt" },
  { text:"The expert in anything was once a beginner.", author:"Helen Hayes" },
  { text:"Great things never came from comfort zones.", author:"Neil Strauss" },
  { text:"Little by little, a little becomes a lot.", author:"Tanzanian Proverb" },
  { text:"You don't have to be great to start, but you have to start to be great.", author:"Zig Ziglar" },
  { text:"Wake up with determination. Go to bed with satisfaction.", author:"Unknown" },
  { text:"Push yourself — no one else is going to do it for you.", author:"Unknown" },
];

export function getTodayQuote() {
  const day = Math.floor((Date.now()-new Date(new Date().getFullYear(),0,0).getTime())/86400000);
  return QUOTES[day%QUOTES.length];
}

export function getCategoryColor(cat: ScheduleTask["category"]) {
  const map: Record<string,string> = {
    sleep:"bg-indigo-500/15 text-indigo-400",meal:"bg-amber-500/15 text-amber-400",
    college:"bg-blue-500/15 text-blue-400",travel:"bg-cyan-500/15 text-cyan-400",
    rest:"bg-green-500/15 text-green-400",study:"bg-violet-500/15 text-violet-400",
    fun:"bg-pink-500/15 text-pink-400",ready:"bg-orange-500/15 text-orange-400",
  };
  return map[cat]||"bg-muted text-muted-foreground";
}
