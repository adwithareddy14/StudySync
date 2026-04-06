import type { UserProfile, DinnerTime, Task, Goal, FocusSession } from "./data";
import { AVATAR_OPTIONS, DEFAULT_DINNER_TIME, XP_PER_TASK, XP_PER_PUZZLE, XP_PER_FOCUS } from "./data";

export function load<T>(key: string, fallback: T): T {
  try { const r=localStorage.getItem(key); return r===null?fallback:JSON.parse(r) as T; } catch { return fallback; }
}
export function save<T>(key: string, v: T) { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }

// ── Profiles ──────────────────────────────────────────────────────────────────
const PROFILES_KEY = "zs_profiles";
const ACTIVE_KEY   = "zs_active_user";

export function loadProfiles(): UserProfile[] {
  const stored = load<UserProfile[]>(PROFILES_KEY, []);
  if (stored.length === 0) {
    const defaults: UserProfile[] = [
      { id:"user_1", name:"User 1", avatar:"🌸", dinnerTime:"19:00", createdAt:new Date().toISOString() },
      { id:"user_2", name:"User 2", avatar:"🎯", dinnerTime:"20:00", createdAt:new Date().toISOString() },
    ];
    save(PROFILES_KEY, defaults); return defaults;
  }
  return stored.map(p => {
    if ((p as any).dinnerSlot && !p.dinnerTime) {
      return { ...p, dinnerTime: (p as any).dinnerSlot==="7-8"?"19:00":"20:00" };
    }
    return p;
  });
}
export function saveProfiles(profiles: UserProfile[]) { save(PROFILES_KEY, profiles); }
export function createProfile(name: string, avatar: string, dinnerTime: DinnerTime): UserProfile {
  const p: UserProfile = { id:`user_${Date.now()}`, name:name.trim()||"New Member", avatar, dinnerTime, createdAt:new Date().toISOString() };
  const profiles = loadProfiles(); profiles.push(p); saveProfiles(profiles); return p;
}
export function updateProfile(id: string, updates: Partial<Pick<UserProfile,"name"|"avatar"|"dinnerTime">>) {
  saveProfiles(loadProfiles().map(p=>p.id===id?{...p,...updates}:p));
}
export function deleteProfile(id: string) { saveProfiles(loadProfiles().filter(p=>p.id!==id)); }
export function getActiveUserId() { return load<string>(ACTIVE_KEY, "user_1"); }
export function setActiveUserId(id: string) { save(ACTIVE_KEY, id); }

// ── XP / Stats ────────────────────────────────────────────────────────────────
interface UserStats { xp: number; streak: number; lastActiveDate: string; totalFocusMin: number; }
function statsKey(uid: string) { return `zs_stats_${uid}`; }
export function getUserStats(uid: string): UserStats {
  return load<UserStats>(statsKey(uid), { xp:0, streak:0, lastActiveDate:"", totalFocusMin:0 });
}
export function addXP(uid: string, amount: number) {
  const s = getUserStats(uid); save(statsKey(uid), { ...s, xp:s.xp+amount });
}
export function updateStreak(uid: string) {
  const s = getUserStats(uid);
  const today = new Date().toISOString().slice(0,10);
  if (s.lastActiveDate === today) return;
  const yesterday = new Date(Date.now()-86400000).toISOString().slice(0,10);
  const newStreak = s.lastActiveDate===yesterday ? s.streak+1 : 1;
  save(statsKey(uid), { ...s, streak:newStreak, lastActiveDate:today });
}
export function addFocusMinutes(uid: string, minutes: number) {
  const s = getUserStats(uid);
  save(statsKey(uid), { ...s, totalFocusMin:s.totalFocusMin+minutes });
  addXP(uid, XP_PER_FOCUS);
}

// ── Tasks ─────────────────────────────────────────────────────────────────────
function tasksKey(uid: string) { return `zs_tasks_${uid}`; }
export function loadTasks(uid: string): Task[] { return load<Task[]>(tasksKey(uid), []); }
export function saveTasks(uid: string, tasks: Task[]) { save(tasksKey(uid), tasks); }
export function addTask(uid: string, t: Omit<Task,"id"|"userId"|"createdAt"|"completed">): Task {
  const task: Task = { ...t, id:`task_${Date.now()}`, userId:uid, createdAt:new Date().toISOString(), completed:false };
  const tasks = loadTasks(uid); tasks.unshift(task); saveTasks(uid, tasks); return task;
}
export function completeTask(uid: string, taskId: string): boolean {
  const tasks = loadTasks(uid);
  const i = tasks.findIndex(t=>t.id===taskId);
  if (i===-1) return false;
  if (!tasks[i].completed) { tasks[i].completed=true; tasks[i].completedAt=new Date().toISOString(); addXP(uid, XP_PER_TASK); updateStreak(uid); }
  saveTasks(uid, tasks); return true;
}
export function deleteTask(uid: string, taskId: string) { saveTasks(uid, loadTasks(uid).filter(t=>t.id!==taskId)); }

// ── Goals ─────────────────────────────────────────────────────────────────────
function goalsKey(uid: string) { return `zs_goals_${uid}`; }
export function loadGoals(uid: string): Goal[] { return load<Goal[]>(goalsKey(uid), []); }
export function saveGoals(uid: string, goals: Goal[]) { save(goalsKey(uid), goals); }
export function addGoal(uid: string, g: Omit<Goal,"id"|"userId"|"createdAt"|"status">): Goal {
  const goal: Goal = { ...g, id:`goal_${Date.now()}`, userId:uid, createdAt:new Date().toISOString(), status:"active" };
  const goals = loadGoals(uid); goals.unshift(goal); saveGoals(uid, goals); return goal;
}
export function completeGoal(uid: string, goalId: string) {
  saveGoals(uid, loadGoals(uid).map(g=>g.id===goalId?{...g,status:"completed" as const,completedAt:new Date().toISOString()}:g));
  addXP(uid, 25);
}
export function deleteGoal(uid: string, goalId: string) { saveGoals(uid, loadGoals(uid).filter(g=>g.id!==goalId)); }

// ── Puzzle stats ──────────────────────────────────────────────────────────────
function puzzleKey(uid: string, type?: string) { return `zs_puzzle_${uid}${type?"_"+type:""}`; }
export function getPuzzleStats(uid: string, type?: string): { solved:number; attempted:number } {
  return load(puzzleKey(uid,type), { solved:0, attempted:0 });
}
export function incrementPuzzleStat(uid: string, solved: boolean, type?: string) {
  const s = getPuzzleStats(uid, type);
  save(puzzleKey(uid,type), { solved:s.solved+(solved?1:0), attempted:s.attempted+1 });
  if (solved) addXP(uid, XP_PER_PUZZLE);
}

// ── Schedule tick-off ─────────────────────────────────────────────────────────
function schedKey(uid: string, dateKey: string) { return `zs_sched_${uid}_${dateKey}`; }
export function getCheckedTasks(uid: string, dk: string): Record<string,boolean> { return load(schedKey(uid,dk), {}); }
export function setCheckedTasks(uid: string, dk: string, tasks: Record<string,boolean>) { save(schedKey(uid,dk), tasks); }
