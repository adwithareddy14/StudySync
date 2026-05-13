import type { UserProfile, Task, Goal, ScheduleBlock, Habit } from "./data";
import { XP_PER_TASK, XP_PER_PUZZLE, XP_PER_FOCUS } from "./data";

export function load<T>(key: string, fallback: T): T {
  try { const r=localStorage.getItem(key); return r===null?fallback:JSON.parse(r) as T; } catch { return fallback; }
}
export function save<T>(key: string, v: T) { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }

// ── Auth / Session ─────────────────────────────────────────────────────────────
const PROFILES_KEY = "zs_profiles";
const SESSION_KEY  = "zs_session";

export function loadProfiles(): UserProfile[] { return load<UserProfile[]>(PROFILES_KEY, []); }
export function saveProfiles(p: UserProfile[]) { save(PROFILES_KEY, p); }

export function getSession(): string | null { return sessionStorage.getItem(SESSION_KEY); }
export function setSession(id: string)       { sessionStorage.setItem(SESSION_KEY, id); }
export function clearSession()               { sessionStorage.removeItem(SESSION_KEY); }

export function purgeDefaultUsers() {
  const profiles = loadProfiles();
  const cleaned = profiles.filter(p =>
    p.password && p.name !== "User 1" && p.name !== "User 2" && p.id !== "user_1" && p.id !== "user_2"
  );
  if (cleaned.length !== profiles.length) saveProfiles(cleaned);
}

export function registerUser(
  name: string, avatar: string, password: string,
  dob: string, grade: string, school: string
): UserProfile | { error: string } {
  const profiles = loadProfiles();
  if (profiles.find(p => p.name.toLowerCase() === name.toLowerCase()))
    return { error: "Username already taken. Choose a different name." };
  const profile: UserProfile = {
    id: `user_${Date.now()}`, name: name.trim(), avatar, password,
    dob, grade: grade.trim(), school: school.trim(), createdAt: new Date().toISOString()
  };
  profiles.push(profile); saveProfiles(profiles); return profile;
}

export function loginUser(name: string, password: string): UserProfile | { error: string } {
  const profiles = loadProfiles();
  const p = profiles.find(u => u.name.toLowerCase() === name.toLowerCase());
  if (!p) return { error: "No account found with that username." };
  if (p.password !== password) return { error: "Incorrect password." };
  return p;
}

export function updateProfile(id: string, updates: Partial<Pick<UserProfile,"name"|"avatar"|"password"|"grade"|"school">>) {
  saveProfiles(loadProfiles().map(p => p.id===id ? {...p,...updates} : p));
}

export function deleteProfile(id: string) {
  saveProfiles(loadProfiles().filter(p => p.id !== id));
  clearSession();
}

// ── XP / Stats ────────────────────────────────────────────────────────────────
interface UserStats { xp:number; streak:number; lastActiveDate:string; totalFocusMin:number; }
function statsKey(uid: string) { return `zs_stats_${uid}`; }
export function getUserStats(uid: string): UserStats {
  return load<UserStats>(statsKey(uid), { xp:0, streak:0, lastActiveDate:"", totalFocusMin:0 });
}
export function addXP(uid: string, amount: number) {
  const s=getUserStats(uid); save(statsKey(uid), {...s, xp:s.xp+amount});
}
export function updateStreak(uid: string) {
  const s=getUserStats(uid); const today=new Date().toISOString().slice(0,10);
  if(s.lastActiveDate===today) return;
  const yesterday=new Date(Date.now()-86400000).toISOString().slice(0,10);
  save(statsKey(uid), {...s, streak:s.lastActiveDate===yesterday?s.streak+1:1, lastActiveDate:today});
}
export function addFocusMinutes(uid: string, minutes: number) {
  const s=getUserStats(uid); save(statsKey(uid), {...s, totalFocusMin:s.totalFocusMin+minutes});
  addXP(uid, XP_PER_FOCUS);
}

// ── Tasks ─────────────────────────────────────────────────────────────────────
function tasksKey(uid: string) { return `zs_tasks_${uid}`; }
export function loadTasks(uid: string): Task[] { return load<Task[]>(tasksKey(uid), []); }
export function saveTasks(uid: string, t: Task[]) { save(tasksKey(uid), t); }
export function addTask(uid: string, t: Omit<Task,"id"|"userId"|"createdAt"|"completed">): Task {
  const task: Task = {...t, id:`task_${Date.now()}`, userId:uid, createdAt:new Date().toISOString(), completed:false};
  const tasks=loadTasks(uid); tasks.unshift(task); saveTasks(uid,tasks); return task;
}
export function completeTask(uid: string, taskId: string) {
  const tasks=loadTasks(uid); const i=tasks.findIndex(t=>t.id===taskId);
  if(i===-1||tasks[i].completed) return;
  tasks[i].completed=true; tasks[i].completedAt=new Date().toISOString();
  saveTasks(uid,tasks); addXP(uid,XP_PER_TASK); updateStreak(uid);
}
export function deleteTask(uid: string, taskId: string) { saveTasks(uid, loadTasks(uid).filter(t=>t.id!==taskId)); }

