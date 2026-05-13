import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import type { UserProfile } from "@/lib/data";
import { AVATAR_OPTIONS, getLevel, getGradeLevel, GRADE_META } from "@/lib/data";
import { getUserStats, loadProfiles } from "@/lib/storage";

interface Props {
  profile: UserProfile;
  onUpdate: (name: string, avatar: string, password: string, grade: string, school: string) => void;
  onDelete: () => void;
  onLogout: () => void;
}

const GRADE_OPTIONS = [
  "Grade 1","Grade 2","Grade 3","Grade 4","Grade 5","Grade 6",
  "Grade 7","Grade 8","Grade 9","Grade 10","Grade 11","Grade 12",
  "1st Year College","2nd Year College","3rd Year College","4th Year College",
  "Postgraduate","Other",
];

export default function SettingsPage({ profile, onUpdate, onDelete, onLogout }: Props) {
  const [editName,   setEditName]   = useState(profile.name);
  const [editAvatar, setEditAvatar] = useState(profile.avatar);
  const [editPw,     setEditPw]     = useState("");
  const [editPwConf, setEditPwConf] = useState("");
  const [editGrade,  setEditGrade]  = useState(profile.grade ?? "");
  const [editSchool, setEditSchool] = useState(profile.school ?? "");
  const [saved,         setSaved]         = useState(false);
  const [error,         setError]         = useState("");
  const [showPw,        setShowPw]        = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const stats       = getUserStats(profile.id);
  const lv          = getLevel(stats.xp);
  const allProfiles = loadProfiles();
  const grade       = getGradeLevel(editGrade || profile.grade);
  const gradeMeta   = GRADE_META[grade];

  function save() {
    setError("");
    if (!editName.trim()) { setError("Name cannot be empty."); return; }
    if (editPw && editPw.length < 4) { setError("New password must be at least 4 characters."); return; }
    if (editPw && editPw !== editPwConf) { setError("Passwords do not match."); return; }
    const newPw = editPw.trim() || profile.password;
    onUpdate(editName.trim(), editAvatar, newPw, editGrade, editSchool);
    setEditPw(""); setEditPwConf("");
    setSaved(true); setTimeout(()=>setSaved(false), 2500);
    toast.success("Profile saved! ✨");
  }

  return (
    <div className="p-8 space-y-6 max-w-2xl">
      {/* Header */}
      <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}}>
        <h1 className="text-2xl font-display font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-sm">Manage your profile and preferences.</p>
      </motion.div>

      {/* Profile banner */}
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.05}}
        className="rounded-2xl p-5 relative overflow-hidden"
        style={{background:"linear-gradient(135deg,rgba(124,58,237,0.12),rgba(59,130,246,0.08))"}}>
        <div className="absolute inset-0 rounded-2xl border border-primary/10"/>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl bg-white/10 border border-white/10 shadow-lg flex-shrink-0">
            {profile.avatar}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-foreground font-display font-bold text-xl">{profile.name}</p>
            <p className="text-muted-foreground text-sm">{gradeMeta.emoji} {gradeMeta.label}</p>
            {profile.school && <p className="text-xs text-muted-foreground/70 mt-0.5">📍 {profile.school}</p>}
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-2xl font-display font-extrabold text-primary">{stats.xp}</p>
            <p className="text-xs text-muted-foreground">XP · Level {lv.level}</p>
          </div>
        </div>
        {/* Mini XP bar */}
        <div className="mt-3">
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-700"
              style={{width:`${lv.progress}%`,background:"linear-gradient(90deg,#7c3aed,#3b82f6)"}}/>
          </div>
          <p className="text-xs text-muted-foreground/60 mt-1">{lv.needed-lv.current} XP to Level {lv.level+1}</p>
        </div>
      </motion.div>

      {/* Edit form */}
      <motion.section initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.1}}
        className="bg-card border border-card-border rounded-2xl p-6 space-y-5 shadow-sm shadow-black/5">
        <h2 className="font-display font-bold text-base text-foreground flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-primary/15 flex items-center justify-center text-xs">✏️</span>
          Edit Profile
        </h2>

        {/* Avatar */}
        <div>
          <label className="text-xs font-bold text-muted-foreground mb-2 block uppercase tracking-wide">Avatar</label>
          <div className="flex flex-wrap gap-2">
            {AVATAR_OPTIONS.map(av=>(
              <button key={av} onClick={()=>setEditAvatar(av)}
                className={`text-2xl w-10 h-10 rounded-xl flex items-center justify-center transition-all
                  ${editAvatar===av ? "bg-primary/25 ring-2 ring-primary scale-110 shadow-md shadow-primary/20" : "hover:bg-muted border border-border"}`}>
                {av}
              </button>
            ))}
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="text-xs font-bold text-muted-foreground mb-2 block uppercase tracking-wide">Display Name</label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
            </span>
            <input className="w-full border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
              value={editName} onChange={e=>setEditName(e.target.value)} maxLength={40} placeholder="Your name"/>
          </div>
        </div>

        {/* Grade + School */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-muted-foreground mb-2 block uppercase tracking-wide">Grade / Year</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 7l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 21z"/></svg>
              </span>
              <select className="w-full border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                value={editGrade} onChange={e=>setEditGrade(e.target.value)}>
                <option value="">Select…</option>
                {GRADE_OPTIONS.map(g=><option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            {editGrade && (
              <p className="text-xs text-primary/70 mt-1 font-medium">{GRADE_META[getGradeLevel(editGrade)].emoji} {GRADE_META[getGradeLevel(editGrade)].focus}</p>
            )}
          </div>
          <div>
            <label className="text-xs font-bold text-muted-foreground mb-2 block uppercase tracking-wide">School / Institution</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
              </span>
              <input className="w-full border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                value={editSchool} onChange={e=>setEditSchool(e.target.value)}
                maxLength={60} placeholder="Optional"/>
            </div>
          </div>
        </div>

        {/* Password */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-muted-foreground block uppercase tracking-wide">Change Password</label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
            </span>
            <input type={showPw?"text":"password"}
              className="w-full border border-border rounded-xl pl-10 pr-16 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              placeholder="New password (leave blank to keep current)"
              value={editPw} onChange={e=>setEditPw(e.target.value)}/>
            <button type="button" onClick={()=>setShowPw(s=>!s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground font-semibold px-1">
              {showPw?"Hide":"Show"}
            </button>
          </div>
          {editPw && (
            <input type={showPw?"text":"password"}
              className="w-full border border-border rounded-xl px-4 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              placeholder="Confirm new password"
              value={editPwConf} onChange={e=>setEditPwConf(e.target.value)}/>
          )}
        </div>

        {/* XP stats */}
        <div className="grid grid-cols-3 gap-3 py-3 border-t border-border">
          {[
            {label:"Level",   val:lv.level,       color:"text-yellow-400", bg:"bg-yellow-500/10"},
            {label:"Total XP",val:stats.xp,        color:"text-primary",    bg:"bg-primary/10"},
            {label:"Streak",  val:`${stats.streak}d`, color:"text-orange-400", bg:"bg-orange-500/10"},
          ].map(s=>(
            <div key={s.label} className={`text-center ${s.bg} rounded-xl p-3`}>
              <p className={`text-xl font-display font-extrabold ${s.color}`}>{s.val}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        {/* XP breakdown */}
        <div className="border-t border-border pt-3 space-y-1.5">
          <p className="text-xs font-bold text-muted-foreground mb-2 uppercase tracking-wide">XP Earning Rates</p>
          {[["✅ Task completed","10 XP"],["🧩 Puzzle solved","5 XP"],["⏳ Focus session","15 XP"],["🏆 Goal achieved","25 XP"]].map(([l,v])=>(
            <div key={l} className="flex justify-between text-xs py-1.5 px-3 rounded-lg hover:bg-muted/20 transition-colors">
              <span className="text-muted-foreground">{l}</span>
              <span className="text-primary font-bold">{v}</span>
            </div>
          ))}
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 flex items-center gap-2">
            <span className="text-red-400">⚠</span>
            <p className="text-red-400 text-xs font-medium">{error}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 flex-wrap pt-1">
          <button onClick={save} disabled={!editName.trim()}
            className="btn-gradient flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
            {saved
              ? <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>Saved!</>
              : "Save Changes"}
          </button>
          <button onClick={onLogout}
            className="text-muted-foreground hover:text-foreground text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-muted/40 transition-all border border-border">
            Log Out
          </button>
          {!confirmDelete ? (
            <button onClick={()=>setConfirmDelete(true)}
              className="text-red-400 hover:text-red-300 text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-red-500/10 transition-all ml-auto">
              Delete Account
            </button>
          ) : (
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-xs text-muted-foreground">Are you sure?</span>
              <button onClick={onDelete} className="text-xs bg-red-500 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-red-600 transition-colors">Yes, delete</button>
              <button onClick={()=>setConfirmDelete(false)} className="text-xs border border-border px-3 py-1.5 rounded-lg font-semibold text-muted-foreground hover:text-foreground transition-colors">Cancel</button>
            </div>
          )}
        </div>
      </motion.section>

      {/* All accounts */}
      <motion.section initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.15}}
        className="bg-card border border-card-border rounded-2xl p-6 space-y-4 shadow-sm shadow-black/5">
        <h2 className="font-display font-bold text-base text-foreground flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-secondary/15 flex items-center justify-center text-xs">👥</span>
          All Accounts on this Device
        </h2>
        <p className="text-xs text-muted-foreground">To switch accounts, log out and select a different user.</p>
        <div className="space-y-2">
          {allProfiles.map(p=>{
            const pStats = getUserStats(p.id);
            const pLv    = getLevel(pStats.xp);
            const pGrade = getGradeLevel(p.grade);
            return (
              <div key={p.id}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl border transition-all
                  ${p.id===profile.id ? "border-primary/30 bg-primary/5" : "border-border hover:border-border/80"}`}>
                <span className="text-2xl">{p.avatar}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-foreground">{p.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {GRADE_META[pGrade].emoji} Level {pLv.level} · {pStats.xp} XP
                    {p.grade ? ` · ${p.grade}` : ""}
                  </p>
                </div>
                {p.id===profile.id && (
                  <span className="text-xs bg-primary/20 text-primary px-2.5 py-1 rounded-full font-bold flex-shrink-0">You</span>
                )}
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* About */}
      <motion.section initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.2}}
        className="bg-card border border-card-border rounded-2xl p-6 shadow-sm shadow-black/5">
        <h2 className="font-display font-bold text-base text-foreground mb-3 flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-accent/15 flex items-center justify-center text-xs">ℹ️</span>
          About StudySync
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed">Your all-in-one academic companion — combining smart scheduling, mental conditioning puzzles, XP progression, habit tracking, and focus tools to help you study smarter every day.</p>
        <div className="grid grid-cols-2 gap-2 mt-4">
          {[["Version","2.2.0"],["Users","Unlimited"],["Storage","Local device"],["Backend","None required"]].map(([l,v])=>(
            <div key={l} className="flex justify-between text-xs py-2 px-3 rounded-lg bg-muted/20">
              <span className="text-muted-foreground">{l}</span>
              <span className="text-foreground font-bold">{v}</span>
            </div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
