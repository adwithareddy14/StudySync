export type DinnerSlot = "7-8" | "8-9";

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  dinnerSlot: DinnerSlot;
  createdAt: string;
}

export const AVATAR_OPTIONS = ["🌸","🎯","⭐","🦋","🌙","🔥","🎨","🌿","🦁","🐬","🌺","🎵","🦊","💎","🌈","🚀","🍀","🦅","🌻","🐻"];

export const DINNER_SLOT_LABELS: Record<DinnerSlot, string> = {
  "7-8": "7:00 PM – 8:00 PM",
  "8-9": "8:00 PM – 9:00 PM",
};

export interface ScheduleTask {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  category: "sleep" | "meal" | "college" | "travel" | "rest" | "study" | "fun" | "ready";
  icon: string;
}

export function getScheduleForUser(dinnerSlot: DinnerSlot): ScheduleTask[] {
  const common: ScheduleTask[] = [
    { id: "sleep",           label: "Sleep & rest",           startTime: "01:00", endTime: "08:00", category: "sleep",   icon: "🌙" },
    { id: "ready",           label: "Get ready for college",  startTime: "08:00", endTime: "08:40", category: "ready",   icon: "🪥" },
    { id: "breakfast",       label: "Breakfast",              startTime: "08:40", endTime: "09:20", category: "meal",    icon: "🍳" },
    { id: "college",         label: "College classes",        startTime: "09:00", endTime: "12:50", category: "college", icon: "🏫" },
    { id: "lunch",           label: "Lunch break",            startTime: "12:50", endTime: "13:30", category: "meal",    icon: "🥗" },
    { id: "afternoon",       label: "Afternoon classes",      startTime: "13:30", endTime: "16:00", category: "college", icon: "📚" },
    { id: "travel",          label: "Travel back home",       startTime: "16:00", endTime: "16:30", category: "travel",  icon: "🚌" },
    { id: "nap",             label: "Rest & nap time",        startTime: "16:30", endTime: "17:00", category: "rest",    icon: "😴" },
    { id: "study1",          label: "Study session 1",        startTime: "17:00", endTime: "19:00", category: "study",   icon: "✏️" },
  ];

  const dinnerBlock: ScheduleTask =
    dinnerSlot === "7-8"
      ? { id: "dinner", label: "Dinner", startTime: "19:00", endTime: "20:00", category: "meal",  icon: "🍽️" }
      : { id: "dinner", label: "Dinner", startTime: "20:00", endTime: "21:00", category: "meal",  icon: "🍽️" };

  const study2Start = dinnerSlot === "7-8" ? "20:00" : "19:00";
  const study2End   = dinnerSlot === "7-8" ? "23:30" : "20:00";

  const tail: ScheduleTask[] = dinnerSlot === "7-8"
    ? [
        { id: "study2",   label: "Study session 2", startTime: "20:00", endTime: "23:30", category: "study", icon: "📖" },
      ]
    : [
        { id: "study2a",  label: "Study session 2", startTime: "19:00", endTime: "20:00", category: "study", icon: "📖" },
        { id: "study2b",  label: "Study session 3", startTime: "21:00", endTime: "23:30", category: "study", icon: "📖" },
      ];

  return [
    ...common,
    ...(dinnerSlot === "7-8" ? [dinnerBlock, ...tail] : [...tail.slice(0,1), dinnerBlock, ...tail.slice(1)]),
    { id: "winddown", label: "Wind down & relax",  startTime: "23:30", endTime: "00:00", category: "rest", icon: "🧘" },
    { id: "fun",      label: "Fun time",            startTime: "00:00", endTime: "01:00", category: "fun",  icon: "🎮" },
  ];
}

export const HOLIDAY_SCHEDULE: ScheduleTask[] = [
  { id: "sleep",       label: "Sleep in",                        startTime: "01:00", endTime: "09:00", category: "sleep",  icon: "🌙" },
  { id: "morning",     label: "Morning routine & breakfast",     startTime: "09:00", endTime: "10:00", category: "ready",  icon: "☀️" },
  { id: "relax1",      label: "Relax — personal time",          startTime: "10:00", endTime: "13:00", category: "rest",   icon: "🌿" },
  { id: "lunch",       label: "Lunch",                           startTime: "13:00", endTime: "14:00", category: "meal",   icon: "🥗" },
  { id: "optstudy",    label: "Optional light study",           startTime: "14:00", endTime: "16:00", category: "study",  icon: "📚" },
  { id: "fun",         label: "Fun & leisure",                   startTime: "16:00", endTime: "19:00", category: "fun",    icon: "🎮" },
  { id: "dinner",      label: "Dinner",                          startTime: "19:00", endTime: "20:00", category: "meal",   icon: "🍽️" },
  { id: "family",      label: "Family & personal time",          startTime: "20:00", endTime: "23:00", category: "rest",   icon: "🏡" },
  { id: "sleep2",      label: "Sleep",                           startTime: "23:00", endTime: "01:00", category: "sleep",  icon: "🌙" },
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
  { text: "The secret of getting ahead is getting started.",                      author: "Mark Twain" },
  { text: "Success is the sum of small efforts, repeated day in and day out.",   author: "Robert Collier" },
  { text: "Don't watch the clock; do what it does. Keep going.",                 author: "Sam Levenson" },
  { text: "The future depends on what you do today.",                             author: "Mahatma Gandhi" },
  { text: "It always seems impossible until it's done.",                          author: "Nelson Mandela" },
  { text: "Believe you can and you're halfway there.",                            author: "Theodore Roosevelt" },
  { text: "Hard work beats talent when talent doesn't work hard.",               author: "Tim Notke" },
  { text: "Study while others sleep; work while others loaf.",                   author: "William A. Ward" },
  { text: "The expert in anything was once a beginner.",                         author: "Helen Hayes" },
  { text: "Push yourself — no one else is going to do it for you.",             author: "Unknown" },
  { text: "Great things never came from comfort zones.",                         author: "Neil Strauss" },
  { text: "Wake up with determination. Go to bed with satisfaction.",            author: "Unknown" },
  { text: "Little by little, a little becomes a lot.",                           author: "Tanzanian Proverb" },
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
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function getCategoryColor(cat: ScheduleTask["category"]) {
  const map: Record<string, string> = {
    sleep:   "bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/40 dark:text-indigo-300",
    meal:    "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300",
    college: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/40 dark:text-blue-300",
    travel:  "bg-cyan-100 text-cyan-700 border-cyan-200 dark:bg-cyan-900/40 dark:text-cyan-300",
    rest:    "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/40 dark:text-green-300",
    study:   "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/40 dark:text-purple-300",
    fun:     "bg-pink-100 text-pink-700 border-pink-200 dark:bg-pink-900/40 dark:text-pink-300",
    ready:   "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/40 dark:text-orange-300",
  };
  return map[cat] || "bg-gray-100 text-gray-700 border-gray-200";
}

export function getStreakCompliment(streak: number) {
  if (streak === 0) return "Start your journey today!";
  if (streak === 1) return "Great start! Keep the momentum!";
  if (streak === 2) return "Two days strong! Building a habit!";
  if (streak <= 5)  return `${streak} days in a row — you're on fire!`;
  if (streak <= 10) return `${streak} day streak! Incredible discipline!`;
  if (streak <= 20) return `${streak} days! You are unstoppable!`;
  if (streak <= 30) return `${streak} day streak! A true champion!`;
  return `${streak} days! You are absolutely legendary!`;
}