// ── Goals ─────────────────────────────────────────────────────────────────────
function goalsKey(uid: string) { return `zs_goals_${uid}`; }
export function loadGoals(uid: string): Goal[] { return load<Goal[]>(goalsKey(uid), []); }
export function saveGoals(uid: string, g: Goal[]) { save(goalsKey(uid), g); }
export function addGoal(uid: string, g: Omit<Goal,"id"|"userId"|"createdAt"|"status">): Goal {
  const goal: Goal = {...g, id:`goal_${Date.now()}`, userId:uid, createdAt:new Date().toISOString(), status:"active"};
  const goals=loadGoals(uid); goals.unshift(goal); saveGoals(uid,goals); return goal;
}
export function completeGoal(uid: string, goalId: string) {
  saveGoals(uid, loadGoals(uid).map(g=>g.id===goalId?{...g,status:"completed" as const,completedAt:new Date().toISOString()}:g));
  addXP(uid, 25);
}
export function deleteGoal(uid: string, goalId: string) { saveGoals(uid, loadGoals(uid).filter(g=>g.id!==goalId)); }

// ── Custom Schedule ───────────────────────────────────────────────────────────
function schedKey(uid: string, dk: string) { return `zs_csched_${uid}_${dk}`; }
export function loadScheduleBlocks(uid: string, dk: string): ScheduleBlock[] { return load<ScheduleBlock[]>(schedKey(uid,dk), []); }
export function saveScheduleBlocks(uid: string, dk: string, blocks: ScheduleBlock[]) { save(schedKey(uid,dk), blocks); }
export function addScheduleBlock(uid: string, dk: string, b: Omit<ScheduleBlock,"id"|"completed">): ScheduleBlock {
  const block: ScheduleBlock = {...b, id:`blk_${Date.now()}`, completed:false};
  const blocks=loadScheduleBlocks(uid,dk); blocks.push(block);
  blocks.sort((a,b)=>a.startTime.localeCompare(b.startTime));
  saveScheduleBlocks(uid,dk,blocks); return block;
}
export function toggleScheduleBlock(uid: string, dk: string, blockId: string) {
  const blocks=loadScheduleBlocks(uid,dk);
  saveScheduleBlocks(uid, dk, blocks.map(b=>b.id===blockId?{...b,completed:!b.completed}:b));
}
export function deleteScheduleBlock(uid: string, dk: string, blockId: string) {
  saveScheduleBlocks(uid, dk, loadScheduleBlocks(uid,dk).filter(b=>b.id!==blockId));
}

// ── Habits ────────────────────────────────────────────────────────────────────
function habitsKey(uid: string) { return `zs_habits_${uid}`; }
export function loadHabits(uid: string): Habit[] { return load(habitsKey(uid), []); }
export function addHabit(uid: string, h: Pick<Habit,"title"|"icon">): void {
  const habits = loadHabits(uid);
  habits.push({ id:`h_${Date.now()}`, userId:uid, title:h.title, icon:h.icon, checkIns:[], createdAt:new Date().toISOString() });
  save(habitsKey(uid), habits);
}
export function toggleHabitCheckIn(uid: string, habitId: string, dateKey: string): void {
  save(habitsKey(uid), loadHabits(uid).map(h => {
    if (h.id !== habitId) return h;
    const has = h.checkIns.includes(dateKey);
    return { ...h, checkIns: has ? h.checkIns.filter(d=>d!==dateKey) : [...h.checkIns, dateKey] };
  }));
}
export function deleteHabit(uid: string, habitId: string): void {
  save(habitsKey(uid), loadHabits(uid).filter(h=>h.id!==habitId));
}

// ── Puzzle stats ──────────────────────────────────────────────────────────────
function puzzleKey(uid: string, type?: string) { return `zs_puzzle_${uid}${type?"_"+type:""}`; }
export function getPuzzleStats(uid: string, type?: string): { solved:number; attempted:number } {
  return load(puzzleKey(uid,type), { solved:0, attempted:0 });
}
export function incrementPuzzleStat(uid: string, solved: boolean, type?: string) {
  const s=getPuzzleStats(uid,type);
  save(puzzleKey(uid,type), { solved:s.solved+(solved?1:0), attempted:s.attempted+1 });
  if(solved) addXP(uid, XP_PER_PUZZLE);
}
