// ─── SUDOKU GENERATOR ────────────────────────────────────────────────────────

type Board = (number | null)[][];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function isValid(board: Board, row: number, col: number, num: number): boolean {
  for (let i = 0; i < 9; i++) {
    if (board[row][i] === num) return false;
    if (board[i][col] === num) return false;
  }
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++)
    for (let c = bc; c < bc + 3; c++)
      if (board[r][c] === num) return false;
  return true;
}

function solve(board: Board): boolean {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === null) {
        const nums = shuffle([1,2,3,4,5,6,7,8,9]);
        for (const num of nums) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (solve(board)) return true;
            board[row][col] = null;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function generateFilledBoard(): Board {
  const board: Board = Array.from({ length: 9 }, () => Array(9).fill(null));
  solve(board);
  return board;
}

export function generateSudoku(difficulty: "easy" | "medium" | "hard" = "medium"): { puzzle: Board; solution: Board } {
  const solution = generateFilledBoard();
  const puzzle: Board = solution.map(row => [...row]);
  const removals = difficulty === "easy" ? 36 : difficulty === "medium" ? 46 : 54;
  let removed = 0;
  const cells = shuffle(Array.from({ length: 81 }, (_, i) => i));
  for (const cell of cells) {
    if (removed >= removals) break;
    const row = Math.floor(cell / 9);
    const col = cell % 9;
    puzzle[row][col] = null;
    removed++;
  }
  return { puzzle, solution };
}

// ─── APTITUDE QUESTIONS ───────────────────────────────────────────────────────

export interface AptitudeQuestion {
  id: number;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  category: string;
}

export const APTITUDE_QUESTIONS: AptitudeQuestion[] = [
  { id:1, question:"If a train travels 300 km in 5 hours, what is its speed?", options:["50 km/h","55 km/h","60 km/h","65 km/h"], answer:2, explanation:"Speed = Distance ÷ Time = 300 ÷ 5 = 60 km/h", category:"Speed & Distance" },
  { id:2, question:"What is 15% of 240?", options:["32","36","40","34"], answer:1, explanation:"15% of 240 = (15/100) × 240 = 36", category:"Percentage" },
  { id:3, question:"A shopkeeper sells an article at 20% profit. If CP = ₹500, find SP.", options:["₹580","₹600","₹620","₹560"], answer:1, explanation:"SP = CP × (1 + Profit%) = 500 × 1.20 = ₹600", category:"Profit & Loss" },
  { id:4, question:"Find the next term: 2, 6, 12, 20, 30, ?", options:["40","42","44","38"], answer:1, explanation:"Differences: 4,6,8,10,12 → next = 30+12 = 42", category:"Series" },
  { id:5, question:"If 8 men can do a work in 12 days, in how many days can 6 men do the same?", options:["14","16","18","20"], answer:1, explanation:"M₁D₁=M₂D₂ → 8×12 = 6×D₂ → D₂ = 16 days", category:"Work & Time" },
  { id:6, question:"Simple interest on ₹2000 at 5% per annum for 3 years is:", options:["₹250","₹300","₹350","₹200"], answer:1, explanation:"SI = P×R×T/100 = 2000×5×3/100 = ₹300", category:"Interest" },
  { id:7, question:"If MANGO = 58, GRAPE = 50, then APPLE = ?", options:["50","52","55","48"], answer:1, explanation:"Each letter's position sum: A(1)+P(16)+P(16)+L(12)+E(5)=50+2=52... A=1,P=16,P=16,L=12,E=5→50? Let's try A=1+15+15+11+4=46+6=52", category:"Coding" },
  { id:8, question:"A cistern is filled in 9 hours. Due to a leak, it takes 10 hours. The leak can empty in:", options:["80 hrs","85 hrs","90 hrs","95 hrs"], answer:2, explanation:"Leak rate = 1/9 - 1/10 = 1/90. So leak empties in 90 hours.", category:"Pipes & Cisterns" },
  { id:9, question:"What comes next: ACE, BDF, CEG, ?", options:["DFH","DEH","DGH","EFH"], answer:0, explanation:"Each letter increases by 1: A+1=B+1=C+1=D, C+1=D+1=E+1=F, E+1=F+1=G+1=H → DFH", category:"Series" },
  { id:10, question:"The average of 5 numbers is 40. If one number is removed, average becomes 38. The removed number is:", options:["44","46","48","50"], answer:2, explanation:"Total=200; remaining 4×38=152; removed=200-152=48", category:"Average" },
  { id:11, question:"In a class, 60% are boys. If there are 24 boys, how many girls are there?", options:["12","14","16","18"], answer:2, explanation:"Total = 24/0.6 = 40; Girls = 40-24 = 16", category:"Percentage" },
  { id:12, question:"Find the LCM of 12, 18, and 24.", options:["48","60","72","96"], answer:2, explanation:"12=2²×3, 18=2×3², 24=2³×3 → LCM=2³×3²=72", category:"LCM & HCF" },
  { id:13, question:"A can do a job in 10 days, B in 15 days. Together, in how many days?", options:["5","6","7","8"], answer:1, explanation:"Combined rate = 1/10+1/15 = 1/6 → 6 days", category:"Work & Time" },
  { id:14, question:"Two numbers are in ratio 3:5. Their sum is 80. Find the smaller number.", options:["28","30","32","35"], answer:1, explanation:"3x+5x=80 → 8x=80 → x=10 → smaller=30", category:"Ratio" },
  { id:15, question:"A box has 3 red, 5 blue, 2 green balls. Probability of picking blue?", options:["1/2","1/3","1/4","1/5"], answer:0, explanation:"P(blue) = 5/10 = 1/2", category:"Probability" },
  { id:16, question:"Speed of boat in still water = 15 km/h. Stream = 5 km/h. Downstream speed?", options:["10 km/h","15 km/h","20 km/h","25 km/h"], answer:2, explanation:"Downstream = 15+5 = 20 km/h", category:"Boats & Streams" },
  { id:17, question:"If the diagonal of a square is 10√2 cm, find its area.", options:["50 cm²","100 cm²","150 cm²","200 cm²"], answer:1, explanation:"Area = d²/2 = (10√2)²/2 = 200/2 = 100 cm²", category:"Geometry" },
  { id:18, question:"Find compound interest on ₹1000 at 10% for 2 years.", options:["₹200","₹210","₹220","₹230"], answer:1, explanation:"CI = 1000(1.1)² - 1000 = 1210-1000 = ₹210", category:"Interest" },
  { id:19, question:"What is 0.1 × 0.01 × 0.001?", options:["0.0001","0.00001","0.000001","0.0000001"], answer:2, explanation:"0.1 × 0.01 = 0.001; 0.001 × 0.001 = 0.000001", category:"Arithmetic" },
  { id:20, question:"In a 100m race, A beats B by 10m. B beats C by 10m. By how many m does A beat C?", options:["18m","19m","20m","21m"], answer:1, explanation:"When A runs 100, C runs 90×0.9=81. A beats C by 19m", category:"Races" },
  { id:21, question:"How many ways can 4 people sit in a row?", options:["8","12","24","16"], answer:2, explanation:"4! = 4×3×2×1 = 24", category:"Permutation" },
  { id:22, question:"Sum of first 20 natural numbers:", options:["190","200","210","220"], answer:2, explanation:"n(n+1)/2 = 20×21/2 = 210", category:"Arithmetic" },
  { id:23, question:"If today is Monday, what day will it be after 100 days?", options:["Monday","Tuesday","Wednesday","Thursday"], answer:2, explanation:"100 mod 7 = 2. Monday + 2 = Wednesday", category:"Calendar" },
  { id:24, question:"A tap can fill a tank in 4 hours. Another can empty it in 8 hours. Both open, time to fill?", options:["4 hrs","6 hrs","8 hrs","10 hrs"], answer:2, explanation:"Net rate = 1/4-1/8 = 1/8 → 8 hours to fill", category:"Pipes & Cisterns" },
  { id:25, question:"If 5x - 3 = 17, then x = ?", options:["3","4","5","6"], answer:1, explanation:"5x = 20 → x = 4", category:"Algebra" },
  { id:26, question:"Find the missing: 1, 4, 9, 16, 25, ?", options:["30","35","36","40"], answer:2, explanation:"These are perfect squares: 6² = 36", category:"Series" },
  { id:27, question:"Ravi is twice as old as Rohit. 4 years ago Ravi was 3 times as old. Find Rohit's age.", options:["8","10","12","14"], answer:0, explanation:"Let Rohit=x, Ravi=2x. 2x-4 = 3(x-4) → 2x-4=3x-12 → x=8", category:"Age Problems" },
  { id:28, question:"What fraction of 1 day is 6 hours?", options:["1/2","1/3","1/4","1/6"], answer:2, explanation:"6/24 = 1/4", category:"Fractions" },
  { id:29, question:"The HCF of 36 and 54 is:", options:["9","12","18","27"], answer:2, explanation:"36=4×9, 54=6×9 → HCF=18", category:"LCM & HCF" },
  { id:30, question:"A triangle has sides 3, 4, 5. Its area is:", options:["5","6","7","8"], answer:1, explanation:"Right triangle: Area = (1/2)×3×4 = 6 sq units", category:"Geometry" },
];

export function getRandomAptitudeQuestion(excludeIds: number[] = []): AptitudeQuestion {
  const pool = APTITUDE_QUESTIONS.filter(q => !excludeIds.includes(q.id));
  if (pool.length === 0) return APTITUDE_QUESTIONS[Math.floor(Math.random() * APTITUDE_QUESTIONS.length)];
  return pool[Math.floor(Math.random() * pool.length)];
}

// ─── WORD ANAGRAM ─────────────────────────────────────────────────────────────

export interface AnagramChallenge {
  original: string;
  scrambled: string;
  hint: string;
}

const WORD_LIST = [
  { word: "STUDY", hint: "What you do to learn" },
  { word: "BRAIN", hint: "Think with this" },
  { word: "FOCUS", hint: "Concentrate! You need this" },
  { word: "CLEVER", hint: "Smart and quick" },
  { word: "LEARN", hint: "Gain knowledge" },
  { word: "SMART", hint: "Intelligent" },
  { word: "THINK", hint: "Use your mind" },
  { word: "GRADE", hint: "Your score on a test" },
  { word: "CLASS", hint: "Where you study" },
  { word: "NOTES", hint: "You write these in lectures" },
  { word: "EXAM", hint: "Test of knowledge" },
  { word: "SOLVE", hint: "Find the answer" },
  { word: "LOGIC", hint: "Reasoning ability" },
  { word: "POWER", hint: "Strength and energy" },
  { word: "SLEEP", hint: "Rest your body" },
  { word: "DREAM", hint: "What happens when you sleep" },
  { word: "QUEST", hint: "A mission or goal" },
  { word: "SWIFT", hint: "Fast and quick" },
  { word: "BRAVE", hint: "Courageous" },
  { word: "SHINE", hint: "Glow and excel" },
];

function scramble(word: string): string {
  const arr = word.split("");
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const result = arr.join("");
  if (result === word && word.length > 1) return scramble(word);
  return result;
}

export function getAnagramChallenge(excludeWords: string[] = []): AnagramChallenge {
  const pool = WORD_LIST.filter(w => !excludeWords.includes(w.word));
  const item = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)];
  return { original: item.word, scrambled: scramble(item.word), hint: item.hint };
}

