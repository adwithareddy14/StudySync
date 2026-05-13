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

const FEATURES = [
  { icon:"✅", label:"Smart Tasks" },
  { icon:"🔥", label:"Habit Streaks" },
  { icon:"⏳", label:"Focus Timer" },
  { icon:"🧩", label:"Brain Puzzles" },
  { icon:"📅", label:"Schedule" },
  { icon:"📊", label:"Analytics" },
];

const stagger = {
  container: { hidden:{}, show:{ transition:{ staggerChildren:0.08 } } },
  item: { hidden:{opacity:0,y:16}, show:{opacity:1,y:0,transition:{ease:"easeOut",duration:0.4}} },
};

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
    const result = loginUser(loginName.trim(), loginPw);
    if ("error" in result) { setLoginErr(result.error); return; }
    setSession(result.id); onLogin(result);
  }

  function handleSignup(e: React.FormEvent) {
    e.preventDefault(); setSignErr("");
    if (!signName.trim() || signName.trim().length < 2) { setSignErr("Name must be at least 2 characters."); return; }
    if (!signPw || signPw.length < 4)  { setSignErr("Password must be at least 4 characters."); return; }
    if (signPw !== signPwConf)         { setSignErr("Passwords do not match."); return; }
    if (!signGrade)                    { setSignErr("Please select your grade / year."); return; }
    const result = registerUser(signName.trim(), signAvatar, signPw, signGrade, signSchool);
    if ("error" in result) { setSignErr(result.error); return; }
    setSession(result.id); onLogin(result);
  }

  function switchTab(t: Tab) { setTab(t); setLoginErr(""); setSignErr(""); }

  return (
    <div className="min-h-screen bg-background flex items-stretch relative overflow-hidden">
      {/* ── Animated blobs ── */}
      <div className="pointer-events-none absolute inset-0">
        <div className="blob-1 absolute -top-48 -left-48 w-[600px] h-[600px] rounded-full opacity-[0.07]"
          style={{background:"radial-gradient(circle,#7c3aed,transparent 70%)"}}/>
        <div className="blob-2 absolute -bottom-48 -right-48 w-[560px] h-[560px] rounded-full opacity-[0.06]"
          style={{background:"radial-gradient(circle,#3b82f6,transparent 70%)"}}/>
        <div className="blob-3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full opacity-[0.035]"
          style={{background:"radial-gradient(circle,#22c55e,transparent 70%)"}}/>
      </div>

      {/* ═══ LEFT — Hero Panel ═══ */}
      <div className="hidden lg:flex flex-col justify-center px-16 flex-1 relative z-10">
        <motion.div variants={stagger.container} initial="hidden" animate="show" className="max-w-lg">

          {/* Floating icon illustration */}
          <motion.div variants={stagger.item} className="mb-8">
            <div className="hero-float w-24 h-24 rounded-3xl flex items-center justify-center shadow-2xl shadow-primary/40 mb-6"
              style={{background:"linear-gradient(135deg,#7c3aed,#3b82f6)"}}>
              <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"/>
              </svg>
            </div>
          </motion.div>

          {/* Big gradient heading */}
          <motion.div variants={stagger.item} className="mb-4">
            <h1 className="text-5xl xl:text-6xl font-display font-extrabold leading-[1.1] tracking-tight">
              <span className="text-foreground">Organize</span>{" "}
              <span style={{background:"linear-gradient(135deg,#a78bfa,#60a5fa)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text"}}>
                Your Day.
              </span>
              <br/>
              <span className="text-foreground">Achieve </span>
              <span style={{background:"linear-gradient(135deg,#7c3aed,#22c55e)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text"}}>
                More.
              </span>
            </h1>
          </motion.div>

          <motion.p variants={stagger.item} className="text-muted-foreground text-lg leading-relaxed mb-8 max-w-md">
            Your all-in-one academic command center — tasks, habits, focus, analytics, and mental conditioning, built for students who aim high.
          </motion.p>

          {/* Feature grid */}
          <motion.div variants={stagger.item} className="grid grid-cols-3 gap-2 mb-10">
            {FEATURES.map(f=>(
              <div key={f.label} className="glass rounded-2xl px-3 py-2.5 flex items-center gap-2.5">
                <span className="text-lg">{f.icon}</span>
                <span className="text-xs font-semibold text-foreground/80">{f.label}</span>
              </div>
            ))}
          </motion.div>

          {/* Social proof line */}
          <motion.p variants={stagger.item} className="text-xs text-muted-foreground/50">
            🔒 All data stays on your device · No account data sent to any server
          </motion.p>
        </motion.div>
      </div>

      {/* ═══ RIGHT — Auth Panel ═══ */}
      <div className="flex flex-col items-center justify-center w-full lg:w-auto lg:min-w-[440px] lg:max-w-[480px] px-6 py-10 relative z-10">
        {/* Mobile branding */}
        <motion.div initial={{opacity:0,y:-16}} animate={{opacity:1,y:0}} className="flex flex-col items-center mb-6 lg:hidden">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl shadow-primary/40 mb-3"
            style={{background:"linear-gradient(135deg,#7c3aed,#3b82f6)"}}>
            <span className="text-white font-display font-extrabold text-2xl">S</span>
          </div>
          <h1 className="text-2xl font-display font-extrabold">
            <span style={{background:"linear-gradient(135deg,#a78bfa,#60a5fa)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text"}}>StudySync</span>
          </h1>
          <p className="text-muted-foreground text-xs mt-1">Organize. Focus. Achieve.</p>
        </motion.div>

        <div className="w-full max-w-sm space-y-4">
          {/* Existing accounts quick-select */}
          {profiles.length > 0 && tab === "login" && (
            <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}}
              className="glass rounded-2xl p-4">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">
                {profiles.length} Account{profiles.length>1?"s":""} on device
              </p>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {profiles.map(p => (
                  <button key={p.id} onClick={() => setLoginName(p.name)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl border transition-all text-left group
                      ${loginName===p.name
                        ? "border-primary/50 bg-primary/10 shadow-sm shadow-primary/10"
                        : "border-border/60 hover:border-primary/30 hover:bg-muted/20"}`}>
                    <span className="text-xl">{p.avatar}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-foreground truncate">{p.name}</p>
                      {p.grade && <p className="text-xs text-muted-foreground">{p.grade}{p.school?` · ${p.school}`:""}</p>}
                    </div>
                    <svg className="w-4 h-4 text-muted-foreground/40 group-hover:text-primary/60 flex-shrink-0 transition-colors"
                      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Auth card */}
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.1}}
            className="bg-card border border-card-border rounded-3xl overflow-hidden shadow-2xl shadow-black/30">
            {/* Tabs */}
            <div className="flex border-b border-border">
              {(["login","signup"] as Tab[]).map(t => (
                <button key={t} onClick={() => switchTab(t)}
                  className={`flex-1 py-4 text-sm font-bold tracking-wide transition-all relative
                    ${tab===t ? "text-primary bg-primary/5" : "text-muted-foreground hover:text-foreground"}`}>
                  {t==="login" ? "Log In" : "Create Account"}
                  {tab===t && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary to-secondary"/>}
                </button>
              ))}
            </div>

            {/* ── LOGIN ── */}
            {tab === "login" && (
              <motion.form key="login" initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}}
                onSubmit={handleLogin} className="p-7 space-y-5">
                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-2 block tracking-wide uppercase">Username</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                    </span>
                    <input
                      className="w-full border border-border rounded-xl pl-10 pr-4 py-3 text-sm bg-background/60 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 placeholder:text-muted-foreground/40 transition-all"
                      placeholder="Enter your username" value={loginName}
                      onChange={e => setLoginName(e.target.value)} autoFocus maxLength={40}/>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-2 block tracking-wide uppercase">Password</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                    </span>
                    <input type={showLoginPw?"text":"password"}
                      className="w-full border border-border rounded-xl pl-10 pr-14 py-3 text-sm bg-background/60 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 placeholder:text-muted-foreground/40 transition-all"
                      placeholder="Your password" value={loginPw}
                      onChange={e=>setLoginPw(e.target.value)} autoComplete="current-password"/>
                    <button type="button" onClick={()=>setShowLoginPw(s=>!s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground font-semibold px-1">
                      {showLoginPw?"Hide":"Show"}
                    </button>
                  </div>
                </div>
                {loginErr && (
                  <div className="bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3 flex items-start gap-2">
                    <span className="text-red-400 mt-0.5 flex-shrink-0">⚠</span>
                    <p className="text-red-400 text-xs font-medium leading-relaxed">{loginErr}</p>
                  </div>
                )}
                <button type="submit"
                  className="w-full btn-gradient btn-glow py-3.5 text-base font-extrabold tracking-wide rounded-2xl mt-2">
                  Log In →
                </button>
                <p className="text-center text-xs text-muted-foreground pt-1">
                  New here?{" "}
                  <button type="button" onClick={()=>switchTab("signup")} className="text-primary font-bold hover:underline">
                    Create an account
                  </button>
                </p>
              </motion.form>
            )}

            {/* ── SIGNUP ── */}
            {tab === "signup" && (
              <motion.form key="signup" initial={{opacity:0,x:10}} animate={{opacity:1,x:0}}
                onSubmit={handleSignup} className="p-7 space-y-4 max-h-[75vh] overflow-y-auto">
                {/* Avatar picker */}
                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-2 block tracking-wide uppercase">Choose Avatar</label>
                  <div className="flex flex-wrap gap-1.5">
                    {AVATAR_OPTIONS.map(av => (
                      <button type="button" key={av} onClick={()=>setSignAvatar(av)}
                        className={`text-lg w-9 h-9 rounded-xl flex items-center justify-center transition-all
                          ${signAvatar===av ? "bg-primary/25 ring-2 ring-primary scale-110 shadow-md shadow-primary/20" : "border border-border hover:bg-muted/40"}`}>
                        {av}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-2 block tracking-wide uppercase">Name / Username <span className="text-red-400 normal-case font-normal">*</span></label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                    </span>
                    <input className="w-full border border-border rounded-xl pl-10 pr-4 py-3 text-sm bg-background/60 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground/40 transition-all"
                      placeholder="e.g. Priya Sharma" value={signName}
                      onChange={e=>setSignName(e.target.value)} autoFocus maxLength={40}/>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-2 block tracking-wide uppercase">Grade / Year <span className="text-red-400 normal-case font-normal">*</span></label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z"/><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"/></svg>
                    </span>
                    <select className="w-full border border-border rounded-xl pl-10 pr-4 py-3 text-sm bg-background/60 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none"
                      value={signGrade} onChange={e=>setSignGrade(e.target.value)}>
                      <option value="">Select your grade / year…</option>
                      {GRADE_OPTIONS.map(g=><option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-2 block tracking-wide uppercase">School / Institution</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
                    </span>
                    <input className="w-full border border-border rounded-xl pl-10 pr-4 py-3 text-sm bg-background/60 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground/40 transition-all"
                      placeholder="Optional" value={signSchool}
                      onChange={e=>setSignSchool(e.target.value)} maxLength={60}/>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-2 block tracking-wide uppercase">Password <span className="text-red-400 normal-case font-normal">*</span></label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                    </span>
                    <input type={showSignPw?"text":"password"}
                      className="w-full border border-border rounded-xl pl-10 pr-14 py-3 text-sm bg-background/60 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground/40 transition-all"
                      placeholder="At least 4 characters" value={signPw}
                      onChange={e=>setSignPw(e.target.value)} autoComplete="new-password"/>
                    <button type="button" onClick={()=>setShowSignPw(s=>!s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground font-semibold px-1">
                      {showSignPw?"Hide":"Show"}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-2 block tracking-wide uppercase">Confirm Password <span className="text-red-400 normal-case font-normal">*</span></label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                    </span>
                    <input type={showSignPw?"text":"password"}
                      className="w-full border border-border rounded-xl pl-10 pr-4 py-3 text-sm bg-background/60 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground/40 transition-all"
                      placeholder="Re-enter your password" value={signPwConf}
                      onChange={e=>setSignPwConf(e.target.value)} autoComplete="new-password"/>
                  </div>
                </div>

                {signErr && (
                  <div className="bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3 flex items-start gap-2">
                    <span className="text-red-400 mt-0.5 flex-shrink-0">⚠</span>
                    <p className="text-red-400 text-xs font-medium">{signErr}</p>
                  </div>
                )}

                <button type="submit"
                  className="w-full btn-gradient btn-glow py-3.5 text-base font-extrabold tracking-wide rounded-2xl mt-1">
                  Create Account &amp; Start →
                </button>

                <p className="text-center text-xs text-muted-foreground">
                  Already have an account?{" "}
                  <button type="button" onClick={()=>switchTab("login")} className="text-primary font-bold hover:underline">Log in</button>
                </p>
              </motion.form>
            )}
          </motion.div>

          <motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.5}}
            className="text-center text-xs text-muted-foreground/50 mt-2">
            🔒 No data leaves your device
          </motion.p>
        </div>
      </div>
    </div>
  );
}
