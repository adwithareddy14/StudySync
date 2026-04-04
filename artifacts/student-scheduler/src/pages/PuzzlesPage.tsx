import { useState } from "react";
import { generateSudoku, getRandomAptitudeQuestion, getAnagramChallenge, generateMathQuestion } from "@/lib/puzzles";
import type { UserProfile } from "@/lib/data";
import { getPuzzleStats, incrementPuzzleStat } from "@/lib/storage";

type PuzzleType = "menu" | "sudoku" | "aptitude" | "anagram" | "math";
interface Props { profile: UserProfile }

export default function PuzzlesPage({ profile }: Props) {
  const [active, setActive] = useState<PuzzleType>("menu");
  const [statsKey, setStatsKey] = useState(0);
  const stats = getPuzzleStats(profile.id);

  const refresh = () => setStatsKey(k => k + 1);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <div className="bg-gradient-to-br from-violet-600 to-indigo-700 rounded-2xl p-5 text-white shadow-xl">
        <h1 className="text-2xl font-display font-bold">Brain Puzzles</h1>
        <p className="text-white/70 text-sm mt-1">Unlimited challenges — sharpens your mind every session</p>
        <div className="flex gap-3 mt-3">
          <span className="text-xs bg-white/20 px-3 py-1 rounded-full font-semibold">{stats.solved} solved</span>
          <span className="text-xs bg-white/20 px-3 py-1 rounded-full font-semibold">{stats.attempted} attempted</span>
          {stats.attempted > 0 && <span className="text-xs bg-white/20 px-3 py-1 rounded-full font-semibold">{Math.round(stats.solved/stats.attempted*100)}% accuracy</span>}
        </div>
      </div>

      {active === "menu"     && <PuzzleMenu onSelect={setActive} />}
      {active === "sudoku"   && <SudokuGame   profileId={profile.id} onBack={() => { setActive("menu"); refresh(); }} />}
      {active === "aptitude" && <AptitudeGame profileId={profile.id} onBack={() => { setActive("menu"); refresh(); }} />}
      {active === "anagram"  && <AnagramGame  profileId={profile.id} onBack={() => { setActive("menu"); refresh(); }} />}
      {active === "math"     && <MathGame     profileId={profile.id} onBack={() => { setActive("menu"); refresh(); }} />}
    </div>
  );
}

function PuzzleMenu({ onSelect }: { onSelect: (t: PuzzleType) => void }) {
  const items = [
    { id: "sudoku"   as PuzzleType, icon: "🔢", title: "Sudoku",              sub: "Fresh 9×9 board every game — Easy / Medium / Hard",          color: "from-blue-500 to-indigo-600" },
    { id: "aptitude" as PuzzleType, icon: "🧮", title: "Aptitude Challenge",  sub: "50+ questions cycling infinitely — logic, maths, reasoning",  color: "from-emerald-500 to-teal-600" },
    { id: "anagram"  as PuzzleType, icon: "🔤", title: "Word Scramble",       sub: "Unscramble the hidden word — 20 words, loops endlessly",      color: "from-pink-500 to-rose-600" },
    { id: "math"     as PuzzleType, icon: "⚡", title: "Speed Maths",         sub: "Unlimited mental arithmetic — auto-advances, 3 levels",      color: "from-amber-500 to-orange-600" },
  ];
  return (
    <div className="grid gap-4">
      {items.map(p => (
        <button key={p.id} onClick={() => onSelect(p.id)} className="text-left rounded-2xl overflow-hidden shadow-sm border border-card-border hover:shadow-md transition-all group">
          <div className={`bg-gradient-to-r ${p.color} px-5 py-5 flex items-center gap-4`}>
            <span className="text-4xl">{p.icon}</span>
            <div className="flex-1">
              <p className="text-white font-display font-bold text-lg">{p.title}</p>
              <p className="text-white/75 text-xs mt-0.5">{p.sub}</p>
            </div>
            <span className="text-white/60 text-2xl group-hover:translate-x-1 transition-transform">›</span>
          </div>
        </button>
      ))}
    </div>
  );
}

