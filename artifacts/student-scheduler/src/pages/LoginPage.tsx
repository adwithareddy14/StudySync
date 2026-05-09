import { useState } from "react";
import { loadProfiles, registerUser, loginUser, setSession } from "@/lib/storage";
import { AVATAR_OPTIONS } from "@/lib/data";
import type { UserProfile } from "@/lib/data";

interface Props { onLogin: (profile: UserProfile) => void; }

export default function LoginPage({ onLogin }: Props) {
  const [tab, setTab] = useState<"login"|"signup">("login");
  const [name, setName]       = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar]   = useState(AVATAR_OPTIONS[0]);
  const [error, setError]     = useState("");
  const [showPw, setShowPw]   = useState(false);

  const profiles = loadProfiles();

  function handleLogin(e?: React.FormEvent) {
    e?.preventDefault(); setError("");
    if (!name.trim()) { setError("Please enter your username."); return; }
    const result = loginUser(name.trim(), password);
    if ("error" in result) { setError(result.error); return; }
    setSession(result.id); onLogin(result);
  }

  function handleSignup(e?: React.FormEvent) {
    e?.preventDefault(); setError("");
    if (!name.trim()) { setError("Please enter a username."); return; }
    if (name.trim().length < 2) { setError("Username must be at least 2 characters."); return; }
    const result = registerUser(name.trim(), avatar, password);
    if ("error" in result) { setError(result.error); return; }
    setSession(result.id); onLogin(result);
  }

  function quickLogin(p: UserProfile) {
    setError("");
    if (p.password) { setTab("login"); setName(p.name); setError("This account has a password. Please log in below."); return; }
    setSession(p.id); onLogin(p);
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3 mb-2">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center shadow-2xl shadow-primary/40">
            <span className="text-white font-display font-extrabold text-2xl">S</span>
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-display font-extrabold text-foreground">StudySync</h1>
            <p className="text-muted-foreground text-sm mt-1">Your academic command center</p>
          </div>
        </div>

        {/* Existing users quick-login */}
        {profiles.length > 0 && (
          <div className="bg-card border border-card-border rounded-xl p-4">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Existing Accounts</p>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {profiles.map(p => (
                <button key={p.id} onClick={() => quickLogin(p)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border border-border hover:border-primary/40 hover:bg-primary/5 transition-all text-left group">
                  <span className="text-2xl">{p.avatar}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-foreground">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.password ? "🔒 Password protected" : "Click to log in"}</p>
                  </div>
                  <svg className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Auth form */}
        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-border">
            <button onClick={() => { setTab("login"); setError(""); }} className={`flex-1 py-3 text-sm font-bold transition-colors ${tab==="login" ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-foreground"}`}>Log In</button>
            <button onClick={() => { setTab("signup"); setError(""); }} className={`flex-1 py-3 text-sm font-bold transition-colors ${tab==="signup" ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-foreground"}`}>Create Account</button>
          </div>

          <form onSubmit={tab==="login" ? handleLogin : handleSignup} className="p-5 space-y-4">
            {/* Avatar picker (signup only) */}
            {tab === "signup" && (
              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-2 block">Pick an Avatar</label>
                <div className="flex flex-wrap gap-1.5">
                  {AVATAR_OPTIONS.map(av => (
                    <button type="button" key={av} onClick={() => setAvatar(av)}
                      className={`text-xl w-9 h-9 rounded-lg flex items-center justify-center transition-all ${avatar===av ? "bg-primary/25 ring-2 ring-primary" : "hover:bg-muted border border-border"}`}>{av}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Username */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Username</label>
              <input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground/50"
                placeholder={tab==="signup" ? "Choose a username" : "Your username"}
                value={name} onChange={e => setName(e.target.value)} autoFocus maxLength={30} />
            </div>

            {/* Password */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                Password {tab==="signup" && <span className="font-normal text-muted-foreground/70">(optional)</span>}
              </label>
              <div className="relative">
                <input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 pr-10 placeholder:text-muted-foreground/50"
                  type={showPw ? "text" : "password"}
                  placeholder={tab==="signup" ? "Leave empty for no password" : "Your password"}
                  value={password} onChange={e => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShowPw(s=>!s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs">
                  {showPw ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
                <p className="text-red-400 text-xs font-medium">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button type="submit" className="w-full bg-primary text-primary-foreground py-3 rounded-lg text-sm font-bold hover:opacity-90 transition-opacity shadow-lg shadow-primary/20">
              {tab==="login" ? "Log In" : "Create Account & Start"}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          All data stored locally on this device · No server required
        </p>
      </div>
    </div>
  );
}
