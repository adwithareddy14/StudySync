import { UserId } from "./data";

export function getStorageKey(userId: UserId, key: string, dateKey?: string): string {
  return dateKey ? `ss_${userId}_${dateKey}_${key}` : `ss_${userId}_${key}`;
}

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export function getCheckedTasks(userId: UserId, dateKey: string): Record<string, boolean> {
  return loadFromStorage<Record<string, boolean>>(getStorageKey(userId, "tasks", dateKey), {});
}

export function setCheckedTasks(userId: UserId, dateKey: string, tasks: Record<string, boolean>): void {
  saveToStorage(getStorageKey(userId, "tasks", dateKey), tasks);
}

export function getStreak(userId: UserId): { streak: number; lastDate: string } {
  return loadFromStorage(getStorageKey(userId, "streak"), { streak: 0, lastDate: "" });
}

export function updateStreak(userId: UserId, dateKey: string, allDone: boolean): void {
  const current = getStreak(userId);
  if (!allDone) return;
  if (current.lastDate === dateKey) return; // already counted today

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;

  const newStreak = current.lastDate === yKey ? current.streak + 1 : 1;
  saveToStorage(getStorageKey(userId, "streak"), { streak: newStreak, lastDate: dateKey });
}

export function getCurrentUser(): UserId {
  return loadFromStorage<UserId>("ss_current_user", "user1");
}

export function setCurrentUser(userId: UserId): void {
  saveToStorage("ss_current_user", userId);
}

export function getPuzzleStats(userId: UserId): { solved: number; attempted: number } {
  return loadFromStorage(getStorageKey(userId, "puzzle_stats"), { solved: 0, attempted: 0 });
}

export function incrementPuzzleStat(userId: UserId, solved: boolean): void {
  const stats = getPuzzleStats(userId);
  saveToStorage(getStorageKey(userId, "puzzle_stats"), {
    solved: stats.solved + (solved ? 1 : 0),
    attempted: stats.attempted + 1,
  });
}