// ─── SUDOKU ───────────────────────────────────────────────────────────────────
type SD = "easy" | "medium" | "hard";
function SudokuGame({ profileId, onBack }: { profileId: string; onBack: () => void }) {
  const [diff, setDiff] = useState<SD>("medium");
  const [puzzle, setPuzzle] = useState<(number|null)[][]>([]);
  const [solution, setSolution] = useState<(number|null)[][]>([]);
  const [board, setBoard] = useState<(number|null)[][]>([]);
  const [fixed, setFixed] = useState<boolean[][]>([]);
  const [sel, setSel] = useState<[number,number]|null>(null);
  const [won, setWon] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [started, setStarted] = useState(false);

  function newGame(d: SD) {
    const g = generateSudoku(d);
    setPuzzle(g.puzzle); setSolution(g.solution);
    setBoard(g.puzzle.map(r=>[...r]));
    setFixed(g.puzzle.map(r=>r.map(c=>c!==null)));
    setSel(null); setWon(false); setMistakes(0); setStarted(true);
  }

  function place(n: number) {
    if (!sel || won) return;
    const [r,c] = sel;
    if (fixed[r]?.[c]) return;
    const next = board.map(row=>[...row]);
    next[r][c] = n;
    setBoard(next);
    if (solution[r][c] !== n) { setMistakes(m=>m+1); }
    else {
      const complete = next.every((row,ri)=>row.every((cell,ci)=>cell===solution[ri][ci]));
      if (complete) { setWon(true); incrementPuzzleStat(profileId, true); }
    }
  }

  function erase() {
    if (!sel || won) return;
    const [r,c] = sel;
    if (fixed[r]?.[c]) return;
    const next = board.map(row=>[...row]);
    next[r][c] = null; setBoard(next);
  }

  function cellCls(r: number, c: number) {
    const isFix = fixed[r]?.[c]; const isSel = sel?.[0]===r&&sel?.[1]===c;
    const val = board[r]?.[c]; const ok = val===null||val===solution[r]?.[c];
    const hi = sel&&board[sel[0]]?.[sel[1]]!==null&&val===board[sel[0]]?.[sel[1]]&&!isSel;
    let b = "h-10 w-10 text-sm flex items-center justify-center cursor-pointer rounded font-bold transition-all select-none ";
    if (isSel) b += "bg-primary text-primary-foreground ";
    else if (hi) b += "bg-primary/20 text-primary ";
    else if (isFix) b += "bg-muted text-foreground ";
    else if (!ok) b += "bg-red-50 dark:bg-red-900/30 text-red-500 ";
    else b += "bg-card text-indigo-600 dark:text-indigo-400 hover:bg-primary/10 ";
    b += c%3===2&&c<8?"border-r-2 border-r-gray-400 dark:border-r-gray-600 ":"border-r border-r-gray-200 dark:border-r-gray-700 ";
    b += r%3===2&&r<8?"border-b-2 border-b-gray-400 dark:border-b-gray-600 ":"border-b border-b-gray-200 dark:border-b-gray-700 ";
    return b;
  }

  if (!started) return (
    <div className="space-y-4">
      <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 font-semibold">‹ Back to Puzzles</button>
      <h2 className="text-xl font-display font-bold text-foreground">Sudoku</h2>
      <p className="text-muted-foreground text-sm">Every game is freshly generated — no two alike:</p>
      <div className="grid grid-cols-3 gap-3">
        {(["easy","medium","hard"] as SD[]).map(d=>(
          <button key={d} onClick={()=>newGame(d)} className="py-5 rounded-2xl border-2 font-display font-bold capitalize transition-all border-border hover:border-primary hover:bg-primary/5 text-foreground">
            {d==="easy"?"😊 Easy":d==="medium"?"🤔 Medium":"😤 Hard"}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 font-semibold">‹ Back</button>
        <div className="flex gap-2 items-center">
          <span className="text-xs text-muted-foreground capitalize bg-muted px-2 py-0.5 rounded-full">{diff}</span>
          {mistakes>0&&<span className="text-xs text-red-500 font-bold">{mistakes} mistake{mistakes>1?"s":""}</span>}
        </div>
        <button onClick={()=>newGame(diff)} className="text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-full font-bold hover:bg-primary/20 transition-colors">New Game</button>
      </div>
      {won&&<div className="bg-green-50 dark:bg-green-950/40 border border-green-300 dark:border-green-700 rounded-2xl p-4 text-center">
        <p className="text-2xl font-display font-bold text-green-700 dark:text-green-400">Solved! 🎉</p>
        <button onClick={()=>newGame(diff)} className="mt-3 bg-green-600 text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-green-700">Play Again</button>
      </div>}
      <div className="overflow-x-auto flex justify-center">
        <div className="border-2 border-gray-500 rounded-xl overflow-hidden">
          {board.map((row,r)=>(
            <div key={r} className="flex">
              {row.map((cell,c)=>(
                <div key={c} className={cellCls(r,c)} onClick={()=>setSel([r,c])}>{cell??""}</div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-center gap-2 flex-wrap">
        {[1,2,3,4,5,6,7,8,9].map(n=>(
          <button key={n} onClick={()=>place(n)} className="w-11 h-11 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary font-bold text-sm transition-colors border border-primary/20">{n}</button>
        ))}
        <button onClick={erase} className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-900/20 hover:bg-red-100 text-red-500 font-bold text-sm transition-colors border border-red-200 dark:border-red-800">✕</button>
      </div>
      <div className="flex justify-center gap-2">
        {(["easy","medium","hard"] as SD[]).map(d=>(
          <button key={d} onClick={()=>{setDiff(d);newGame(d);}} className={`text-xs px-3 py-1.5 rounded-full font-bold capitalize ${diff===d?"bg-primary text-primary-foreground":"bg-muted text-muted-foreground hover:bg-muted/80"}`}>{d}</button>
        ))}
      </div>
    </div>
  );
}

// ─── APTITUDE ─────────────────────────────────────────────────────────────────
function AptitudeGame({ profileId, onBack }: { profileId: string; onBack: () => void }) {
  const [usedIds, setUsedIds] = useState<number[]>([]);
  const [q, setQ] = useState(()=>getRandomAptitudeQuestion());
  const [chosen, setChosen] = useState<number|null>(null);
  const [score, setScore] = useState({c:0,t:0});

  function next() {
    const nq = getRandomAptitudeQuestion(usedIds.length>=45?[]:usedIds);
    setQ(nq); setUsedIds(p=>[...p,nq.id]); setChosen(null);
  }
  function pick(i: number) {
    if (chosen!==null) return;
    setChosen(i);
    const ok = i===q.answer;
    incrementPuzzleStat(profileId, ok);
    setScore(s=>({c:s.c+(ok?1:0),t:s.t+1}));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 font-semibold">‹ Back</button>
        <span className="text-xs text-muted-foreground font-semibold">Q{score.t+1} · {score.c}/{score.t} correct</span>
      </div>
      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-200 dark:border-emerald-700 rounded-2xl p-5">
        <div className="flex justify-between items-start mb-3">
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/50 px-2.5 py-0.5 rounded-full">{q.category}</span>
        </div>
        <p className="text-foreground font-semibold text-base leading-relaxed">{q.question}</p>
      </div>
      <div className="space-y-2">
        {q.options.map((opt,i)=>{
          let cls="w-full text-left p-4 rounded-xl border-2 font-semibold text-sm transition-all ";
          if (chosen===null) cls+="border-border bg-card hover:border-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-foreground";
          else if (i===q.answer) cls+="border-green-400 bg-green-50 dark:bg-green-950/30 text-green-800 dark:text-green-400";
          else if (i===chosen) cls+="border-red-400 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400";
          else cls+="border-border bg-muted/30 text-muted-foreground";
          return (
            <button key={i} className={cls} onClick={()=>pick(i)}>
              <span className="font-bold mr-2 text-muted-foreground">{String.fromCharCode(65+i)}.</span>{opt}
              {chosen!==null&&i===q.answer&&<span className="float-right text-green-500">✓</span>}
              {chosen!==null&&i===chosen&&i!==q.answer&&<span className="float-right text-red-500">✗</span>}
            </button>
          );
        })}
      </div>
      {chosen!==null&&(
        <div className="space-y-3">
          <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-700 rounded-xl p-4">
            <p className="text-blue-800 dark:text-blue-400 text-sm font-bold mb-1">Explanation</p>
            <p className="text-blue-700 dark:text-blue-300 text-sm">{q.explanation}</p>
          </div>
          <button onClick={next} className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-3.5 rounded-xl font-display font-bold text-sm hover:opacity-90">Next Question →</button>
        </div>
      )}
    </div>
  );
}

// ─── ANAGRAM ──────────────────────────────────────────────────────────────────
function AnagramGame({ profileId, onBack }: { profileId: string; onBack: () => void }) {
  const [used, setUsed] = useState<string[]>([]);
  const [ch, setCh] = useState(()=>getAnagramChallenge());
  const [input, setInput] = useState("");
  const [result, setResult] = useState<"correct"|"wrong"|null>(null);
  const [score, setScore] = useState({c:0,t:0});
  const [hint, setHint] = useState(false);

  function submit() {
    if (!input.trim()) return;
    const ok = input.trim().toUpperCase()===ch.original;
    setResult(ok?"correct":"wrong");
    incrementPuzzleStat(profileId, ok);
    setScore(s=>({c:s.c+(ok?1:0),t:s.t+1}));
  }
  function next() {
    const nc = getAnagramChallenge(used.length>=18?[]:used);
    setCh(nc); setUsed(p=>[...p,nc.original]); setInput(""); setResult(null); setHint(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 font-semibold">‹ Back</button>
        <span className="text-xs text-muted-foreground font-semibold">{score.c}/{score.t} correct</span>
      </div>
      <div className="bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-950/40 dark:to-rose-950/30 border border-pink-200 dark:border-pink-700 rounded-2xl p-6 text-center">
        <p className="text-sm text-pink-600 dark:text-pink-400 font-bold mb-4">Unscramble this word</p>
        <div className="flex justify-center gap-2 flex-wrap mb-4">
          {ch.scrambled.split("").map((l,i)=>(
            <div key={i} className="w-11 h-13 bg-white dark:bg-card border-2 border-pink-300 dark:border-pink-600 rounded-xl flex items-center justify-center text-xl font-display font-extrabold text-pink-700 dark:text-pink-400 shadow-sm py-3">{l}</div>
          ))}
        </div>
        {hint && <p className="text-pink-500 dark:text-pink-400 text-sm italic">{ch.hint}</p>}
        {!hint && result===null && <button onClick={()=>setHint(true)} className="text-xs text-pink-400 dark:text-pink-500 underline">Show hint</button>}
      </div>
      {result===null
        ? <div className="flex gap-2">
            <input className="flex-1 border-2 border-border rounded-xl px-4 py-3 text-base font-display font-bold uppercase tracking-widest focus:outline-none focus:border-pink-400 bg-card text-foreground"
              placeholder="Your answer..." value={input} onChange={e=>setInput(e.target.value.toUpperCase())}
              onKeyDown={e=>e.key==="Enter"&&submit()} maxLength={ch.original.length+2} />
            <button onClick={submit} className="bg-pink-500 text-white px-5 py-3 rounded-xl font-display font-bold hover:bg-pink-600 transition-colors">Go!</button>
          </div>
        : <div className={`rounded-xl p-4 text-center ${result==="correct"?"bg-green-50 dark:bg-green-950/30 border border-green-300 dark:border-green-700":"bg-red-50 dark:bg-red-950/30 border border-red-300 dark:border-red-700"}`}>
            <p className={`font-display font-bold text-lg ${result==="correct"?"text-green-700 dark:text-green-400":"text-red-700 dark:text-red-400"}`}>
              {result==="correct"?"Correct! 🎉":`The word was: ${ch.original}`}
            </p>
          </div>
      }
      {result!==null&&<button onClick={next} className="w-full bg-gradient-to-r from-pink-500 to-rose-600 text-white py-3.5 rounded-xl font-display font-bold hover:opacity-90">Next Word →</button>}
    </div>
  );
}

// ─── MATH ─────────────────────────────────────────────────────────────────────
type ML = "easy"|"medium"|"hard";
function MathGame({ profileId, onBack }: { profileId: string; onBack: () => void }) {
  const [level, setLevel] = useState<ML>("medium");
  const [q, setQ] = useState(()=>generateMathQuestion("medium"));
  const [chosen, setChosen] = useState<number|null>(null);
  const [score, setScore] = useState({c:0,t:0});
  const [streak, setStreak] = useState(0);

  function next(l: ML=level) { setQ(generateMathQuestion(l)); setChosen(null); }
  function pick(n: number) {
    if (chosen!==null) return;
    setChosen(n);
    const ok = n===q.answer;
    incrementPuzzleStat(profileId, ok);
    setScore(s=>({c:s.c+(ok?1:0),t:s.t+1}));
    setStreak(s=>ok?s+1:0);
    setTimeout(()=>next(),700);
  }
  function chLevel(l: ML) { setLevel(l); next(l); }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 font-semibold">‹ Back</button>
        <div className="flex items-center gap-2">
          {streak>=3&&<span className="text-xs text-amber-600 dark:text-amber-400 font-bold bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 rounded-full">🔥 {streak} streak!</span>}
          <span className="text-xs text-muted-foreground font-semibold">{score.c}/{score.t}</span>
        </div>
      </div>
      <div className="flex gap-2 justify-center">
        {(["easy","medium","hard"] as ML[]).map(l=>(
          <button key={l} onClick={()=>chLevel(l)} className={`text-xs px-3 py-1.5 rounded-full font-bold capitalize ${level===l?"bg-amber-500 text-white":"bg-muted text-muted-foreground hover:bg-muted/80"}`}>{l}</button>
        ))}
      </div>
      <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30 border border-amber-200 dark:border-amber-700 rounded-2xl p-8 text-center">
        <p className="text-4xl font-display font-extrabold text-amber-800 dark:text-amber-300 tracking-wide">{q.question}</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {q.options.map((opt,i)=>{
          let cls="py-5 rounded-2xl text-2xl font-display font-extrabold transition-all border-2 ";
          if (chosen===null) cls+="border-border bg-card hover:border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 text-foreground";
          else if (opt===q.answer) cls+="border-green-400 bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400";
          else if (opt===chosen) cls+="border-red-400 bg-red-50 dark:bg-red-950/30 text-red-600";
          else cls+="border-border bg-muted/20 text-muted-foreground";
          return <button key={i} className={cls} onClick={()=>pick(opt)}>{opt}</button>;
        })}
      </div>
      <button onClick={()=>next()} className="w-full text-sm text-muted-foreground hover:text-foreground py-2 font-semibold">Skip →</button>
    </div>
  );
}
