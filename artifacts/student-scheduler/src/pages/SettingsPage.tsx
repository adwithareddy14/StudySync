import { useState } from "react";
import type { UserProfile } from "@/lib/data";
import { AVATAR_OPTIONS, getLevel } from "@/lib/data";
import { getUserStats, loadProfiles } from "@/lib/storage";

interface Props {
  profile: UserProfile;
  onUpdate: (name: string, avatar: string, password: string) => void;
  onDelete: () => void;
  onLogout: () => void;
}

export default function SettingsPage({ profile, onUpdate, onDelete, onLogout }: Props) {
  const [editName,   setEditName]   = useState(profile.name);
  const [editAvatar, setEditAvatar] = useState(profile.avatar);
  const [editPw,     setEditPw]     = useState(profile.password ?? "");
  const [confirmPw,  setConfirmPw]  = useState("");
  const [saved, setSaved]           = useState(false);
  const [error, setError]           = useState("");
  const [showPw, setShowPw]         = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const stats = getUserStats(profile.id);
  const lv    = getLevel(stats.xp);
  const allProfiles = loadProfiles();

  function save() {
    setError("");
    if (!editName.trim()) { setError("Name cannot be empty."); return; }
    if (editPw && editPw !== confirmPw) { setError("Passwords do not match."); return; }
    onUpdate(editName.trim(), editAvatar, editPw);
    setSaved(true); setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="p-8 space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-sm">Manage your profile and preferences.</p>
      </div>

      {/* Profile card */}
      <section className="bg-card border border-card-border rounded-xl p-6 space-y-5">
        <h2 className="font-display font-bold text-base text-foreground">Your Profile</h2>

        {/* Avatar */}
        <div>
          <label className="text-xs text-muted-foreground font-semibold mb-2 block">Avatar</label>
          <div className="flex flex-wrap gap-2">
            {AVATAR_OPTIONS.map(av => (
              <button key={av} onClick={() => setEditAvatar(av)}
                className={`text-2xl w-10 h-10 rounded-xl flex items-center justify-center transition-all ${editAvatar===av ? "bg-primary/25 ring-2 ring-primary scale-110" : "hover:bg-muted border border-border"}`}>
                {av}
              </button>
            ))}
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="text-xs text-muted-foreground font-semibold mb-1.5 block">Display Name</label>
          <input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            value={editName} onChange={e => setEditName(e.target.value)} maxLength={30} placeholder="Your name"/>
        </div>

        {/* Password change */}
        <div className="space-y-3">
          <label className="text-xs text-muted-foreground font-semibold block">
            Password {profile.password ? "(change)" : "(add password)"}
          </label>
          <div className="relative">
            <input type={showPw ? "text" : "password"}
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 pr-16"
              placeholder="New password (leave empty to remove)" value={editPw} onChange={e => setEditPw(e.target.value)}/>
            <button type="button" onClick={() => setShowPw(s=>!s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground">
              {showPw ? "Hide" : "Show"}
            </button>
          </div>
          {editPw && (
            <input type={showPw ? "text" : "password"}
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="Confirm new password" value={confirmPw} onChange={e => setConfirmPw(e.target.value)}/>
          )}
        </div>

        {/* XP Stats */}
        <div className="grid grid-cols-3 gap-3 py-3 border-t border-border">
          {[
            { label:"Level",    val:lv.level },
            { label:"Total XP", val:stats.xp },
            { label:"Streak",   val:`${stats.streak}d` },
          ].map(s => (
            <div key={s.label} className="text-center bg-muted/20 rounded-lg p-3">
              <p className="text-xl font-display font-extrabold text-foreground">{s.val}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        {/* XP breakdown */}
        <div className="border-t border-border pt-3 space-y-1.5">
          <p className="text-xs font-semibold text-muted-foreground mb-2">XP Earning Rates</p>
          {[["Task completed","10 XP"],["Puzzle solved","5 XP"],["Focus session","15 XP"],["Goal achieved","25 XP"]].map(([l,v])=>(
            <div key={l} className="flex justify-between text-xs">
              <span className="text-muted-foreground">{l}</span>
              <span className="text-primary font-semibold">{v}</span>
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
            <p className="text-red-400 text-xs">{error}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 flex-wrap">
          <button onClick={save} disabled={!editName.trim()}
            className="bg-primary text-primary-foreground px-5 py-2.5 rounded-lg text-sm font-bold hover:opacity-90 disabled:opacity-40 transition-opacity">
            {saved ? "✓ Saved!" : "Save Changes"}
          </button>
          <button onClick={onLogout}
            className="text-muted-foreground hover:text-foreground text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-muted/30 transition-colors border border-border">
            Log Out
          </button>
          {!confirmDelete ? (
            <button onClick={() => setConfirmDelete(true)}
              className="text-red-400 hover:text-red-300 text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-red-500/10 transition-colors ml-auto">
              Delete Account
            </button>
          ) : (
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-xs text-muted-foreground">Are you sure?</span>
              <button onClick={onDelete} className="text-xs bg-red-500 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-red-600 transition-colors">Yes, delete</button>
              <button onClick={() => setConfirmDelete(false)} className="text-xs border border-border px-3 py-1.5 rounded-lg font-medium text-muted-foreground hover:text-foreground">Cancel</button>
            </div>
          )}
        </div>
      </section>

      {/* All accounts */}
      <section className="bg-card border border-card-border rounded-xl p-6 space-y-4">
        <h2 className="font-display font-bold text-base text-foreground">All Accounts on this Device</h2>
        <p className="text-xs text-muted-foreground">To switch accounts, log out and select a different user from the login screen.</p>
        <div className="space-y-2">
          {allProfiles.map(p => {
            const pStats = getUserStats(p.id);
            const pLv = getLevel(pStats.xp);
            return (
              <div key={p.id} className={`flex items-center gap-4 px-4 py-3 rounded-xl border transition-colors ${p.id===profile.id ? "bg-primary/8 border-primary/25" : "border-border"}`}>
                <span className="text-2xl">{p.avatar}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-foreground">{p.name}</p>
                  <p className="text-xs text-muted-foreground">Level {pLv.level} · {pStats.xp} XP{p.password ? " · 🔒" : ""}</p>
                </div>
                {p.id===profile.id && <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full font-bold flex-shrink-0">You</span>}
              </div>
            );
          })}
        </div>
      </section>

      {/* About */}
      <section className="bg-card border border-card-border rounded-xl p-6">
        <h2 className="font-display font-bold text-base text-foreground mb-3">About StudySync</h2>
        <p className="text-sm text-muted-foreground">StudySync is your all-in-one academic companion — combining smart scheduling, mental conditioning puzzles, XP progression, and focus tools to help you study smarter every day.</p>
        <div className="grid grid-cols-2 gap-2 mt-4">
          {[["Version","2.1.0"],["Users","Unlimited"],["Storage","Local device"],["Backend","None required"]].map(([l,v])=>(
            <div key={l} className="flex justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">{l}</span>
              <span className="text-foreground font-semibold">{v}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
