import { useState, useEffect, useRef } from "react";
import type { UserProfile } from "@/lib/data";
import { addFocusMinutes } from "@/lib/storage";

interface Props { profile: UserProfile; }

type Mode = "focus"|"rest";
type Sound = "rain"|"forest"|"white"|"cafe"|"ocean"|null;

const SOUNDS: { id: Exclude<Sound,null>; icon:string; label:string }[] = [
  { id:"rain",   icon:"🌧️", label:"Rain" },
  { id:"forest", icon:"🌲", label:"Forest" },
  { id:"white",  icon:"📺", label:"White Noise" },
  { id:"cafe",   icon:"☕", label:"Cafe" },
  { id:"ocean",  icon:"🌊", label:"Ocean" },
];

const MUSIC_LINKS = [
  { label:"YouTube Lofi",        url:"https://www.youtube.com/results?search_query=lofi+hip+hop+study+music",     icon:"🎵" },
  { label:"Spotify Deep Focus",  url:"https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ",                icon:"🎧" },
  { label:"YouTube Binaural",    url:"https://www.youtube.com/results?search_query=binaural+beats+study+focus",  icon:"🔊" },
  { label:"Rain Sounds",         url:"https://www.youtube.com/results?search_query=rain+sounds+for+studying",    icon:"🌧️" },
];

function createAmbientAudio(ctx: AudioContext, gain: GainNode, type: Exclude<Sound,null>): () => void {
  const bufSize = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(2, bufSize, ctx.sampleRate);
  for (let ch=0; ch<2; ch++) {
    const d = buf.getChannelData(ch);
    if (type==="white") {
      for (let i=0; i<bufSize; i++) d[i]=Math.random()*2-1;
    } else if (type==="ocean") {
      let l=0;
      for (let i=0; i<bufSize; i++) { const w=Math.random()*2-1; l=(l+(0.02*w))/1.02; d[i]=l*3.5; }
    } else {
      let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
      for (let i=0; i<bufSize; i++) {
        const w=Math.random()*2-1;
        b0=0.99886*b0+w*0.0555179; b1=0.99332*b1+w*0.0750759; b2=0.9690*b2+w*0.153852;
        b3=0.8665*b3+w*0.3104856; b4=0.55*b4+w*0.5329522; b5=-0.7616*b5-w*0.01689;
        d[i]=(b0+b1+b2+b3+b4+b5+b6+w*0.5362)*0.11; b6=w*0.115926;
      }
    }
  }
  const filt = ctx.createBiquadFilter();
  if (type==="rain")   { filt.type="highpass"; filt.frequency.value=600; }
  else if (type==="forest") { filt.type="bandpass"; filt.frequency.value=700; filt.Q.value=0.5; }
  else if (type==="cafe")   { filt.type="lowpass"; filt.frequency.value=1200; }
  else if (type==="ocean")  { filt.type="lowpass"; filt.frequency.value=300; }
  else { filt.type="allpass"; }
  const src = ctx.createBufferSource();
  src.buffer=buf; src.loop=true;
  src.connect(filt); filt.connect(gain);
  src.start();
  return () => { try { src.stop(); } catch {} };
}

