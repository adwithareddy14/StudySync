import { useState, useEffect, useCallback } from "react";
import { generateSudoku, getRandomAptitudeQuestion, getAnagramChallenge, generateMathQuestion } from "@/lib/puzzles";
import type { UserId } from "@/lib/data";
import { getPuzzleStats, incrementPuzzleStat } from "@/lib/storage";

type PuzzleType = "menu" | "sudoku" | "aptitude" | "anagram" | "math";

interface Props { userId: UserId }

export default function PuzzlesPage({ userId }: Props) {
  const [active, setActive] = useState<PuzzleType>("menu");
  const stats = getPuzzleStats(userId);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <div className="bg-gradient-to-br from-violet-600 to-indigo-700 rounded-2xl p-5 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Brain Puzzles</h1>
        <p className="text-white/70 text-sm mt-1">Unlimited challenges to sharpen your mind</p>
        <div className="flex gap-4 mt-3">
          <span className="text-xs bg-white/20 px-2 py-1 rounded-full">{stats.solved} solved</span>
          <span className="text-xs bg-white/20 px-2 py-1 rounded-full">{stats.attempted} attempted</span>
        </div>
      </div>

      {active === "menu" && <PuzzleMenu onSelect={setActive} />}
      {active === "sudoku" && <SudokuGame userId={userId} onBack={() => setActive("menu")} />}
      {active === "aptitude" && <AptitudeGame userId={userId} onBack={() => setActive("menu")} />}
      {active === "anagram" && <AnagramGame userId={userId} onBack={() => setActive("menu")} />}
      {active === "math" && <MathGame userId={userId} onBack={() => setActive("menu")} />}
    </div>
  );
}

function PuzzleMenu({ onSelect }: { onSelect: (t: PuzzleType) => void }) {
  const puzzles = [
    { id: "sudoku" as const, icon: "🔢", title: "Sudoku", desc: "Classic 9×9 number grid — unlimited boards generated fresh every time", color: "from-blue-500 to-indigo-600" },
    { id: "aptitude" as const, icon: "🧮", title: "Aptitude Challenge", desc: "Logical reasoning, maths & problem-solving — 30+ questions, loops infinitely", color: "from-emerald-500 to-teal-600" },
    { id: "anagram" as const, icon: "🔤", title: "Word Scramble", desc: "Unscramble the letters to find the hidden word — endless rounds", color: "from-pink-500 to-rose-600" },
    { id: "math" as const, icon: "⚡", title: "Speed Maths", desc: "Mental arithmetic at your pace — easy to hard, unlimited questions", color: "from-amber-500 to-orange-600" },
  ];

  return (
    <div className="grid grid-cols-1 gap-4">
      {puzzles.map(p => (
        <button key={p.id} onClick={() => onSelect(p.id)} className="text-left rounded-2xl overflow-hidden shadow-sm border hover:shadow-md transition-all group">
          <div className={`bg-gradient-to-r ${p.color} px-5 py-4 flex items-center gap-4`}>
            <span className="text-4xl">{p.icon}</span>
            <div>
              <p className="text-white font-bold text-lg leading-tight">{p.title}</p>
              <p className="text-white/75 text-xs mt-0.5">{p.desc}</p>
            </div>
            <span className="ml-auto text-white/60 text-xl group-hover:translate-x-1 transition-transform">›</span>
          </div>
        </button>
      ))}
    </div>
  );
}

// ─── SUDOKU ───────────────────────────────────────────────────────────────────

type SudokuDiff = "easy" | "medium" | "hard";

