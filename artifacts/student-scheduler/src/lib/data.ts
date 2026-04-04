// dinnerTime is a 24-h "HH:MM" string, e.g. "19:00" or "20:30"
export type DinnerTime = string;

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  dinnerTime: DinnerTime;   // "HH:MM" 24-hour
  createdAt: string;
}

export const AVATAR_OPTIONS = [
  "🌸","🎯","⭐","🦋","🌙","🔥","🎨","🌿","🦁","🐬",
  "🌺","🎵","🦊","💎","🌈","🚀","🍀","🦅","🌻","🐻",
];

export const DEFAULT_DINNER_TIME = "19:00";

// helpers
function toMin(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}
function fromMin(total: number): string {
  const t = ((total % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}
function addMin(hhmm: string, m: number): string {
  return fromMin(toMin(hhmm) + m);
}

export function formatDinnerTime(dt: DinnerTime): string {
  const [h, m] = dt.split(":").map(Number);
  const ap = h < 12 ? "AM" : "PM";
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  const end = addMin(dt, 60);
  const [eh, em] = end.split(":").map(Number);
  const eap = eh < 12 ? "AM" : "PM";
  const eh12 = eh === 0 ? 12 : eh > 12 ? eh - 12 : eh;
  return `${h12}:${String(m).padStart(2,"0")} ${ap} – ${eh12}:${String(em).padStart(2,"0")} ${eap}`;
}

export interface ScheduleTask {
  id: string;
  label: string;
  startTime: string;   // "HH:MM"
  endTime: string;     // "HH:MM"
  category: "sleep" | "meal" | "college" | "travel" | "rest" | "study" | "fun" | "ready";
  icon: string;
}

export function getScheduleForUser(dinnerTime: DinnerTime = DEFAULT_DINNER_TIME): ScheduleTask[] {
  // Clamp dinner start to a sensible range 17:00–22:00
  const dMin  = Math.max(17 * 60, Math.min(22 * 60, toMin(dinnerTime)));
  const dStart = fromMin(dMin);
  const dEnd   = fromMin(dMin + 60);        // 1-hour dinner
  const study1End = dMin > 17 * 60 ? dStart : "17:00"; // pre-dinner study, skip if dinner is at 17:00

  const blocks: ScheduleTask[] = [
    { id: "sleep",     label: "Sleep & rest",          startTime: "01:00", endTime: "08:00", category: "sleep",   icon: "🌙" },
    { id: "ready",     label: "Get ready for college", startTime: "08:00", endTime: "08:40", category: "ready",   icon: "🪥" },
    { id: "breakfast", label: "Breakfast",             startTime: "08:40", endTime: "09:20", category: "meal",    icon: "🍳" },
    { id: "college",   label: "College classes",       startTime: "09:00", endTime: "12:50", category: "college", icon: "🏫" },
    { id: "lunch",     label: "Lunch break",           startTime: "12:50", endTime: "13:30", category: "meal",    icon: "🥗" },
    { id: "afternoon", label: "Afternoon classes",     startTime: "13:30", endTime: "16:00", category: "college", icon: "📚" },
    { id: "travel",    label: "Travel back home",      startTime: "16:00", endTime: "16:30", category: "travel",  icon: "🚌" },
    { id: "nap",       label: "Rest & nap time",       startTime: "16:30", endTime: "17:00", category: "rest",    icon: "😴" },
  ];

  // Pre-dinner study (only if there's a gap)
  if (dMin > 17 * 60) {
    blocks.push({ id: "study1", label: "Study session 1", startTime: "17:00", endTime: dStart, category: "study", icon: "✏️" });
  }

  // Dinner
  blocks.push({ id: "dinner", label: "Dinner", startTime: dStart, endTime: dEnd, category: "meal", icon: "🍽️" });

  // Post-dinner study
  blocks.push({ id: "study2", label: "Study session 2", startTime: dEnd, endTime: "23:30", category: "study", icon: "📖" });

  // Wind down + fun
  blocks.push({ id: "winddown", label: "Wind down & relax", startTime: "23:30", endTime: "00:00", category: "rest", icon: "🧘" });
  blocks.push({ id: "fun",      label: "Fun time",           startTime: "00:00", endTime: "01:00", category: "fun",  icon: "🎮" });

  return blocks;
}

export const HOLIDAY_SCHEDULE: ScheduleTask[] = [
  { id: "sleep",    label: "Sleep in",                    startTime: "01:00", endTime: "09:00", category: "sleep",  icon: "🌙" },
  { id: "morning",  label: "Morning routine & breakfast", startTime: "09:00", endTime: "10:00", category: "ready",  icon: "☀️" },
  { id: "relax1",   label: "Relax — personal time",      startTime: "10:00", endTime: "13:00", category: "rest",   icon: "🌿" },
  { id: "lunch",    label: "Lunch",                       startTime: "13:00", endTime: "14:00", category: "meal",   icon: "🥗" },
  { id: "optstudy", label: "Optional light study",        startTime: "14:00", endTime: "16:00", category: "study",  icon: "📚" },
  { id: "fun",      label: "Fun & leisure",               startTime: "16:00", endTime: "19:00", category: "fun",    icon: "🎮" },
  { id: "dinner",   label: "Dinner",                      startTime: "19:00", endTime: "20:00", category: "meal",   icon: "🍽️" },
  { id: "family",   label: "Family & personal time",      startTime: "20:00", endTime: "23:00", category: "rest",   icon: "🏡" },
  { id: "sleep2",   label: "Sleep",                       startTime: "23:00", endTime: "01:00", category: "sleep",  icon: "🌙" },
];

export const SPECIAL_HOLIDAYS: Record<string, string> = {
  "01-01": "New Year's Day",
  "01-14": "Pongal / Makar Sankranti",
  "01-26": "Republic Day",
  "03-17": "Holi",
  "04-14": "Ambedkar Jayanti / Tamil New Year",
  "05-01": "Labour Day",
  "08-15": "Independence Day",
  "10-02": "Gandhi Jayanti",
  "10-24": "Dussehra",
  "11-13": "Diwali",
  "11-14": "Children's Day",
  "12-25": "Christmas Day",
};

export const QUOTES = [
  { text: "The secret of getting ahead is getting started.",                       author: "Mark Twain" },
  { text: "Success is the sum of small efforts, repeated day in and day out.",    author: "Robert Collier" },
  { text: "Don't watch the clock; do what it does. Keep going.",                  author: "Sam Levenson" },
  { text: "The future depends on what you do today.",                              author: "Mahatma Gandhi" },
  { text: "It always seems impossible until it's done.",                           author: "Nelson Mandela" },
  { text: "Believe you can and you're halfway there.",                             author: "Theodore Roosevelt" },
  { text: "Hard work beats talent when talent doesn't work hard.",                author: "Tim Notke" },
  { text: "Study while others sleep; work while others loaf.",                    author: "William A. Ward" },
  { text: "The expert in anything was once a beginner.",                          author: "Helen Hayes" },
  { text: "Push yourself — no one else is going to do it for you.",              author: "Unknown" },
  { text: "Great things never came from comfort zones.",                          author: "Neil Strauss" },
  { text: "Wake up with determination. Go to bed with satisfaction.",             author: "Unknown" },
  { text: "Little by little, a little becomes a lot.",                            author: "Tanzanian Proverb" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
];

export function getTodayQuote() {
  const day = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  return QUOTES[day % QUOTES.length];
}
export function isHoliday(date: Date): string | null {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return SPECIAL_HOLIDAYS[`${mm}-${dd}`] || null;
}
export function isSunday(date: Date) { return date.getDay() === 0; }
export function isRestDay(date: Date) { return isSunday(date) || !!isHoliday(date); }
export function getDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
}
export function getCategoryColor(cat: ScheduleTask["category"]) {
  const map: Record<string, string> = {
    sleep:   "bg-indigo-500/15 text-indigo-400 border-indigo-500/20",
    meal:    "bg-amber-500/15 text-amber-400 border-amber-500/20",
    college: "bg-blue-500/15 text-blue-400 border-blue-500/20",
    travel:  "bg-cyan-500/15 text-cyan-400 border-cyan-500/20",
    rest:    "bg-green-500/15 text-green-400 border-green-500/20",
    study:   "bg-violet-500/15 text-violet-400 border-violet-500/20",
    fun:     "bg-pink-500/15 text-pink-400 border-pink-500/20",
    ready:   "bg-orange-500/15 text-orange-400 border-orange-500/20",
  };
  return map[cat] || "bg-muted text-muted-foreground";
}
export function getStreakCompliment(streak: number) {
  if (streak === 0)  return "Start your journey today!";
  if (streak === 1)  return "Great start! Keep the momentum!";
  if (streak <= 5)   return `${streak} days in a row — you're on fire!`;
  if (streak <= 10)  return `${streak} day streak! Incredible discipline!`;
  if (streak <= 20)  return `${streak} days! You are unstoppable!`;
  if (streak <= 30)  return `${streak} day streak! A true champion!`;
  return `${streak} days! You are absolutely legendary!`;
}