export default function FocusPage({ profile }: Props) {
  const [mode, setMode]       = useState<Mode>("focus");
  const [customFocus, setCustomFocus] = useState(25);
  const [customRest, setCustomRest]   = useState(5);
  const [editingFocus, setEditingFocus] = useState(false);
  const [editingRest, setEditingRest]   = useState(false);
  const [sec, setSec]         = useState(25*60);
  const [running, setRunning] = useState(false);
  const [done, setDone]       = useState(false);
  const [sound, setSound]     = useState<Sound>(null);
  const [vol, setVol]         = useState(50);

  const ctxRef  = useRef<AudioContext|null>(null);
  const gainRef = useRef<GainNode|null>(null);
  const stopRef = useRef<(()=>void)|null>(null);
  const startedAtRef = useRef<number>(0);

  const totalSec = mode==="focus" ? customFocus*60 : customRest*60;
  const mm = Math.floor(sec/60);
  const ss = sec%60;
  const radius = 90; const circ = 2*Math.PI*radius;
  const elapsed = totalSec - sec;
  const offset  = circ - (circ * elapsed / totalSec);

  useEffect(() => {
    setSec(mode==="focus" ? customFocus*60 : customRest*60);
    setRunning(false); setDone(false);
  }, [mode, customFocus, customRest]);

  useEffect(() => {
    if (!running) return;
    startedAtRef.current = Date.now();
    const t = setInterval(() => {
      setSec(s => {
        if (s <= 1) {
          clearInterval(t); setRunning(false); setDone(true);
          const elapsedMin = Math.round((Date.now()-startedAtRef.current)/60000);
          if (elapsedMin >= 1) addFocusMinutes(profile.id, elapsedMin);
          return 0;
        }
        return s-1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, profile.id]);

  useEffect(() => {
    if (gainRef.current) gainRef.current.gain.value = vol/100*0.7;
  }, [vol]);

  function toggleSound(id: Exclude<Sound,null>) {
    if (sound===id) { stopRef.current?.(); stopRef.current=null; setSound(null); return; }
    stopRef.current?.();
    if (!ctxRef.current || ctxRef.current.state==="closed") {
      ctxRef.current = new AudioContext();
      gainRef.current = ctxRef.current.createGain();
      gainRef.current.gain.value = vol/100*0.7;
      gainRef.current.connect(ctxRef.current.destination);
    }
    if (ctxRef.current.state==="suspended") ctxRef.current.resume();
    stopRef.current = createAmbientAudio(ctxRef.current, gainRef.current!, id);
    setSound(id);
  }

  function resetTimer() { setRunning(false); setSec(mode==="focus" ? customFocus*60 : customRest*60); setDone(false); }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Focus Space</h1>
        <p className="text-muted-foreground text-sm">Deep work tools and ambient environments.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Timer card */}
        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          {/* Mode tabs */}
          <div className="flex p-3 bg-muted/10 gap-1">
            <button onClick={() => setMode("focus")} className={`flex items-center gap-2 flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${mode==="focus"?"bg-muted/40 text-foreground":"text-muted-foreground hover:text-foreground"}`}>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
              Focus
            </button>
            <button onClick={() => setMode("rest")} className={`flex items-center gap-2 flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${mode==="rest"?"bg-muted/40 text-foreground":"text-muted-foreground hover:text-foreground"}`}>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 12s1-5 8-5 8 5 8 5-1 5-8 5-8-5-8-5z"/><circle cx="12" cy="12" r="2"/></svg>
              Rest
            </button>
          </div>

          {/* Custom duration controls */}
          <div className="flex items-center justify-center gap-4 px-6 pt-4">
            <div className="flex flex-col items-center gap-1">
              <span className="text-xs font-semibold text-muted-foreground">Focus min</span>
              {editingFocus ? (
                <input type="number" min={1} max={180} className="w-16 text-center border border-primary rounded-lg py-1 text-sm bg-background text-foreground focus:outline-none"
                  value={customFocus} onChange={e => setCustomFocus(Math.max(1,Math.min(180,Number(e.target.value))))}
                  onBlur={() => { setEditingFocus(false); if(mode==="focus"){setSec(customFocus*60);setRunning(false);setDone(false);} }} autoFocus />
              ) : (
                <button onClick={() => setEditingFocus(true)} className="text-sm font-bold text-primary hover:underline px-2 py-1 rounded border border-primary/30 w-16 text-center">{customFocus} min</button>
              )}
            </div>
            <div className="text-muted-foreground text-sm">+</div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-xs font-semibold text-muted-foreground">Rest min</span>
              {editingRest ? (
                <input type="number" min={1} max={60} className="w-16 text-center border border-primary rounded-lg py-1 text-sm bg-background text-foreground focus:outline-none"
                  value={customRest} onChange={e => setCustomRest(Math.max(1,Math.min(60,Number(e.target.value))))}
                  onBlur={() => { setEditingRest(false); if(mode==="rest"){setSec(customRest*60);setRunning(false);setDone(false);} }} autoFocus />
              ) : (
                <button onClick={() => setEditingRest(true)} className="text-sm font-bold text-primary hover:underline px-2 py-1 rounded border border-primary/30 w-16 text-center">{customRest} min</button>
              )}
            </div>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-1 px-4">Click a duration to edit it</p>

          {/* Ring */}
          <div className="flex flex-col items-center py-6 px-6 gap-5">
            <div className="relative">
              <svg className="w-52 h-52 -rotate-90" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r={radius} fill="none" stroke="currentColor" strokeWidth="6" className="text-muted/20"/>
                <circle cx="100" cy="100" r={radius} fill="none" stroke="#6366f1" strokeWidth="6" strokeLinecap="round"
                  strokeDasharray={circ} strokeDashoffset={offset} className="transition-all duration-1000"/>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-4xl font-display font-extrabold text-foreground tabular-nums">
                  {String(mm).padStart(2,"0")}:{String(ss).padStart(2,"0")}
                </p>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">
                  {mode==="focus" ? "DEEP WORK" : "REST"}
                </p>
              </div>
            </div>

            {done && (
              <div className="text-center">
                <p className="text-green-400 font-bold text-sm">🎉 Session complete! +15 XP earned</p>
              </div>
            )}

            <div className="flex items-center gap-3">
              <button onClick={() => { setRunning(r=>!r); setDone(false); }}
                className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-full text-sm font-bold hover:opacity-90 transition-opacity">
                {running
                  ? <><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>Pause</>
                  : <><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>Start</>}
              </button>
              <button onClick={resetTimer} className="w-10 h-10 rounded-full bg-muted hover:bg-muted/70 flex items-center justify-center text-muted-foreground transition-colors">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
              </button>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Ambient audio */}
          <div className="bg-card border border-card-border rounded-xl p-5">
            <h2 className="font-display font-bold text-sm text-foreground mb-0.5">Ambient Audio</h2>
            <p className="text-xs text-muted-foreground mb-4">Background noise for deep focus</p>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {SOUNDS.map(s => (
                <button key={s.id} onClick={() => toggleSound(s.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all ${sound===s.id?"bg-primary/15 border-primary/40 text-primary":"border-border hover:border-primary/30 text-muted-foreground hover:text-foreground"}`}>
                  <span className="text-base">{s.icon}</span>{s.label}
                  {sound===s.id && <span className="ml-auto text-xs animate-pulse">●</span>}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072M12 6v12m-3.536-9.536a5 5 0 000 7.072"/></svg>
                  Volume
                </div>
                <span>{vol}%</span>
              </div>
              <input type="range" min={0} max={100} value={vol} onChange={e=>setVol(Number(e.target.value))} className="w-full h-1.5 bg-muted rounded-full appearance-none cursor-pointer accent-primary"/>
            </div>
          </div>

          {/* Music links */}
          <div className="bg-card border border-card-border rounded-xl p-5">
            <h2 className="font-display font-bold text-sm text-foreground mb-4">Music & Integrations</h2>
            <div className="space-y-2">
              {MUSIC_LINKS.map(l => (
                <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-between px-4 py-3 border border-border rounded-lg hover:border-primary/40 hover:bg-primary/5 transition-all group">
                  <div className="flex items-center gap-3">
                    <span>{l.icon}</span>
                    <span className="text-sm font-medium text-foreground">{l.label}</span>
                  </div>
                  <svg className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
                </a>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="bg-card border border-card-border rounded-xl p-5">
            <h2 className="font-display font-bold text-sm text-foreground mb-3">Session Info</h2>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between"><span>Focus duration</span><span className="text-foreground font-semibold">{customFocus} min</span></div>
              <div className="flex justify-between"><span>Rest duration</span><span className="text-foreground font-semibold">{customRest} min</span></div>
              <div className="flex justify-between"><span>XP per session</span><span className="text-primary font-semibold">+15 XP</span></div>
              <div className="flex justify-between"><span>Active sound</span><span className="text-foreground font-semibold">{sound ?? "None"}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