function SudokuGame({ userId, onBack }: { userId: UserId; onBack: () => void }) {
  const [diff, setDiff] = useState<SudokuDiff>("medium");
  const [puzzle, setPuzzle] = useState<(number | null)[][]>([]);
  const [solution, setSolution] = useState<(number | null)[][]>([]);
  const [userBoard, setUserBoard] = useState<(number | null)[][]>([]);
  const [fixed, setFixed] = useState<boolean[][]>([]);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [won, setWon] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [started, setStarted] = useState(false);

  const newGame = useCallback((d: SudokuDiff) => {
    const g = generateSudoku(d);
    setPuzzle(g.puzzle);
    setSolution(g.solution);
    setUserBoard(g.puzzle.map(r => [...r]));
    setFixed(g.puzzle.map(r => r.map(c => c !== null)));
    setSelected(null);
    setWon(false);
    setMistakes(0);
    setStarted(true);
  }, []);

  const placeNumber = (n: number) => {
    if (!selected || won) return;
    const [r, c] = selected;
    if (fixed[r]?.[c]) return;
    const next = userBoard.map(row => [...row]);
    next[r][c] = n;
    setUserBoard(next);
    if (solution[r][c] !== n) {
      setMistakes(m => m + 1);
    } else {
      const complete = next.every((row, ri) => row.every((cell, ci) => cell === solution[ri][ci]));
      if (complete) { setWon(true); incrementPuzzleStat(userId, true); }
    }
  };

  const erase = () => {
    if (!selected || won) return;
    const [r, c] = selected;
    if (fixed[r]?.[c]) return;
    const next = userBoard.map(row => [...row]);
    next[r][c] = null;
    setUserBoard(next);
  };

  const cellClass = (r: number, c: number) => {
    const isFixed = fixed[r]?.[c];
    const isSel = selected?.[0] === r && selected?.[1] === c;
    const val = userBoard[r]?.[c];
    const correct = val === null || val === solution[r]?.[c];
    const samNum = selected && userBoard[selected[0]]?.[selected[1]] !== null && val === userBoard[selected[0]]?.[selected[1]];
    let base = "h-10 w-10 text-sm flex items-center justify-center cursor-pointer rounded font-semibold transition-all select-none ";
    if (isSel) base += "bg-violet-600 text-white ";
    else if (samNum && !isSel) base += "bg-violet-100 text-violet-700 ";
    else if (isFixed) base += "bg-gray-50 text-gray-800 ";
    else if (!correct) base += "bg-red-50 text-red-600 ";
    else base += "bg-white text-indigo-700 hover:bg-violet-50 ";
    const borderR = c % 3 === 2 && c < 8 ? "border-r-2 border-r-gray-400 " : "border-r border-r-gray-200 ";
    const borderB = r % 3 === 2 && r < 8 ? "border-b-2 border-b-gray-400 " : "border-b border-b-gray-200 ";
    return base + borderR + borderB;
  };

  if (!started) return (
    <div className="space-y-4">
      <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">‹ Back</button>
      <h2 className="text-xl font-bold">Sudoku</h2>
      <p className="text-muted-foreground text-sm">Choose difficulty to start a fresh unlimited game:</p>
      <div className="grid grid-cols-3 gap-3">
        {(["easy","medium","hard"] as SudokuDiff[]).map(d => (
          <button key={d} onClick={() => { setDiff(d); newGame(d); }}
            className="py-4 rounded-xl border-2 font-semibold capitalize transition-all hover:border-violet-400 hover:bg-violet-50 text-foreground">
            {d === "easy" ? "😊 Easy" : d === "medium" ? "🤔 Medium" : "😤 Hard"}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">‹ Back</button>
        <div className="flex gap-2 items-center">
          <span className="text-xs text-muted-foreground capitalize">{diff}</span>
          <span className="text-xs text-red-500 font-medium">{mistakes > 0 ? `${mistakes} mistake${mistakes>1?"s":""}` : ""}</span>
        </div>
        <button onClick={() => newGame(diff)} className="text-xs bg-violet-100 text-violet-700 px-3 py-1 rounded-full font-semibold hover:bg-violet-200 transition-colors">New Game</button>
      </div>

      {won && (
        <div className="bg-green-50 border border-green-300 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-green-700">Solved! 🎉</p>
          <p className="text-green-600 text-sm mt-1">Brilliant! Start another one below.</p>
          <button onClick={() => newGame(diff)} className="mt-3 bg-green-600 text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-green-700">Play Again</button>
        </div>
      )}

      <div className="overflow-x-auto flex justify-center">
        <div className="border-2 border-gray-500 rounded-lg overflow-hidden inline-block">
          {userBoard.map((row, r) => (
            <div key={r} className="flex">
              {row.map((cell, c) => (
                <div key={c} className={cellClass(r, c)} onClick={() => setSelected([r, c])}>
                  {cell ?? ""}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Numpad */}
      <div className="flex justify-center gap-2 flex-wrap">
        {[1,2,3,4,5,6,7,8,9].map(n => (
          <button key={n} onClick={() => placeNumber(n)}
            className="w-10 h-10 rounded-lg bg-indigo-50 hover:bg-indigo-200 text-indigo-700 font-bold text-sm transition-colors border border-indigo-200">
            {n}
          </button>
        ))}
        <button onClick={erase} className="w-10 h-10 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 font-bold text-sm transition-colors border border-red-200">✕</button>
      </div>

      <div className="flex justify-center gap-3">
        {(["easy","medium","hard"] as SudokuDiff[]).map(d => (
          <button key={d} onClick={() => { setDiff(d); newGame(d); }}
            className={`text-xs px-3 py-1 rounded-full font-medium capitalize transition-colors ${diff===d ? "bg-violet-600 text-white" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
            {d}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── APTITUDE ─────────────────────────────────────────────────────────────────

function AptitudeGame({ userId, onBack }: { userId: UserId; onBack: () => void }) {
  const [usedIds, setUsedIds] = useState<number[]>([]);
  const [q, setQ] = useState(() => getRandomAptitudeQuestion());
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [showExp, setShowExp] = useState(false);

  const next = () => {
    const newQ = getRandomAptitudeQuestion(usedIds.length >= 25 ? [] : usedIds);
    setQ(newQ);
    setUsedIds(prev => [...prev, newQ.id]);
    setChosen(null);
    setShowExp(false);
  };

  const pick = (i: number) => {
    if (chosen !== null) return;
    setChosen(i);
    setShowExp(true);
    const correct = i === q.answer;
    incrementPuzzleStat(userId, correct);
    setScore(s => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">‹ Back</button>
        <span className="text-xs text-muted-foreground">{score.correct}/{score.total} correct</span>
      </div>

      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-5">
        <div className="flex justify-between items-start mb-3">
          <span className="text-xs font-semibold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">{q.category}</span>
          <span className="text-xs text-muted-foreground">Q{score.total + 1}</span>
        </div>
        <p className="text-foreground font-semibold text-base leading-relaxed">{q.question}</p>
      </div>

      <div className="space-y-2">
        {q.options.map((opt, i) => {
          let cls = "w-full text-left p-4 rounded-xl border-2 font-medium text-sm transition-all ";
          if (chosen === null) cls += "border-border bg-card hover:border-emerald-400 hover:bg-emerald-50";
          else if (i === q.answer) cls += "border-green-400 bg-green-50 text-green-800";
          else if (i === chosen) cls += "border-red-400 bg-red-50 text-red-700";
          else cls += "border-border bg-muted/30 text-muted-foreground";
          return (
            <button key={i} className={cls} onClick={() => pick(i)}>
              <span className="font-bold mr-2 text-muted-foreground">{String.fromCharCode(65 + i)}.</span> {opt}
              {chosen !== null && i === q.answer && <span className="float-right text-green-600">✓</span>}
              {chosen !== null && i === chosen && i !== q.answer && <span className="float-right text-red-500">✗</span>}
            </button>
          );
        })}
      </div>

      {showExp && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <p className="text-blue-800 text-sm font-semibold mb-1">Explanation</p>
          <p className="text-blue-700 text-sm">{q.explanation}</p>
        </div>
      )}

      {chosen !== null && (
        <button onClick={next} className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-3 rounded-xl font-bold text-sm hover:opacity-90 transition-opacity">
          Next Question →
        </button>
      )}
    </div>
  );
}

// ─── ANAGRAM ──────────────────────────────────────────────────────────────────

function AnagramGame({ userId, onBack }: { userId: UserId; onBack: () => void }) {
  const [usedWords, setUsedWords] = useState<string[]>([]);
  const [challenge, setChallenge] = useState(() => getAnagramChallenge());
  const [input, setInput] = useState("");
  const [result, setResult] = useState<"correct" | "wrong" | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [showHint, setShowHint] = useState(false);

  const submit = () => {
    if (!input.trim()) return;
    const correct = input.trim().toUpperCase() === challenge.original;
    setResult(correct ? "correct" : "wrong");
    incrementPuzzleStat(userId, correct);
    setScore(s => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));
  };

  const next = () => {
    const newC = getAnagramChallenge(usedWords.length >= 18 ? [] : usedWords);
    setChallenge(newC);
    setUsedWords(prev => [...prev, newC.original]);
    setInput("");
    setResult(null);
    setShowHint(false);
  };

  const letters = challenge.scrambled.split("");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">‹ Back</button>
        <span className="text-xs text-muted-foreground">{score.correct}/{score.total} correct</span>
      </div>

      <div className="bg-gradient-to-br from-pink-50 to-rose-50 border border-pink-200 rounded-2xl p-6 text-center">
        <p className="text-sm text-pink-600 font-semibold mb-3">Unscramble this word</p>
        <div className="flex justify-center gap-2 flex-wrap mb-4">
          {letters.map((l, i) => (
            <div key={i} className="w-10 h-12 bg-white border-2 border-pink-300 rounded-lg flex items-center justify-center text-xl font-bold text-pink-700 shadow-sm">
              {l}
            </div>
          ))}
        </div>
        {showHint && <p className="text-pink-500 text-sm italic">{challenge.hint}</p>}
        {!showHint && result === null && (
          <button onClick={() => setShowHint(true)} className="text-xs text-pink-400 underline">Show hint</button>
        )}
      </div>

      {result === null ? (
        <div className="flex gap-2">
          <input
            className="flex-1 border-2 border-border rounded-xl px-4 py-3 text-base font-semibold uppercase tracking-widest focus:outline-none focus:border-pink-400 bg-card"
            placeholder="Type your answer..."
            value={input}
            onChange={e => setInput(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === "Enter" && submit()}
            maxLength={challenge.original.length + 2}
          />
          <button onClick={submit} className="bg-pink-500 text-white px-5 py-3 rounded-xl font-bold hover:bg-pink-600 transition-colors">Go!</button>
        </div>
      ) : (
        <div className={`rounded-xl p-4 text-center ${result === "correct" ? "bg-green-50 border border-green-300" : "bg-red-50 border border-red-300"}`}>
          <p className={`font-bold text-lg ${result === "correct" ? "text-green-700" : "text-red-700"}`}>
            {result === "correct" ? "Correct! 🎉" : `The word was: ${challenge.original}`}
          </p>
        </div>
      )}

      {result !== null && (
        <button onClick={next} className="w-full bg-gradient-to-r from-pink-500 to-rose-600 text-white py-3 rounded-xl font-bold text-sm hover:opacity-90 transition-opacity">
          Next Word →
        </button>
      )}
    </div>
  );
}

// ─── MATH ─────────────────────────────────────────────────────────────────────

type MathLevel = "easy" | "medium" | "hard";

function MathGame({ userId, onBack }: { userId: UserId; onBack: () => void }) {
  const [level, setLevel] = useState<MathLevel>("medium");
  const [q, setQ] = useState(() => generateMathQuestion("medium"));
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [streak, setStreak] = useState(0);

  const next = (l: MathLevel = level) => {
    setQ(generateMathQuestion(l));
    setChosen(null);
  };

  const pick = (n: number) => {
    if (chosen !== null) return;
    setChosen(n);
    const correct = n === q.answer;
    incrementPuzzleStat(userId, correct);
    setScore(s => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));
    setStreak(s => correct ? s + 1 : 0);
    setTimeout(() => next(), 900);
  };

  const changeLevel = (l: MathLevel) => { setLevel(l); next(l); };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">‹ Back</button>
        <div className="flex items-center gap-2">
          {streak >= 3 && <span className="text-xs text-amber-600 font-bold bg-amber-100 px-2 py-0.5 rounded-full">🔥 {streak} streak!</span>}
          <span className="text-xs text-muted-foreground">{score.correct}/{score.total}</span>
        </div>
      </div>

      <div className="flex gap-2 justify-center">
        {(["easy","medium","hard"] as MathLevel[]).map(l => (
          <button key={l} onClick={() => changeLevel(l)}
            className={`text-xs px-3 py-1.5 rounded-full font-semibold capitalize transition-colors ${level===l ? "bg-amber-500 text-white" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
            {l}
          </button>
        ))}
      </div>

      <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-8 text-center">
        <p className="text-4xl font-bold text-amber-800 font-mono tracking-wide">{q.question}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {q.options.map((opt, i) => {
          let cls = "py-5 rounded-xl text-xl font-bold transition-all border-2 ";
          if (chosen === null) cls += "border-border bg-card hover:border-amber-400 hover:bg-amber-50 text-foreground";
          else if (opt === q.answer) cls += "border-green-400 bg-green-50 text-green-700";
          else if (opt === chosen) cls += "border-red-400 bg-red-50 text-red-600";
          else cls += "border-border bg-muted/20 text-muted-foreground";
          return <button key={i} className={cls} onClick={() => pick(opt)}>{opt}</button>;
        })}
      </div>

      <button onClick={() => next()} className="w-full text-sm text-muted-foreground hover:text-foreground underline">Skip →</button>
    </div>
  );
}
