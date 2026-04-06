import { useState, useEffect } from "react";
import type { UserProfile } from "@/lib/data";
import { getPuzzleStats, incrementPuzzleStat } from "@/lib/storage";
import { getRandomAptitudeQuestion as getAptitudeQuestion, generateMathQuestion, getAnagramChallenge } from "@/lib/puzzles";

interface Props { profile: UserProfile; }
type PuzzleType = "logic"|"aptitude"|"math"|"pattern"|"memory"|"scramble"|"breathing";

const PUZZLE_CARDS: { id:PuzzleType; icon:string; title:string; desc:string; color:string; bg:string }[] = [
  { id:"logic",     icon:"🧩", title:"Logic Puzzles",       desc:"Deductive reasoning & critical thinking",   color:"text-purple-400", bg:"bg-purple-500/10" },
  { id:"aptitude",  icon:"💡", title:"Aptitude Questions",  desc:"Verbal, numerical & reasoning problems",    color:"text-yellow-400", bg:"bg-yellow-500/10" },
  { id:"math",      icon:"📋", title:"Math Problems",       desc:"Arithmetic, algebra & number challenges",   color:"text-blue-400",   bg:"bg-blue-500/10" },
  { id:"pattern",   icon:"📊", title:"Pattern Recognition", desc:"Sequences, analogies & visual patterns",    color:"text-green-400",  bg:"bg-green-500/10" },
  { id:"memory",    icon:"🎮", title:"Memory Card Game",    desc:"Flip and match pairs to train your memory", color:"text-pink-400",   bg:"bg-pink-500/10" },
  { id:"scramble",  icon:"🔤", title:"Word Scramble",       desc:"Unscramble the letters to find the word",   color:"text-orange-400", bg:"bg-orange-500/10" },
  { id:"breathing", icon:"🍃", title:"Breathing & Relax",   desc:"Guided breathing to reset and refocus",     color:"text-cyan-400",   bg:"bg-cyan-500/10" },
];

