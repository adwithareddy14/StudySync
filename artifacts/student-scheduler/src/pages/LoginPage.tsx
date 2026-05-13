import { useState } from "react";
import { motion } from "framer-motion";
import { loadProfiles, registerUser, loginUser, setSession } from "@/lib/storage";
import { AVATAR_OPTIONS } from "@/lib/data";
import type { UserProfile } from "@/lib/data";

interface Props { onLogin: (profile: UserProfile) => void; }
type Tab = "login" | "signup";

const GRADE_OPTIONS = [
  "Grade 1","Grade 2","Grade 3","Grade 4","Grade 5",
  "Grade 6","Grade 7","Grade 8","Grade 9","Grade 10",
  "Grade 11","Grade 12",
  "1st Year College","2nd Year College","3rd Year College","4th Year College",
  "Postgraduate","Other",
];

export default function LoginPage({ onLogin }: Props) {
  const [tab, setTab] = useState<Tab>("login");

  const [loginName, setLoginName]   = useState("");
  const [loginPw,   setLoginPw]     = useState("");
  const [loginErr,  setLoginErr]    = useState("");
  const [showLoginPw, setShowLoginPw] = useState(false);

  const [signName,   setSignName]   = useState("");
  const [signPw,     setSignPw]     = useState("");
  const [signPwConf, setSignPwConf] = useState("");
  const [signDob,    setSignDob]    = useState("");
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
    if (!signName.trim())        { setSignErr("Name / username is required."); return; }
    if (signName.trim().length < 2) { setSignErr("Name must be at least 2 characters."); return; }
    if (!signPw)                 { setSignErr("Password is required."); return; }
    if (signPw.length < 4)       { setSignErr("Password must be at least 4 characters."); return; }
    if (signPw !== signPwConf)   { setSignErr("Passwords do not match."); return; }
    if (!signDob)                { setSignErr("Date of birth is required."); return; }
    if (!signGrade)              { setSignErr("Please select your grade / year."); return; }
    const result = registerUser(signName.trim(), signAvatar, signPw, signDob, signGrade, signSchool);
    if ("error" in result) { setSignErr(result.error); return; }
    setSession(result.id); onLogin(result);
  }

  function switchTab(t: Tab) { setTab(t); setLoginErr(""); setSignErr(""); }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated gradient blobs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="blob-1 absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full opacity-[0.06]"
          style={{background:"radial-gradient(circle,#7c3aed,transparent 70%)"}}/>
        <div className="blob-2 absolute -bottom-40 -right-32 w-[450px] h-[450px] rounded-full opacity-[0.06]"
          style={{background:"radial-gradient(circle,#3b82f6,transparent 70%)"}}/>
        <div className="blob-3 absolute top-1/3 right-1/4 w-[300px] h-[300px] rounded-full opacity-[0.04]"
          style={{background:"radial-gradient(circle,#22c55e,transparent 70%)"}}/>
      </div>

      <div className="w-full max-w-md space-y-5 relative z-10">
        {/* Branding */}
        <motion.div initial={{opacity:0,y:-20}} animate={{opacity:1,y:0}} transition={{duration:0.5}}
          className="flex flex-col items-center gap-3 mb-2">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/40"
            style={{background:"linear-gradient(135deg,#7c3aed,#3b82f6)"}}>
            <span className="text-white font-display font-extrabold text-3xl">S</span>
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-display font-extrabold text-foreground">StudySync</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Your academic command center</p>
          </div>
        </motion.div>

        {/* Existing users */}
        {profiles.length > 0 && tab === "login" && (
          <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:0.1}}
            className="glass rounded-2xl p-4">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">
              {profiles.length} Account{profiles.length>1?"s":""} on this device
            </p>
            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {profiles.map(p => (
                <button key={p.id} onClick={() => setLoginName(p.name)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl border transition-all text-left group
                    ${loginName===p.name
                      ? "border-primary/40 bg-primary/10"
                      : "border-border/60 hover:border-primary/30 hover:bg-muted/20"}`}>
                  <span className="text-xl">{p.avatar}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-foreground truncate">{p.name}</p>
                    {p.grade && <p className="text-xs text-muted-foreground">{p.grade}{p.school?` · ${p.school}`:""}</p>}
                  </div>
                  <svg className="w-4 h-4 text-muted-foreground/40 group-hover:text-primary/60 transition-colors flex-shrink-0"
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
                  </svg>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Auth card */}
        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.15}}
          className="bg-card border border-card-border rounded-2xl overflow-hidden shadow-2xl">
          {/* Tabs */}
          <div className="flex border-b border-border">
            <button onClick={() => switchTab("login")}
              className={`flex-1 py-3.5 text-sm font-bold transition-all ${tab==="login"
                ? "text-primary border-b-2 border-primary bg-primary/5"
                : "text-muted-foreground hover:text-foreground"}`}>
              Log In
            </button>
            <button onClick={() => switchTab("signup")}
              className={`flex-1 py-3.5 text-sm font-bold transition-all ${tab==="signup"
                ? "text-primary border-b-2 border-primary bg-primary/5"
                : "text-muted-foreground hover:text-foreground"}`}>
              Create Account
            </button>
          </div>

          {/* ── LOGIN ── */}
          {tab === "login" && (
            <motion.form initial={{opacity:0}} animate={{opacity:1}} onSubmit={handleLogin}
              className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Username</label>
                <input
                  className="w-full border border-border rounded-xl px-3.5 py-3 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground/40"
                  placeholder="Enter your username" value={loginName}
                  onChange={e => setLoginName(e.target.value)} autoFocus maxLength={40}/>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Password</label>
                <div className="relative">
                  <input
                    type={showLoginPw ? "text" : "password"}
                    className="w-full border border-border rounded-xl px-3.5 py-3 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 pr-14 placeholder:text-muted-foreground/40"
                    placeholder="Enter your password" value={loginPw}
                    onChange={e => setLoginPw(e.target.value)} autoComplete="current-password"/>
                  <button type="button" onClick={() => setShowLoginPw(s=>!s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground font-medium px-1">
                    {showLoginPw ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
              {loginErr && (
                <div className="bg-red-500/10 border border-red-500/25 rounded-xl px-3.5 py-2.5">
                  <p className="text-red-400 text-xs font-medium">{loginErr}</p>
                </div>
              )}
              <button type="submit" className="w-full btn-gradient py-3 mt-1">Log In</button>
              <p className="text-center text-xs text-muted-foreground">
                New here?{" "}
                <button type="button" onClick={() => switchTab("signup")} className="text-primary font-semibold hover:underline">
                  Create an account
                </button>
              </p>
            </motion.form>
          )}

          {/* ── SIGNUP ── */}
          {tab === "signup" && (
            <motion.form initial={{opacity:0}} animate={{opacity:1}} onSubmit={handleSignup}
              className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* Avatar */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-2 block">Choose Avatar</label>
                <div className="flex flex-wrap gap-1.5">
                  {AVATAR_OPTIONS.map(av => (
                    <button type="button" key={av} onClick={() => setSignAvatar(av)}
                      className={`text-lg w-9 h-9 rounded-xl flex items-center justify-center transition-all
                        ${signAvatar===av ? "bg-primary/25 ring-2 ring-primary scale-110" : "border border-border hover:bg-muted/40"}`}>
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Full Name / Username <span className="text-red-400">*</span></label>
                <input className="w-full border border-border rounded-xl px-3.5 py-3 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground/40"
                  placeholder="e.g. Priya Sharma" value={signName}
                  onChange={e => setSignName(e.target.value)} autoFocus maxLength={40}/>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Date of Birth <span className="text-red-400">*</span></label>
                <input type="date"
                  className="w-full border border-border rounded-xl px-3.5 py-3 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 [color-scheme:dark]"
                  value={signDob} onChange={e => setSignDob(e.target.value)}
                  max={new Date().toISOString().slice(0,10)}/>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Grade / Year <span className="text-red-400">*</span></label>
                <select className="w-full border border-border rounded-xl px-3.5 py-3 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  value={signGrade} onChange={e => setSignGrade(e.target.value)}>
                  <option value="">Select your grade / year…</option>
                  {GRADE_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">School / Institution</label>
                <input className="w-full border border-border rounded-xl px-3.5 py-3 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground/40"
                  placeholder="Optional" value={signSchool}
                  onChange={e => setSignSchool(e.target.value)} maxLength={60}/>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Password <span className="text-red-400">*</span></label>
                <div className="relative">
                  <input type={showSignPw ? "text" : "password"}
                    className="w-full border border-border rounded-xl px-3.5 py-3 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 pr-14 placeholder:text-muted-foreground/40"
                    placeholder="At least 4 characters" value={signPw}
                    onChange={e => setSignPw(e.target.value)} autoComplete="new-password"/>
                  <button type="button" onClick={() => setShowSignPw(s=>!s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground font-medium px-1">
                    {showSignPw ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Confirm Password <span className="text-red-400">*</span></label>
                <input type={showSignPw ? "text" : "password"}
                  className="w-full border border-border rounded-xl px-3.5 py-3 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground/40"
                  placeholder="Re-enter password" value={signPwConf}
                  onChange={e => setSignPwConf(e.target.value)} autoComplete="new-password"/>
              </div>

              {signErr && (
                <div className="bg-red-500/10 border border-red-500/25 rounded-xl px-3.5 py-2.5">
                  <p className="text-red-400 text-xs font-medium">{signErr}</p>
                </div>
              )}

              <p className="text-xs text-muted-foreground/60"><span className="text-red-400">*</span> Required fields</p>

              <button type="submit" className="w-full btn-gradient py-3">Create Account & Start →</button>

              <p className="text-center text-xs text-muted-foreground">
                Already have an account?{" "}
                <button type="button" onClick={() => switchTab("login")} className="text-primary font-semibold hover:underline">Log in</button>
              </p>
            </motion.form>
          )}
        </motion.div>

        <motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.4}}
          className="text-center text-xs text-muted-foreground">
          All data stored locally on this device · No server required
        </motion.p>
      </div>
    </div>
  );
}
