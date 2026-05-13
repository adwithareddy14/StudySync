import { useState } from "react";
import { motion } from "framer-motion";
import { loadProfiles, registerUser, loginUser, setSession } from "@/lib/storage";
import { AVATAR_OPTIONS } from "@/lib/data";
import type { UserProfile } from "@/lib/data";

interface Props { onLogin: (profile: UserProfile) => void; }
type Tab = "login" | "signup";

const GRADE_OPTIONS = [
  "Grade 1","Grade 2","Grade 3","Grade 4","Grade 5","Grade 6",
  "Grade 7","Grade 8","Grade 9","Grade 10","Grade 11","Grade 12",
  "1st Year College","2nd Year College","3rd Year College","4th Year College",
  "Postgraduate","Other",
];

/* Floating particles scattered across the hero */
const PARTICLES = [
  { size:6,  top:"12%", left:"8%",  color:"#a78bfa", delay:0,   dur:4.2 },
  { size:10, top:"68%", left:"18%", color:"#60a5fa", delay:1.4, dur:5.1 },
  { size:4,  top:"30%", left:"72%", color:"#34d399", delay:2.8, dur:3.8 },
  { size:14, top:"82%", left:"58%", color:"#a78bfa", delay:0.6, dur:6   },
  { size:7,  top:"22%", left:"88%", color:"#60a5fa", delay:1.9, dur:4.5 },
  { size:5,  top:"50%", left:"42%", color:"#f472b6", delay:3.5, dur:5.5 },
  { size:12, top:"8%",  left:"52%", color:"#34d399", delay:0.9, dur:4.8 },
  { size:8,  top:"60%", left:"92%", color:"#fbbf24", delay:2.2, dur:3.6 },
  { size:3,  top:"78%", left:"35%", color:"#a78bfa", delay:4.1, dur:5.2 },
  { size:9,  top:"42%", left:"6%",  color:"#60a5fa", delay:1.1, dur:4.1 },
];

const headingLines = [
  { plain:"Plan ",  accent:"Smarter.", color:"linear-gradient(135deg,#c4b5fd,#7c3aed)", delay:0.15 },
  { plain:"Focus ", accent:"Deeper.",  color:"linear-gradient(135deg,#93c5fd,#2563eb)", delay:0.30 },
  { plain:"Achieve ",accent:"More.",   color:"linear-gradient(135deg,#6ee7b7,#059669)", delay:0.45 },
];