export default function PuzzlesPage({ profile }: Props) {
  const [active, setActive] = useState<PuzzleType|null>(null);
  const [, setTick] = useState(0);
  const refresh = () => setTick(t=>t+1);

  if(active==="logic")     return <LogicPuzzle uid={profile.id} onBack={()=>{setActive(null);refresh();}} />;
  if(active==="aptitude")  return <AptitudePuzzle uid={profile.id} onBack={()=>{setActive(null);refresh();}} />;
  if(active==="math")      return <MathPuzzle uid={profile.id} onBack={()=>{setActive(null);refresh();}} />;
  if(active==="pattern")   return <PatternPuzzle uid={profile.id} onBack={()=>{setActive(null);refresh();}} />;
  if(active==="memory")    return <MemoryGame uid={profile.id} onBack={()=>{setActive(null);refresh();}} />;
  if(active==="scramble")  return <WordScramble uid={profile.id} onBack={()=>{setActive(null);refresh();}} />;
  if(active==="breathing") return <Breathing onBack={()=>setActive(null)} />;

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Mental Conditioning</h1>
        <p className="text-muted-foreground text-sm">Choose a category to train your mind.</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {PUZZLE_CARDS.map(p=>{
          const s = getPuzzleStats(profile.id, p.id);
          return (
            <button key={p.id} onClick={()=>setActive(p.id)} className="bg-card border border-card-border rounded-xl p-5 text-left hover:border-primary/40 hover:scale-[1.02] transition-all">
              <div className={`w-10 h-10 rounded-lg ${p.bg} flex items-center justify-center text-xl mb-3`}>{p.icon}</div>
              <h3 className={`font-display font-bold text-sm ${p.color} mb-1`}>{p.title}</h3>
              <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{p.desc}</p>
              <p className="text-xs text-muted-foreground font-semibold">{s.solved} solved total</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PuzzleShell({ title,subtitle,onBack,children }:{title:string;subtitle:string;onBack:()=>void;children:React.ReactNode}) {
  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="text-muted-foreground hover:text-foreground p-1.5 rounded-lg hover:bg-muted transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
        </button>
        <div><h1 className="text-xl font-display font-bold text-foreground">{title}</h1><p className="text-muted-foreground text-sm">{subtitle}</p></div>
      </div>
      {children}
    </div>
  );
}

function QResult({ correct,explanation,onNext }:{correct:boolean;explanation?:string;onNext:()=>void}) {
  return (
    <div className={`p-4 rounded-xl border ${correct?"bg-green-500/10 border-green-500/30":"bg-red-500/10 border-red-500/30"}`}>
      <p className={`font-bold text-sm ${correct?"text-green-400":"text-red-400"}`}>{correct?"✓ Correct! +5 XP":"✗ Incorrect"}</p>
      {explanation&&<p className="text-xs text-muted-foreground mt-1">{explanation}</p>}
      <button onClick={onNext} className="mt-3 bg-primary text-primary-foreground px-4 py-1.5 rounded-lg text-xs font-bold hover:opacity-90">Next →</button>
    </div>
  );
}

const LOGIC_QS=[
  {q:"All roses are flowers. Some flowers fade. Can we conclude all roses fade?",opts:["Yes","No","Maybe"],ans:1,exp:"No — only SOME flowers fade; roses may not be among them."},
  {q:"If it rains, the ground is wet. The ground is wet. Did it rain?",opts:["Definitely yes","Definitely no","Not necessarily"],ans:2,exp:"Not necessarily — other sources (sprinklers, floods) can wet the ground."},
  {q:"A is older than B. B is older than C. Who is youngest?",opts:["A","B","C"],ans:2,exp:"A>B>C, so C is youngest."},
  {q:"A bat + ball = $1.10. Bat costs $1 more than ball. Price of ball?",opts:["$0.10","$0.05","$0.15"],ans:1,exp:"Ball=x, Bat=x+1. 2x+1=1.10 → x=0.05."},
  {q:"Some doctors are teachers. All teachers are graduates. Are some doctors graduates?",opts:["Yes","No","Cannot determine"],ans:0,exp:"Yes — those doctors who are teachers must also be graduates."},
  {q:"Only members can enter. Tom entered. Is Tom a member?",opts:["Yes","No","Maybe"],ans:0,exp:"Yes — since only members can enter, and Tom entered, Tom must be a member."},
];

function LogicPuzzle({ uid,onBack }:{uid:string;onBack:()=>void}) {
  const [qi,setQi]=useState(0); const [sel,setSel]=useState<number|null>(null);
  const q=LOGIC_QS[qi%LOGIC_QS.length];
  function pick(i:number){if(sel!==null)return;setSel(i);incrementPuzzleStat(uid,i===q.ans,"logic");}
  function next(){setSel(null);setQi(n=>n+1);}
  return (
    <PuzzleShell title="Logic Puzzles" subtitle={`Question ${qi%LOGIC_QS.length+1} / ${LOGIC_QS.length}`} onBack={onBack}>
      <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
        <p className="text-foreground font-medium leading-relaxed">{q.q}</p>
        <div className="space-y-2">
          {q.opts.map((o,i)=>(
            <button key={i} onClick={()=>pick(i)} disabled={sel!==null} className={`w-full text-left px-4 py-3 rounded-lg border text-sm font-medium transition-all ${sel===null?"border-border hover:border-primary/50 hover:bg-primary/5":i===q.ans?"border-green-500 bg-green-500/10 text-green-400":sel===i?"border-red-500 bg-red-500/10 text-red-400":"border-border opacity-40"}`}>{o}</button>
          ))}
        </div>
        {sel!==null&&<QResult correct={sel===q.ans} explanation={q.exp} onNext={next}/>}
      </div>
    </PuzzleShell>
  );
}

function AptitudePuzzle({ uid,onBack }:{uid:string;onBack:()=>void}) {
  const [q,setQ]=useState(()=>getAptitudeQuestion()); const [sel,setSel]=useState<number|null>(null);
  function pick(i:number){if(sel!==null)return;setSel(i);incrementPuzzleStat(uid,i===q.answer,"aptitude");}
  function next(){setSel(null);setQ(getAptitudeQuestion());}
  return (
    <PuzzleShell title="Aptitude Questions" subtitle="Verbal, numerical & reasoning problems" onBack={onBack}>
      <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
        <p className="text-foreground font-medium leading-relaxed">{q.question}</p>
        <div className="space-y-2">
          {q.options.map((o:string,i:number)=>(
            <button key={i} onClick={()=>pick(i)} disabled={sel!==null} className={`w-full text-left px-4 py-3 rounded-lg border text-sm font-medium transition-all ${sel===null?"border-border hover:border-primary/50 hover:bg-primary/5":i===q.answer?"border-green-500 bg-green-500/10 text-green-400":sel===i?"border-red-500 bg-red-500/10 text-red-400":"border-border opacity-40"}`}>{o}</button>
          ))}
        </div>
        {sel!==null&&<QResult correct={sel===q.answer} explanation={q.explanation} onNext={next}/>}
      </div>
    </PuzzleShell>
  );
}

function MathPuzzle({ uid,onBack }:{uid:string;onBack:()=>void}) {
  const [q,setQ]=useState(()=>generateMathQuestion()); const [sel,setSel]=useState<number|null>(null);
  function pick(i:number){if(sel!==null)return;setSel(i);incrementPuzzleStat(uid,i===q.answer,"math");}
  function next(){setSel(null);setQ(generateMathQuestion());}
  return (
    <PuzzleShell title="Math Problems" subtitle="Arithmetic, algebra & number challenges" onBack={onBack}>
      <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
        <p className="text-foreground font-medium text-lg">{q.question}</p>
        <div className="grid grid-cols-2 gap-2">
          {q.options.map((o:string|number,i:number)=>(
            <button key={i} onClick={()=>pick(i)} disabled={sel!==null} className={`text-left px-4 py-3 rounded-lg border text-sm font-medium transition-all ${sel===null?"border-border hover:border-primary/50 hover:bg-primary/5":i===q.answer?"border-green-500 bg-green-500/10 text-green-400":sel===i?"border-red-500 bg-red-500/10 text-red-400":"border-border opacity-40"}`}>{o}</button>
          ))}
        </div>
        {sel!==null&&<QResult correct={sel===q.answer} explanation={q.explanation} onNext={next}/>}
      </div>
    </PuzzleShell>
  );
}

const PATTERNS=[
  {seq:"2, 4, 8, 16, ?",opts:["24","32","36","48"],ans:1,exp:"Each doubles. 16×2=32."},
  {seq:"1, 3, 6, 10, ?",opts:["13","15","16","14"],ans:1,exp:"+2,+3,+4,+5. 10+5=15."},
  {seq:"A, C, E, G, ?",opts:["H","I","J","K"],ans:1,exp:"Skip one letter. After G comes I."},
  {seq:"1, 1, 2, 3, 5, 8, ?",opts:["11","12","13","14"],ans:2,exp:"Fibonacci. 5+8=13."},
  {seq:"100, 50, 25, 12.5, ?",opts:["5","6","6.25","7"],ans:2,exp:"Each halved. 12.5÷2=6.25."},
  {seq:"2, 6, 18, 54, ?",opts:["108","162","180","216"],ans:1,exp:"Each ×3. 54×3=162."},
  {seq:"Z, Y, X, W, ?",opts:["A","U","V","T"],ans:2,exp:"Reverse alphabet. After W comes V."},
];

function PatternPuzzle({ uid,onBack }:{uid:string;onBack:()=>void}) {
  const [qi,setQi]=useState(0); const [sel,setSel]=useState<number|null>(null);
  const q=PATTERNS[qi%PATTERNS.length];
  function pick(i:number){if(sel!==null)return;setSel(i);incrementPuzzleStat(uid,i===q.ans,"pattern");}
  function next(){setSel(null);setQi(n=>n+1);}
  return (
    <PuzzleShell title="Pattern Recognition" subtitle="Sequences & visual patterns" onBack={onBack}>
      <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
        <div className="text-center py-4">
          <p className="text-xs text-muted-foreground mb-2 uppercase tracking-widest">Complete the sequence</p>
          <p className="text-2xl font-display font-bold text-foreground">{q.seq}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {q.opts.map((o,i)=>(
            <button key={i} onClick={()=>pick(i)} disabled={sel!==null} className={`text-center px-4 py-3 rounded-lg border text-sm font-bold transition-all ${sel===null?"border-border hover:border-primary/50 hover:bg-primary/5":i===q.ans?"border-green-500 bg-green-500/10 text-green-400":sel===i?"border-red-500 bg-red-500/10 text-red-400":"border-border opacity-40"}`}>{o}</button>
          ))}
        </div>
        {sel!==null&&<QResult correct={sel===q.ans} explanation={q.exp} onNext={next}/>}
      </div>
    </PuzzleShell>
  );
}

const EMOJIS=["🍕","🚀","🦁","🌺","🎵","🎯","🌙","🔥"];
function shuffleArr<T>(a:T[]):T[]{return [...a].sort(()=>Math.random()-0.5);}
interface Card{id:number;emoji:string;flipped:boolean;matched:boolean;}

function MemoryGame({ uid,onBack }:{uid:string;onBack:()=>void}) {
  const newDeck=()=>shuffleArr([...EMOJIS,...EMOJIS].map((e,i)=>({id:i,emoji:e,flipped:false,matched:false})));
  const [cards,setCards]=useState<Card[]>(newDeck);
  const [open,setOpen]=useState<number[]>([]);
  const [won,setWon]=useState(false);
  const [moves,setMoves]=useState(0);
  function flip(idx:number){
    if(open.length===2||cards[idx].matched||cards[idx].flipped)return;
    const next=cards.map((c,i)=>i===idx?{...c,flipped:true}:c);
    const o=[...open,idx];
    if(o.length===2){
      setMoves(m=>m+1);
      if(next[o[0]].emoji===next[o[1]].emoji){
        next[o[0]].matched=true;next[o[1]].matched=true;setOpen([]);
        if(next.every(c=>c.matched)){setWon(true);incrementPuzzleStat(uid,true,"memory");}
      }else{
        setOpen(o);setCards(next);
        setTimeout(()=>{setCards(c=>c.map((cc,i)=>o.includes(i)?{...cc,flipped:false}:cc));setOpen([]);},900);
        return;
      }
    }else setOpen(o);
    setCards(next);
  }
  return (
    <PuzzleShell title="Memory Card Game" subtitle="Flip and match pairs" onBack={onBack}>
      <div className="space-y-4">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Moves: <strong className="text-foreground">{moves}</strong></span>
          {won&&<span className="text-green-400 font-bold">🎉 +5 XP</span>}
          <button onClick={()=>{setCards(newDeck());setOpen([]);setWon(false);setMoves(0);}} className="text-xs text-primary font-bold hover:underline">Restart</button>
        </div>
        <div className="grid grid-cols-4 gap-3">
          {cards.map((c,i)=>(
            <button key={c.id} onClick={()=>flip(i)} className={`aspect-square rounded-xl border text-3xl flex items-center justify-center transition-all ${c.flipped||c.matched?"bg-primary/10 border-primary/40":"bg-card border-border hover:border-primary/30"} ${c.matched?"opacity-50":""}`}>
              {c.flipped||c.matched?c.emoji:"❓"}
            </button>
          ))}
        </div>
      </div>
    </PuzzleShell>
  );
}

function WordScramble({ uid,onBack }:{uid:string;onBack:()=>void}) {
  const [ch,setCh]=useState(()=>getAnagramChallenge());
  const [inp,setInp]=useState(""); const [res,setRes]=useState<"correct"|"wrong"|null>(null);
  function check(){const ok=inp.trim().toUpperCase()===ch.word.toUpperCase();setRes(ok?"correct":"wrong");incrementPuzzleStat(uid,ok,"scramble");}
  function next(){setCh(getAnagramChallenge());setInp("");setRes(null);}
  return (
    <PuzzleShell title="Word Scramble" subtitle="Unscramble the letters" onBack={onBack}>
      <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
        <div className="text-center py-4">
          <p className="text-xs text-muted-foreground mb-2 uppercase tracking-widest">Unscramble</p>
          <p className="text-3xl font-display font-extrabold text-primary tracking-widest">{ch.scrambled}</p>
          {ch.hint&&<p className="text-xs text-muted-foreground mt-2">Hint: {ch.hint}</p>}
        </div>
        <div className="flex gap-2">
          <input className="flex-1 border border-border rounded-lg px-3 py-2.5 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 uppercase" placeholder="Your answer..." value={inp} onChange={e=>setInp(e.target.value.toUpperCase())} onKeyDown={e=>e.key==="Enter"&&!res&&check()} disabled={!!res} autoFocus/>
          {!res&&<button onClick={check} disabled={!inp.trim()} className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-bold hover:opacity-90 disabled:opacity-40">Check</button>}
        </div>
        {res&&<QResult correct={res==="correct"} explanation={`The word was: ${ch.word}`} onNext={next}/>}
      </div>
    </PuzzleShell>
  );
}

const PHASES=[
  {label:"Inhale", dur:4, color:"text-cyan-400",   text:"Breathe in slowly..."},
  {label:"Hold",   dur:4, color:"text-blue-400",   text:"Hold your breath..."},
  {label:"Exhale", dur:4, color:"text-indigo-400", text:"Breathe out slowly..."},
  {label:"Hold",   dur:4, color:"text-violet-400", text:"Hold..."},
];

function Breathing({ onBack }:{onBack:()=>void}) {
  const [running,setRunning]=useState(false);
  const [phase,setPhase]=useState(0); const [sec,setSec]=useState(PHASES[0].dur);
  const [cycles,setCycles]=useState(0);
  const cur=PHASES[phase];
  const progress=((cur.dur-sec)/cur.dur)*100;

  useEffect(()=>{
    if(!running)return;
    const id=setInterval(()=>{
      setSec(s=>{
        if(s>1)return s-1;
        const next=(phase+1)%PHASES.length;
        if(next===0)setCycles(c=>c+1);
        setPhase(next);
        return PHASES[next].dur;
      });
    },1000);
    return()=>clearInterval(id);
  },[running,phase]);

  function reset(){setRunning(false);setPhase(0);setSec(PHASES[0].dur);setCycles(0);}

  return (
    <PuzzleShell title="Breathing & Relax" subtitle="Box breathing — 4 counts each phase" onBack={onBack}>
      <div className="bg-card border border-card-border rounded-xl p-8 flex flex-col items-center gap-6">
        <div className="relative w-44 h-44">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="4" className="text-muted/20"/>
            <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeDasharray="276.5" strokeDashoffset={276.5-(276.5*progress/100)} className={`transition-all duration-1000 ${cur.color}`}/>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="text-3xl font-display font-extrabold text-foreground">{sec}</p>
            <p className={`text-sm font-bold ${cur.color}`}>{cur.label}</p>
          </div>
        </div>
        <p className="text-muted-foreground text-sm italic text-center">{running?cur.text:"Press Start to begin guided box breathing"}</p>
        <div className="flex gap-3">
          <button onClick={()=>setRunning(r=>!r)} className="bg-primary text-primary-foreground px-6 py-2 rounded-full text-sm font-bold hover:opacity-90">{running?"Pause":"Start"}</button>
          <button onClick={reset} className="text-muted-foreground hover:text-foreground text-sm px-4 py-2 rounded-full hover:bg-muted">Reset</button>
        </div>
        <p className="text-xs text-muted-foreground">Cycles: <strong className="text-foreground">{cycles}</strong></p>
        <div className="grid grid-cols-4 gap-2 w-full text-center text-xs">
          {PHASES.map((p,i)=>(
            <div key={i} className={`p-2 rounded-lg border ${phase===i&&running?`border-primary/30 bg-primary/10 ${p.color} font-bold`:"border-transparent text-muted-foreground"}`}>
              <p className="font-semibold">{p.label}</p><p>{p.dur}s</p>
            </div>
          ))}
        </div>
      </div>
    </PuzzleShell>
  );
}
