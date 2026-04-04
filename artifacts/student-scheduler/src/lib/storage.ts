import type { UserProfile, DinnerTime } from "./data";
import { AVATAR_OPTIONS, DEFAULT_DINNER_TIME } from "./data";

// ── generic helpers ────────────────────────────────────────────────────────────
export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch { return fallback; }
}
export function saveToStorage<T>(key: string, value: T) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

// ── profile management ─────────────────────────────────────────────────────────
const PROFILES_KEY   = "zs_profiles";
const ACTIVE_USER_KEY = "zs_active_user";

export function loadProfiles(): UserProfile[] {
  const stored = loadFromStorage<UserProfile[]>(PROFILES_KEY, []);
  if (stored.length === 0) {
    const defaults: UserProfile[] = [
      { id: "user_1", name: "User 1", avatar: "🌸", dinnerTime: "19:00", createdAt: new Date().toISOString() },
      { id: "user_2", name: "User 2", avatar: "🎯", dinnerTime: "20:00", createdAt: new Date().toISOString() },
    ];
    saveToStorage(PROFILES_KEY, defaults);
    return defaults;
  }
  // migrate old dinnerSlot → dinnerTime
  const migrated = stored.map(p => {
    if ((p as any).dinnerSlot && !p.dinnerTime) {
      const slot = (p as any).dinnerSlot;
      return { ...p, dinnerTime: slot === "7-8" ? "19:00" : "20:00" };
    }
    return p;
  });
  return migrated;
}

export function saveProfiles(profiles: UserProfile[]) {
  saveToStorage(PROFILES_KEY, profiles);
}

export function createProfile(name: string, avatar: string, dinnerTime: DinnerTime): UserProfile {
  const id = `user_${Date.now()}`;
  const profile: UserProfile = { id, name: name.trim() || "New Member", avatar, dinnerTime, createdAt: new Date().toISOString() };
  const profiles = loadProfiles();
  profiles.push(profile);
  saveProfiles(profiles);
  return profile;
}

export function updateProfile(id: string, updates: Partial<Pick<UserProfile, "name" | "avatar" | "dinnerTime">>) {
  const profiles = loadProfiles().map(p => p.id === id ? { ...p, ...updates } : p);
  saveProfiles(profiles);
}

export function deleteProfile(id: string) {
  const profiles = loadProfiles().filter(p => p.id !== id);
  saveProfiles(profiles);
}

export function getActiveUserId(): string {
  return loadFromStorage<string>(ACTIVE_USER_KEY, "user_1");
}
export function setActiveUserId(id: string) {
  saveToStorage(ACTIVE_USER_KEY, id);
}

// ── per-user data ──────────────────────────────────────────────────────────────
function taskKey(uid: string, dk: string)  { return `zs_${uid}_tasks_${dk}`; }
function streakKey(uid: string)             { return `zs_${uid}_streak`; }
function puzzleKey(uid: string)             { return `zs_${uid}_puzzles`; }

export function getCheckedTasks(userId: string, dateKey: string): Record<string, boolean> {
  return loadFromStorage<Record<string, boolean>>(taskKey(userId, dateKey), {});
}
export function setCheckedTasks(userId: string, dateKey: string, tasks: Record<string, boolean>) {
  saveToStorage(taskKey(userId, dateKey), tasks);
}

export function getStreak(userId: string): { streak: number; lastDate: string } {
  return loadFromStorage(streakKey(userId), { streak: 0, lastDate: "" });
}
export function updateStreak(userId: string, dateKey: string, allDone: boolean) {
  if (!allDone) return;
  const current = getStreak(userId);
  if (current.lastDate === dateKey) return;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth()+1).padStart(2,"0")}-${String(yesterday.getDate()).padStart(2,"0")}`;
  const newStreak = current.lastDate === yKey ? current.streak + 1 : 1;
  saveToStorage(streakKey(userId), { streak: newStreak, lastDate: dateKey });
}

export function getPuzzleStats(userId: string): { solved: number; attempted: number } {
  return loadFromStorage(puzzleKey(userId), { solved: 0, attempted: 0 });
}
export function incrementPuzzleStat(userId: string, solved: boolean) {
  const s = getPuzzleStats(userId);
  saveToStorage(puzzleKey(userId), { solved: s.solved + (solved ? 1 : 0), attempted: s.attempted + 1 });
}