export default function LoginPage({ onLogin }: Props) {
  const [tab, setTab] = useState<Tab>("login");
  const [loginName, setLoginName] = useState("");
  const [loginPw,   setLoginPw]   = useState("");
  const [loginErr,  setLoginErr]  = useState("");
  const [showLoginPw, setShowLoginPw] = useState(false);

  const [signName,   setSignName]   = useState("");
  const [signPw,     setSignPw]     = useState("");
  const [signPwConf, setSignPwConf] = useState("");
  const [signGrade,  setSignGrade]  = useState("");
  const [signSchool, setSignSchool] = useState("");
  const [signAvatar, setSignAvatar] = useState(AVATAR_OPTIONS[0]);
  const [showSignPw, setShowSignPw] = useState(false);
  const [signErr,    setSignErr]    = useState("");

  const profiles = loadProfiles();

  function handleLogin(e: React.FormEvent) {
    e.preventDefault(); setLoginErr("");
    if (!loginName.trim()) { setLoginErr("Please enter your username."); return; }
    if (!loginPw)          { setLoginErr("Please enter your password."); return; }
    const r = loginUser(loginName.trim(), loginPw);
    if ("error" in r) { setLoginErr(r.error); return; }
    setSession(r.id); onLogin(r);
  }

  function handleSignup(e: React.FormEvent) {
    e.preventDefault(); setSignErr("");
    if (!signName.trim() || signName.trim().length < 2) { setSignErr("Name must be at least 2 characters."); return; }
    if (!signPw || signPw.length < 4)  { setSignErr("Password must be at least 4 characters."); return; }
    if (signPw !== signPwConf)         { setSignErr("Passwords do not match."); return; }
    if (!signGrade)                    { setSignErr("Please select your grade / year."); return; }
    const r = registerUser(signName.trim(), signAvatar, signPw, signGrade, signSchool);
    if ("error" in r) { setSignErr(r.error); return; }
    setSession(r.id); onLogin(r);
  }

  function switchTab(t: Tab) { setTab(t); setLoginErr(""); setSignErr(""); }

  return (
    <div className="min-h-screen bg-background flex items-stretch relative overflow-hidden">

      {/* ─── Large background blobs ─── */}
      <div className="pointer-events-none absolute inset-0">
        <div className="blob-1 absolute -top-56 -left-56 w-[700px] h-[700px] rounded-full"
          style={{background:"radial-gradient(circle,hsl(262 83% 58%/0.12),transparent 70%)"}}/>
        <div className="blob-2 absolute -bottom-56 -right-56 w-[650px] h-[650px] rounded-full"
          style={{background:"radial-gradient(circle,hsl(217 91% 60%/0.10),transparent 70%)"}}/>
        <div className="blob-3 absolute top-1/2 left-1/3 w-[400px] h-[400px] rounded-full -translate-x-1/2 -translate-y-1/2"
          style={{background:"radial-gradient(circle,hsl(142 70% 45%/0.06),transparent 70%)"}}/>
        {/* Grid overlay for premium feel */}
        <div className="absolute inset-0 opacity-[0.018]"
          style={{backgroundImage:"linear-gradient(rgba(148,163,184,.8) 1px,transparent 1px),linear-gradient(90deg,rgba(148,163,184,.8) 1px,transparent 1px)", backgroundSize:"40px 40px"}}/>
      </div>

      {/* ════ LEFT — Hero ════ */}
      <div className="hidden lg:flex flex-col justify-center px-14 xl:px-20 flex-1 relative z-10">

        {/* Floating particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {PARTICLES.map((p, i) => (
            <div key={i}
              className="absolute rounded-full"
              style={{
                width: p.size, height: p.size,
                top: p.top, left: p.left,
                background: `radial-gradient(circle, ${p.color}cc, transparent)`,
                boxShadow: `0 0 ${p.size * 3}px ${p.color}88`,
                animation: `particleFloat ${p.dur}s ease-in-out ${p.delay}s infinite`,
              }}
            />
          ))}
        </div>

        <div className="max-w-xl relative">
          {/* Badge */}
          <motion.div initial={{opacity:0,y:-16}} animate={{opacity:1,y:0}} transition={{duration:0.5}}
            className="mb-8 inline-flex items-center gap-2.5 glass rounded-full px-4 py-2">
            <div className="w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{background:"linear-gradient(135deg,#7c3aed,#3b82f6)"}}>
              <span className="text-white font-display font-black text-xs">S</span>
            </div>
            <span className="text-sm font-display font-semibold text-foreground/80">StudySync</span>
            <span className="text-xs bg-primary/15 text-primary px-2 py-0.5 rounded-full font-bold">v2.2</span>
          </motion.div>

          {/* Three-line headline */}
          <div className="mb-7">
            {headingLines.map((line, i) => (
              <motion.div key={i}
                initial={{opacity:0, x:-32}}
                animate={{opacity:1, x:0}}
                transition={{duration:0.55, delay:line.delay, ease:[0.22,1,0.36,1]}}>
                <h1 className="font-display font-black leading-[1.0] tracking-tight"
                  style={{fontSize:"clamp(2.8rem, 5.5vw, 4.8rem)"}}>
                  <span className="text-foreground">{line.plain}</span>
                  <span style={{background:line.color, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text"}}>
                    {line.accent}
                  </span>
                </h1>
              </motion.div>
            ))}
          </div>

          {/* Subtitle */}
          <motion.p initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.65,duration:0.5}}
            className="text-muted-foreground text-lg leading-relaxed mb-10 max-w-md font-medium">
            Your all-in-one academic command center — tasks, habits, focus, analytics, and mental conditioning puzzles.
          </motion.p>

          {/* Feature cards grid */}
          <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.80,duration:0.5}}
            className="grid grid-cols-2 gap-2.5 mb-10">
            {[
              {icon:"✅",label:"Smart Tasks",   sub:"Track & earn XP"},
              {icon:"🔥",label:"Habit Streaks", sub:"Daily check-ins"},
              {icon:"⏳",label:"Focus Timer",   sub:"Pomodoro + sounds"},
              {icon:"🧩",label:"Brain Puzzles", sub:"7 puzzle types"},
              {icon:"📅",label:"Schedule",      sub:"Daily planner"},
              {icon:"📊",label:"Analytics",     sub:"Progress insights"},
            ].map(f => (
              <div key={f.label} className="glass-card rounded-2xl px-3.5 py-3 flex items-center gap-3 group hover:border-primary/20 transition-all duration-200 hover:translate-y-[-2px]">
                <span className="text-xl flex-shrink-0">{f.icon}</span>
                <div className="min-w-0">
                  <p className="text-xs font-display font-bold text-foreground/90 leading-tight">{f.label}</p>
                  <p className="text-[10px] text-muted-foreground leading-tight">{f.sub}</p>
                </div>
              </div>
            ))}
          </motion.div>

          {/* Trust line */}
          <motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:1,duration:0.4}}
            className="text-xs text-muted-foreground/40 flex items-center gap-2">
            <span>🔒</span> All data stays on your device · No account sent to any server
          </motion.p>
        </div>
      </div>

      {/* ════ RIGHT — Auth ════ */}
      <div className="flex flex-col items-center justify-center w-full lg:w-[460px] xl:w-[480px] px-6 py-12 relative z-10 lg:border-l lg:border-border/30">

        {/* Mobile branding */}
        <motion.div initial={{opacity:0,y:-16}} animate={{opacity:1,y:0}} className="flex flex-col items-center mb-7 lg:hidden">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/40 mb-3"
            style={{background:"linear-gradient(135deg,#7c3aed,#3b82f6)"}}>
            <span className="text-white font-display font-black text-2xl">S</span>
          </div>
          <h1 className="text-3xl font-display font-black tracking-tight">
            <span style={{background:"linear-gradient(135deg,#c4b5fd,#60a5fa)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text"}}>StudySync</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5 font-medium">Plan Smarter. Focus Deeper.</p>
        </motion.div>

        <div className="w-full max-w-sm space-y-4">

          {/* Existing accounts */}
          {profiles.length > 0 && tab === "login" && (
            <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}}
              className="glass-card rounded-2xl p-4">
              <p className="text-[11px] font-display font-bold text-muted-foreground uppercase tracking-widest mb-3">
                {profiles.length} Account{profiles.length>1?"s":""} on this device
              </p>
              <div className="space-y-1.5 max-h-32 overflow-y-auto">
                {profiles.map(p => (
                  <button key={p.id} onClick={() => setLoginName(p.name)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all text-left group
                      ${loginName===p.name
                        ? "border-primary/50 bg-primary/10 shadow-sm"
                        : "border-border/50 hover:border-primary/25 hover:bg-muted/20"}`}>
                    <span className="text-xl">{p.avatar}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold text-sm text-foreground truncate">{p.name}</p>
                      {p.grade && <p className="text-[11px] text-muted-foreground">{p.grade}{p.school ? ` · ${p.school}`:""}</p>}
                    </div>
                    <svg className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary/50 flex-shrink-0 transition-colors"
                      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
                    </svg>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Auth card */}
          <motion.div initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{delay:0.12, duration:0.45, ease:[0.22,1,0.36,1]}}
            className="bg-card border border-card-border rounded-3xl overflow-hidden shadow-2xl shadow-black/25">

            {/* Tab bar */}
            <div className="flex border-b border-border bg-muted/20">
              {(["login","signup"] as Tab[]).map(t => (
                <button key={t} onClick={() => switchTab(t)}
                  className={`flex-1 py-4 text-sm font-display font-bold tracking-wide transition-all relative
                    ${tab===t ? "text-primary bg-background/60" : "text-muted-foreground hover:text-foreground hover:bg-background/30"}`}>
                  {t==="login" ? "Log In" : "Create Account"}
                  {tab===t && (
                    <div className="absolute bottom-0 left-1/4 right-1/4 h-0.5 rounded-full"
                      style={{background:"linear-gradient(90deg,#7c3aed,#3b82f6)"}}/>
                  )}
                </button>
              ))}
            </div>

            {/* ── LOGIN FORM ── */}
            {tab === "login" && (
              <motion.form key="login" initial={{opacity:0,x:-8}} animate={{opacity:1,x:0}}
                transition={{duration:0.2}} onSubmit={handleLogin} className="p-7 space-y-5">

                <Field label="Username" icon={<UserIcon/>}>
                  <input
                    className="w-full border border-border rounded-xl pl-10 pr-4 py-3 text-sm bg-background/70 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 placeholder:text-muted-foreground/40 transition-all"
                    placeholder="Enter your username" value={loginName}
                    onChange={e=>setLoginName(e.target.value)} autoFocus maxLength={40}/>
                </Field>

                <Field label="Password" icon={<LockIcon/>}>
                  <input type={showLoginPw?"text":"password"}
                    className="w-full border border-border rounded-xl pl-10 pr-14 py-3 text-sm bg-background/70 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 placeholder:text-muted-foreground/40 transition-all"
                    placeholder="Your password" value={loginPw}
                    onChange={e=>setLoginPw(e.target.value)} autoComplete="current-password"/>
                  <ToggleBtn show={showLoginPw} onToggle={()=>setShowLoginPw(s=>!s)}/>
                </Field>

                {loginErr && <ErrBox msg={loginErr}/>}

                <button type="submit"
                  className="w-full btn-gradient btn-glow py-3.5 text-[0.95rem] font-display font-extrabold tracking-wide rounded-2xl mt-1">
                  Log In →
                </button>
                <p className="text-center text-xs text-muted-foreground pt-1">
                  New here?{" "}
                  <button type="button" onClick={()=>switchTab("signup")} className="text-primary font-display font-bold hover:underline">
                    Create an account
                  </button>
                </p>
              </motion.form>
            )}

            {/* ── SIGNUP FORM ── */}
            {tab === "signup" && (
              <motion.form key="signup" initial={{opacity:0,x:8}} animate={{opacity:1,x:0}}
                transition={{duration:0.2}} onSubmit={handleSignup}
                className="p-7 space-y-4 max-h-[72vh] overflow-y-auto">

                {/* Avatar */}
                <div>
                  <label className="text-[11px] font-display font-bold text-muted-foreground mb-2.5 block uppercase tracking-widest">Avatar</label>
                  <div className="flex flex-wrap gap-1.5">
                    {AVATAR_OPTIONS.map(av => (
                      <button type="button" key={av} onClick={()=>setSignAvatar(av)}
                        className={`text-lg w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-150
                          ${signAvatar===av
                            ? "bg-primary/20 ring-2 ring-primary scale-115 shadow-lg shadow-primary/25"
                            : "border border-border hover:bg-muted/50 hover:scale-105"}`}>
                        {av}
                      </button>
                    ))}
                  </div>
                </div>

                <Field label="Name / Username *" icon={<UserIcon/>}>
                  <input className="w-full border border-border rounded-xl pl-10 pr-4 py-3 text-sm bg-background/70 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 placeholder:text-muted-foreground/40 transition-all"
                    placeholder="e.g. Priya Sharma" value={signName}
                    onChange={e=>setSignName(e.target.value)} autoFocus maxLength={40}/>
                </Field>

                <Field label="Grade / Year *" icon={<GradeIcon/>}>
                  <select className="w-full border border-border rounded-xl pl-10 pr-4 py-3 text-sm bg-background/70 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition-all appearance-none"
                    value={signGrade} onChange={e=>setSignGrade(e.target.value)}>
                    <option value="">Select your grade / year…</option>
                    {GRADE_OPTIONS.map(g=><option key={g} value={g}>{g}</option>)}
                  </select>
                </Field>

                <Field label="School / Institution" icon={<SchoolIcon/>}>
                  <input className="w-full border border-border rounded-xl pl-10 pr-4 py-3 text-sm bg-background/70 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 placeholder:text-muted-foreground/40 transition-all"
                    placeholder="Optional" value={signSchool}
                    onChange={e=>setSignSchool(e.target.value)} maxLength={60}/>
                </Field>

                <Field label="Password *" icon={<LockIcon/>}>
                  <input type={showSignPw?"text":"password"}
                    className="w-full border border-border rounded-xl pl-10 pr-14 py-3 text-sm bg-background/70 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 placeholder:text-muted-foreground/40 transition-all"
                    placeholder="At least 4 characters" value={signPw}
                    onChange={e=>setSignPw(e.target.value)} autoComplete="new-password"/>
                  <ToggleBtn show={showSignPw} onToggle={()=>setShowSignPw(s=>!s)}/>
                </Field>

                <Field label="Confirm Password *" icon={<ShieldIcon/>}>
                  <input type={showSignPw?"text":"password"}
                    className="w-full border border-border rounded-xl pl-10 pr-4 py-3 text-sm bg-background/70 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 placeholder:text-muted-foreground/40 transition-all"
                    placeholder="Re-enter your password" value={signPwConf}
                    onChange={e=>setSignPwConf(e.target.value)} autoComplete="new-password"/>
                </Field>

                {signErr && <ErrBox msg={signErr}/>}

                <button type="submit"
                  className="w-full btn-gradient btn-glow py-3.5 text-[0.95rem] font-display font-extrabold tracking-wide rounded-2xl">
                  Create Account &amp; Start →
                </button>
                <p className="text-center text-xs text-muted-foreground">
                  Already have an account?{" "}
                  <button type="button" onClick={()=>switchTab("login")} className="text-primary font-display font-bold hover:underline">Log in</button>
                </p>
              </motion.form>
            )}
          </motion.div>

          <motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.6}}
            className="text-center text-[11px] text-muted-foreground/40">
            🔒 No data leaves your device
          </motion.p>
        </div>
      </div>
    </div>
  );
}

/* ── Small reusable helpers ── */
function Field({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-[11px] font-display font-bold text-muted-foreground mb-2 block uppercase tracking-widest">{label}</label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/45 pointer-events-none">{icon}</span>
        {children}
      </div>
    </div>
  );
}
function ToggleBtn({ show, onToggle }: { show: boolean; onToggle: () => void }) {
  return (
    <button type="button" onClick={onToggle}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground hover:text-foreground font-display font-bold px-1 transition-colors">
      {show ? "Hide" : "Show"}
    </button>
  );
}
function ErrBox({ msg }: { msg: string }) {
  return (
    <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 flex items-start gap-2.5">
      <span className="text-red-400 flex-shrink-0 mt-0.5 text-sm">⚠</span>
      <p className="text-red-400 text-xs font-medium leading-relaxed">{msg}</p>
    </div>
  );
}
function UserIcon()   { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>; }
function LockIcon()   { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>; }
function GradeIcon()  { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0v7"/></svg>; }
function SchoolIcon() { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>; }
function ShieldIcon() { return <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>; }
