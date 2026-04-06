import { useState } from "react";
import type { UserProfile, DinnerTime } from "@/lib/data";
import { AVATAR_OPTIONS, DEFAULT_DINNER_TIME, formatDinnerTime, getLevel } from "@/lib/data";
import { getUserStats } from "@/lib/storage";

interface Props {
  profile: UserProfile;
  profiles: UserProfile[];
  onSwitch: (id:string)=>void;
  onAdd: (n:string,a:string,d:DinnerTime)=>void;
  onUpdate: (id:string,n:string,a:string,d:DinnerTime)=>void;
  onDelete: (id:string)=>void;
}

export default function SettingsPage({ profile,profiles,onSwitch,onAdd,onUpdate,onDelete }:Props) {
  const [editName,setEditName]=useState(profile.name);
  const [editAvatar,setEditAvatar]=useState(profile.avatar);
  const [editDinner,setEditDinner]=useState<DinnerTime>(profile.dinnerTime??DEFAULT_DINNER_TIME);
  const [saved,setSaved]=useState(false);
  const stats=getUserStats(profile.id);
  const lv=getLevel(stats.xp);

  function save(){
    onUpdate(profile.id,editName,editAvatar,editDinner);
    setSaved(true); setTimeout(()=>setSaved(false),2000);
  }

  return (
    <div className="p-8 space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-sm">Manage your profile and preferences.</p>
      </div>

      {/* Active profile card */}
      <section className="bg-card border border-card-border rounded-xl p-6 space-y-5">
        <h2 className="font-display font-bold text-base text-foreground">Active Profile</h2>

        {/* Avatar */}
        <div>
          <label className="text-xs text-muted-foreground font-semibold mb-2 block">Avatar</label>
          <div className="flex flex-wrap gap-2">
            {AVATAR_OPTIONS.map(av=>(
              <button key={av} onClick={()=>setEditAvatar(av)} className={`text-2xl w-10 h-10 rounded-xl flex items-center justify-center transition-all ${editAvatar===av?"bg-primary/25 ring-2 ring-primary scale-110":"hover:bg-muted border border-border"}`}>{av}</button>
            ))}
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="text-xs text-muted-foreground font-semibold mb-1.5 block">Display Name</label>
          <input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" value={editName} onChange={e=>setEditName(e.target.value)} maxLength={24} placeholder="Your name"/>
        </div>

        {/* Dinner time */}
        <div>
          <label className="text-xs text-muted-foreground font-semibold mb-1.5 block">Dinner Time</label>
          <p className="text-xs text-muted-foreground mb-2">Your schedule adapts around this time.</p>
          <input type="time" className="w-48 border border-border rounded-lg px-3 py-2 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 [color-scheme:dark]" value={editDinner} onChange={e=>setEditDinner(e.target.value)}/>
          <p className="text-xs text-muted-foreground mt-1.5">→ Dinner block: {formatDinnerTime(editDinner)}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 py-3 border-t border-border">
          {[
            {label:"Level",   val:lv.level},
            {label:"Total XP",val:stats.xp},
            {label:"Streak",  val:`${stats.streak}d`},
          ].map(s=>(
            <div key={s.label} className="text-center bg-muted/20 rounded-lg p-3">
              <p className="text-xl font-display font-extrabold text-foreground">{s.val}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button onClick={save} disabled={!editName.trim()} className="bg-primary text-primary-foreground px-5 py-2.5 rounded-lg text-sm font-bold hover:opacity-90 disabled:opacity-40 transition-opacity">
            {saved?"✓ Saved!":"Save Changes"}
          </button>
          {profiles.length>1&&(
            <button onClick={()=>onDelete(profile.id)} className="text-red-400 hover:text-red-300 text-sm font-medium px-4 py-2 rounded-lg hover:bg-red-500/10 transition-colors">Delete Profile</button>
          )}
        </div>
      </section>

      {/* All profiles */}
      <section className="bg-card border border-card-border rounded-xl p-6 space-y-4">
        <h2 className="font-display font-bold text-base text-foreground">All Profiles</h2>
        <div className="space-y-2">
          {profiles.map(p=>(
            <div key={p.id} className={`flex items-center gap-4 px-4 py-3 rounded-xl border transition-colors ${p.id===profile.id?"bg-primary/8 border-primary/25":"border-border hover:bg-muted/10 cursor-pointer"}`}
              onClick={()=>p.id!==profile.id&&onSwitch(p.id)}>
              <span className="text-2xl">{p.avatar}</span>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm text-foreground">{p.name}</p>
                <p className="text-xs text-muted-foreground">Dinner at {p.dinnerTime} · Level {getLevel(getUserStats(p.id).xp).level}</p>
              </div>
              {p.id===profile.id&&<span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full font-bold flex-shrink-0">Active</span>}
            </div>
          ))}
        </div>
      </section>

      {/* About */}
      <section className="bg-card border border-card-border rounded-xl p-6">
        <h2 className="font-display font-bold text-base text-foreground mb-3">About StudySync</h2>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>StudySync is your all-in-one academic companion — combining smart scheduling, mental conditioning puzzles, XP progression, and focus tools to help you study smarter every day.</p>
          <div className="grid grid-cols-2 gap-3 pt-3">
            {[
              {label:"Version",   val:"2.0.0"},
              {label:"XP / Task", val:"10 XP"},
              {label:"XP / Puzzle",val:"5 XP"},
              {label:"XP / Focus",val:"15 XP"},
            ].map(i=>(
              <div key={i.label} className="flex justify-between text-xs">
                <span className="text-muted-foreground">{i.label}</span>
                <span className="text-foreground font-semibold">{i.val}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
