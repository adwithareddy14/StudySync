export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  password: string;
  grade: string;
  school: string;
  createdAt: string;
}

export type GradeLevel = "primary" | "middle" | "high" | "college" | "postgrad";

export function getGradeLevel(grade: string): GradeLevel {
  if (!grade) return "high";
  if (/Grade [1-6]$/.test(grade)) return "primary";
  if (/Grade [7-9]/.test(grade)) return "middle";
  if (/Grade 1[0-2]/.test(grade)) return "high";
  if (/College|Year/.test(grade)) return "college";
  if (grade === "Postgraduate") return "postgrad";
  return "high";
}

export const GRADE_META: Record<GradeLevel, { label: string; emoji: string; focus: string; greetingSuffix: string; tips: string[] }> = {
  primary: {
    label:"Primary School", emoji:"🌱", focus:"Build great study habits early",
    greetingSuffix:"today is a great day to learn something new!",
    tips:["Read for 20 minutes today","Keep your workspace tidy","Ask your teacher if you're unsure","Practice makes perfect"],
  },
  middle: {
    label:"Middle School", emoji:"📖", focus:"Stay organized and curious",
    greetingSuffix:"small steps every day lead to big results.",
    tips:["Track all your assignments in one place","Review your notes after every class","A tidy desk means a tidy mind"],
  },
  high: {
    label:"High School", emoji:"🎯", focus:"Prepare for your future",
    greetingSuffix:"every effort you make now shapes your future.",
    tips:["Understand concepts — don't just memorize","Start revision 2 weeks before exams","Balance studies with rest and exercise"],
  },
  college: {
    label:"College / University", emoji:"🎓", focus:"Master time management",
    greetingSuffix:"manage your time well and great results follow.",
    tips:["Break big assignments into daily chunks","Review lecture notes within 24 hours","Protect 2–3 hours of deep work each day"],
  },
  postgrad: {
    label:"Postgraduate Researcher", emoji:"🔬", focus:"Deep work and research excellence",
    greetingSuffix:"deep work today compounds into breakthroughs tomorrow.",
    tips:["Write every day, even just 200 words","Guard your deep-focus blocks fiercely","Engage with your research community regularly"],
  },
};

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

export interface Habit {
  id: string;
  userId: string;
  title: string;
  icon: string;
  checkIns: string[];
  createdAt: string;
}

export function getHabitStreak(habit: Habit): number {
  const today = new Date();
  let streak = 0;
  const d = new Date(today);
  for (let i = 0; i < 365; i++) {
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
    if (habit.checkIns.includes(key)) { streak++; }
    else if (i === 0) { d.setDate(d.getDate()-1); continue; }
    else break;
    d.setDate(d.getDate()-1);
  }
  return streak;
}

export interface ScheduleBlock {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  category: "study" | "exercise" | "meal" | "rest" | "work" | "personal" | "sleep";
  completed: boolean;
}

export const AVATAR_OPTIONS = [
  "🌸","🎯","⭐","🦋","🌙","🔥","🎨","🌿","🦁","🐬",
  "🌺","🎵","🦊","💎","🌈","🚀","🍀","🦅","🌻","🐻",
  "🦄","🐉","🏆","🎭","🦉","🌊","⚡","🎪","🦜","🌴",
];

export const XP_PER_TASK   = 10;
export const XP_PER_PUZZLE = 5;
export const XP_PER_FOCUS  = 15;

export const LEVEL_THRESHOLDS = [0,100,250,450,700,1000,1400,1900,2500,3200,4000];

export function getLevel(xp: number): { level:number; current:number; needed:number; progress:number } {
  let level = 1;
  for (let i = LEVEL_THRESHOLDS.length-1; i>=0; i--) { if(xp>=LEVEL_THRESHOLDS[i]){level=i+1;break;} }
  const current = xp - (LEVEL_THRESHOLDS[level-1]??0);
  const needed  = level<LEVEL_THRESHOLDS.length ? LEVEL_THRESHOLDS[level]-(LEVEL_THRESHOLDS[level-1]??0) : 1000;
  return { level, current, needed, progress: Math.min(100,Math.round((current/needed)*100)) };
}

export function getDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
}

export const BLOCK_CATEGORIES: { id: ScheduleBlock["category"]; label:string; color:string }[] = [
  { id:"study",    label:"Study",    color:"bg-violet-500/15 text-violet-400 border-violet-500/20" },
  { id:"exercise", label:"Exercise", color:"bg-green-500/15 text-green-400 border-green-500/20" },
  { id:"meal",     label:"Meal",     color:"bg-amber-500/15 text-amber-400 border-amber-500/20" },
  { id:"rest",     label:"Rest",     color:"bg-blue-500/15 text-blue-400 border-blue-500/20" },
  { id:"work",     label:"Work",     color:"bg-pink-500/15 text-pink-400 border-pink-500/20" },
  { id:"personal", label:"Personal", color:"bg-cyan-500/15 text-cyan-400 border-cyan-500/20" },
  { id:"sleep",    label:"Sleep",    color:"bg-indigo-500/15 text-indigo-400 border-indigo-500/20" },
];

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
  { text:"Active recall — testing yourself — is 50% more effective than re-reading.", category:"Study" },
];

export function getDailyTip() {
  return DAILY_TIPS[Math.floor(Date.now()/86400000) % DAILY_TIPS.length];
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
  { text:"Education is the most powerful weapon you can use to change the world.", author:"Nelson Mandela" },
];

export function getTodayQuote() {
  const d = new Date(); const day = d.getDate() + d.getMonth()*31;
  return QUOTES[day % QUOTES.length];
}