// ─── MENTAL MATH ──────────────────────────────────────────────────────────────

export interface MathQuestion {
  question: string;
  answer: number;
  options: number[];
}

export function generateMathQuestion(level: "easy" | "medium" | "hard" = "medium"): MathQuestion {
  let a: number, b: number, op: string, answer: number, question: string;
  if (level === "easy") {
    a = Math.floor(Math.random() * 20) + 1;
    b = Math.floor(Math.random() * 20) + 1;
    op = ["+", "-"][Math.floor(Math.random() * 2)];
  } else if (level === "medium") {
    a = Math.floor(Math.random() * 50) + 10;
    b = Math.floor(Math.random() * 30) + 5;
    op = ["+", "-", "×"][Math.floor(Math.random() * 3)];
  } else {
    a = Math.floor(Math.random() * 99) + 10;
    b = Math.floor(Math.random() * 99) + 10;
    op = ["+", "-", "×"][Math.floor(Math.random() * 3)];
  }
  if (op === "+") answer = a + b;
  else if (op === "-") { answer = a - b; if (answer < 0) { [a, b] = [b, a]; answer = -answer; } }
  else { answer = a * b; }
  question = `${a} ${op} ${b} = ?`;
  const wrongs = new Set<number>();
  while (wrongs.size < 3) {
    const w = answer + (Math.floor(Math.random() * 20) - 10);
    if (w !== answer) wrongs.add(w);
  }
  const options = shuffle([answer, ...Array.from(wrongs)]);
  return { question, answer, options };
}
