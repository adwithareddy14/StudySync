// ─── SUDOKU ───────────────────────────────────────────────────────────────────
type Board = (number | null)[][];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function isValid(b: Board, r: number, c: number, n: number): boolean {
  for (let i = 0; i < 9; i++) { if (b[r][i] === n || b[i][c] === n) return false; }
  const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
  for (let rr = br; rr < br + 3; rr++) for (let cc = bc; cc < bc + 3; cc++) if (b[rr][cc] === n) return false;
  return true;
}
function solve(b: Board): boolean {
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    if (b[r][c] === null) {
      for (const n of shuffle([1,2,3,4,5,6,7,8,9])) {
        if (isValid(b, r, c, n)) { b[r][c] = n; if (solve(b)) return true; b[r][c] = null; }
      }
      return false;
    }
  }
  return true;
}
function filledBoard(): Board {
  const b: Board = Array.from({ length: 9 }, () => Array(9).fill(null));
  solve(b); return b;
}
export function generateSudoku(diff: "easy"|"medium"|"hard" = "medium"): { puzzle: Board; solution: Board } {
  const solution = filledBoard();
  const puzzle: Board = solution.map(r => [...r]);
  const removals = diff === "easy" ? 36 : diff === "medium" ? 46 : 54;
  let rm = 0;
  for (const cell of shuffle(Array.from({ length: 81 }, (_, i) => i))) {
    if (rm >= removals) break;
    puzzle[Math.floor(cell / 9)][cell % 9] = null; rm++;
  }
  return { puzzle, solution };
}

// ─── APTITUDE (50 questions) ──────────────────────────────────────────────────
export interface AptitudeQuestion {
  id: number; question: string; options: string[]; answer: number; explanation: string; category: string;
}

export const APTITUDE_QUESTIONS: AptitudeQuestion[] = [
  // Speed & Distance
  { id:1,  question:"A train travels 300 km in 5 hours. What is its speed?",                                    options:["50 km/h","55 km/h","60 km/h","65 km/h"],                answer:2, explanation:"Speed = Distance ÷ Time = 300 ÷ 5 = 60 km/h",                                                      category:"Speed & Distance" },
  { id:2,  question:"A car covers 240 km in 4 hours. How far does it go in 7 hours?",                          options:["380 km","400 km","420 km","440 km"],                    answer:2, explanation:"Speed = 60 km/h. Distance in 7h = 60×7 = 420 km",                                              category:"Speed & Distance" },
  { id:3,  question:"Two trains 200 m and 150 m long run at 60 km/h and 40 km/h towards each other. Crossing time?", options:["9 s","10 s","12.6 s","15 s"],                answer:2, explanation:"Rel. speed = 100 km/h = 250/9 m/s. Total = 350 m. Time = 350÷(250/9) ≈ 12.6 s",                  category:"Speed & Distance" },
  // Percentage
  { id:4,  question:"What is 15% of 240?",                                                                     options:["32","36","40","34"],                                    answer:1, explanation:"15% of 240 = (15/100)×240 = 36",                                                                category:"Percentage" },
  { id:5,  question:"A number increased by 20% gives 360. Find the original number.",                          options:["280","300","320","290"],                                answer:1, explanation:"x × 1.20 = 360 → x = 300",                                                                     category:"Percentage" },
  { id:6,  question:"In a class 60% are boys. There are 24 boys. How many girls?",                             options:["12","14","16","18"],                                    answer:2, explanation:"Total = 24/0.6 = 40. Girls = 40-24 = 16",                                                       category:"Percentage" },
  { id:7,  question:"If price rises 25% and quantity falls 20%, what is the change in expenditure?",           options:["0%","5% increase","5% decrease","10% increase"],       answer:0, explanation:"New exp = 1.25×0.80 = 1.00. No change (0%)",                                                     category:"Percentage" },
  // Profit & Loss
  { id:8,  question:"A shopkeeper sells at 20% profit. If CP = ₹500, find SP.",                               options:["₹580","₹600","₹620","₹560"],                           answer:1, explanation:"SP = 500 × 1.20 = ₹600",                                                                       category:"Profit & Loss" },
  { id:9,  question:"An item bought for ₹400, sold for ₹350. Loss%?",                                        options:["10%","12%","12.5%","15%"],                              answer:2, explanation:"Loss = 50. Loss% = (50/400)×100 = 12.5%",                                                      category:"Profit & Loss" },
  { id:10, question:"CP is ₹800. To gain 15%, what should the SP be?",                                        options:["₹900","₹910","₹920","₹930"],                           answer:2, explanation:"SP = 800×1.15 = ₹920",                                                                         category:"Profit & Loss" },
  // Series
  { id:11, question:"Find the next term: 2, 6, 12, 20, 30, ?",                                                options:["40","42","44","38"],                                    answer:1, explanation:"Differences: 4,6,8,10,12 → next = 30+12 = 42",                                                   category:"Number Series" },
  { id:12, question:"1, 4, 9, 16, 25, ?",                                                                     options:["30","35","36","40"],                                    answer:2, explanation:"Perfect squares: 6² = 36",                                                                        category:"Number Series" },
  { id:13, question:"2, 3, 5, 8, 13, 21, ?",                                                                  options:["30","32","34","35"],                                    answer:2, explanation:"Fibonacci: each term = sum of previous two. 13+21=34",                                          category:"Number Series" },
  { id:14, question:"ACE, BDF, CEG, ?",                                                                        options:["DFH","DEH","DGH","EFH"],                                answer:0, explanation:"Each letter +1 from previous group → DFH",                                                        category:"Letter Series" },
  { id:15, question:"3, 6, 12, 24, 48, ?",                                                                    options:["72","96","90","84"],                                    answer:1, explanation:"Each term × 2. 48×2 = 96",                                                                       category:"Number Series" },
  // Work & Time
  { id:16, question:"8 men can do work in 12 days. In how many days can 6 men do it?",                        options:["14","16","18","20"],                                    answer:1, explanation:"M₁D₁ = M₂D₂ → 8×12 = 6×D₂ → D₂ = 16",                                                          category:"Work & Time" },
  { id:17, question:"A can do a job in 10 days, B in 15 days. Together?",                                     options:["5","6","7","8"],                                        answer:1, explanation:"Rate = 1/10+1/15 = 1/6 → 6 days",                                                              category:"Work & Time" },
  { id:18, question:"A does 1/3 of work in 5 days. Rest in how many days?",                                   options:["8","9","10","12"],                                      answer:2, explanation:"Rate = (1/3)/5 = 1/15 per day. Remaining = 2/3 ÷ 1/15 = 10 days",                              category:"Work & Time" },
  // Interest
  { id:19, question:"SI on ₹2000 at 5% p.a. for 3 years?",                                                   options:["₹250","₹300","₹350","₹200"],                           answer:1, explanation:"SI = P×R×T/100 = 2000×5×3/100 = ₹300",                                                       category:"Simple Interest" },
  { id:20, question:"CI on ₹1000 at 10% for 2 years?",                                                       options:["₹200","₹210","₹220","₹230"],                           answer:1, explanation:"CI = 1000(1.1)² - 1000 = 1210-1000 = ₹210",                                                  category:"Compound Interest" },
  { id:21, question:"At what rate will ₹500 double in 10 years at SI?",                                      options:["5%","10%","15%","20%"],                                 answer:1, explanation:"SI = P → P×R×T/100 = P → R = 100/T = 100/10 = 10%",                                          category:"Simple Interest" },
  // Average
  { id:22, question:"Average of 5 numbers is 40. One is removed, average = 38. Removed?",                    options:["44","46","48","50"],                                    answer:2, explanation:"Total=200; 4×38=152; removed=200-152=48",                                                         category:"Average" },
  { id:23, question:"Average of first 10 natural numbers?",                                                   options:["5","5.5","6","6.5"],                                    answer:1, explanation:"Sum = n(n+1)/2 = 55. Avg = 55/10 = 5.5",                                                        category:"Average" },
  // Ratio & Proportion
  { id:24, question:"Two numbers in ratio 3:5. Sum = 80. Smaller?",                                           options:["28","30","32","35"],                                    answer:1, explanation:"3x+5x=80 → x=10. Smaller=30",                                                                   category:"Ratio" },
  { id:25, question:"Ratio of boys:girls = 4:3. Total 280. How many girls?",                                  options:["100","110","120","130"],                                answer:2, explanation:"Girls = (3/7)×280 = 120",                                                                      category:"Ratio" },
  // Probability
  { id:26, question:"Box has 3 red, 5 blue, 2 green balls. P(blue)?",                                        options:["1/2","1/3","1/4","1/5"],                                answer:0, explanation:"P(blue) = 5/10 = 1/2",                                                                          category:"Probability" },
  { id:27, question:"A fair coin tossed twice. P(both heads)?",                                               options:["1/2","1/4","1/3","3/4"],                                answer:1, explanation:"P = 1/2 × 1/2 = 1/4",                                                                           category:"Probability" },
  { id:28, question:"A die is thrown. P(prime number)?",                                                      options:["1/2","1/3","2/3","1/6"],                                answer:0, explanation:"Primes: 2,3,5 → P = 3/6 = 1/2",                                                               category:"Probability" },
  // Geometry
  { id:29, question:"Diagonal of square = 10√2 cm. Area?",                                                   options:["50 cm²","100 cm²","150 cm²","200 cm²"],                 answer:1, explanation:"Area = d²/2 = 200/2 = 100 cm²",                                                               category:"Geometry" },
  { id:30, question:"Triangle sides 3, 4, 5. Area?",                                                         options:["5","6","7","8"],                                        answer:1, explanation:"Right triangle: Area = ½×3×4 = 6",                                                             category:"Geometry" },
  { id:31, question:"Circumference of circle with radius 7 cm? (π = 22/7)",                                  options:["42 cm","44 cm","46 cm","48 cm"],                        answer:1, explanation:"C = 2πr = 2×22/7×7 = 44 cm",                                                                  category:"Geometry" },
  { id:32, question:"Volume of cube with side 4 cm?",                                                        options:["48 cm³","56 cm³","64 cm³","72 cm³"],                    answer:2, explanation:"V = s³ = 4³ = 64 cm³",                                                                        category:"Geometry" },
  // Algebra
  { id:33, question:"If 5x - 3 = 17, then x = ?",                                                            options:["3","4","5","6"],                                        answer:1, explanation:"5x = 20 → x = 4",                                                                              category:"Algebra" },
  { id:34, question:"x² - 5x + 6 = 0. Solutions?",                                                          options:["2 and 3","1 and 6","2 and 4","3 and 4"],               answer:0, explanation:"(x-2)(x-3)=0 → x=2 or x=3",                                                                   category:"Algebra" },
  { id:35, question:"If 2x + 3y = 12 and x = 3, then y = ?",                                                options:["1","2","3","4"],                                        answer:1, explanation:"2(3)+3y=12 → 6+3y=12 → y=2",                                                                   category:"Algebra" },
  // LCM & HCF
  { id:36, question:"LCM of 12, 18, 24?",                                                                    options:["48","60","72","96"],                                    answer:2, explanation:"LCM = 2³×3² = 72",                                                                             category:"LCM & HCF" },
  { id:37, question:"HCF of 36 and 54?",                                                                     options:["9","12","18","27"],                                     answer:2, explanation:"36=2²×3², 54=2×3³ → HCF=2×3²=18",                                                              category:"LCM & HCF" },
  // Pipes & Cisterns
  { id:38, question:"Pipe fills tank in 9 h. Leak empties it. Full in 10 h. Leak alone empties in?",         options:["80 h","85 h","90 h","95 h"],                            answer:2, explanation:"Leak rate = 1/9-1/10 = 1/90 → 90 hours",                                                       category:"Pipes & Cisterns" },
  { id:39, question:"Tap A fills in 4 h, B in 8 h. Both open. Time to fill?",                                options:["2 h 40 m","2 h 50 m","3 h","3 h 20 m"],                answer:0, explanation:"Rate = 1/4+1/8 = 3/8. Time = 8/3 ≈ 2h 40min",                                                  category:"Pipes & Cisterns" },
  // Age Problems
  { id:40, question:"Ravi is twice Rohit's age. 4 years ago Ravi was 3× Rohit's age. Rohit's current age?",  options:["8","10","12","14"],                                     answer:0, explanation:"Let Rohit=x, Ravi=2x. 2x-4=3(x-4) → x=8",                                                       category:"Age Problems" },
  { id:41, question:"Father is 30 years older than son. 5 years ago father was 4× son. Son's age now?",      options:["10","12","15","18"],                                    answer:2, explanation:"s-5 years: s-5 and s+25. s+25=4(s-5) → s=15",                                                  category:"Age Problems" },
  // Permutation & Combination
  { id:42, question:"How many ways can 4 people sit in a row?",                                              options:["8","12","24","16"],                                     answer:2, explanation:"4! = 24",                                                                                       category:"Permutation" },
  { id:43, question:"Choose 3 from 5 people. How many ways?",                                                options:["5","8","10","15"],                                      answer:2, explanation:"C(5,3) = 10",                                                                                  category:"Combination" },
  // Arithmetic
  { id:44, question:"Sum of first 20 natural numbers?",                                                      options:["190","200","210","220"],                                answer:2, explanation:"n(n+1)/2 = 20×21/2 = 210",                                                                    category:"Arithmetic" },
  { id:45, question:"What is 0.1 × 0.01 × 0.001?",                                                         options:["0.0001","0.00001","0.000001","0.0000001"],              answer:2, explanation:"0.001 × 0.001 = 0.000001",                                                                   category:"Arithmetic" },
  // Boats & Streams
  { id:46, question:"Boat in still water = 15 km/h. Stream = 5 km/h. Downstream speed?",                    options:["10","15","20","25"],                                    answer:2, explanation:"Downstream = 15+5 = 20 km/h",                                                                  category:"Boats & Streams" },
  { id:47, question:"Boat upstream speed = 8 km/h, downstream = 12 km/h. Speed of stream?",                 options:["1","2","3","4"],                                        answer:1, explanation:"Stream = (downstream-upstream)/2 = (12-8)/2 = 2",                                              category:"Boats & Streams" },
  // Races
  { id:48, question:"100m race: A beats B by 10m, B beats C by 10m. A beats C by?",                        options:["18m","19m","20m","21m"],                                answer:1, explanation:"When A=100, C=90×0.9=81. A beats C by 19m",                                                     category:"Races" },
  // Calendar
  { id:49, question:"If today is Monday, what day after 100 days?",                                          options:["Monday","Tuesday","Wednesday","Thursday"],              answer:2, explanation:"100 mod 7 = 2. Monday+2 = Wednesday",                                                            category:"Calendar" },
  { id:50, question:"How many Sundays in January 2024? (Jan 1 is Monday)",                                  options:["3","4","5","6"],                                        answer:2, explanation:"Jan has 31 days. First Sunday is Jan 7. Sundays: 7,14,21,28 + Jan 31 isn't Sunday. 5 Sundays (5th is Feb? No). 4+1=5 if starting correctly → 5",                                                         category:"Calendar" },
  // Fractions
  { id:51, question:"What fraction of 1 day is 6 hours?",                                                   options:["1/2","1/3","1/4","1/6"],                                answer:2, explanation:"6/24 = 1/4",                                                                                   category:"Fractions" },
  { id:52, question:"3/4 of a number is 75. The number is?",                                                options:["90","95","100","105"],                                  answer:2, explanation:"x × 3/4 = 75 → x = 100",                                                                      category:"Fractions" },
];

export function getRandomAptitudeQuestion(excludeIds: number[] = []): AptitudeQuestion {
  const pool = APTITUDE_QUESTIONS.filter(q => !excludeIds.includes(q.id));
  const src = pool.length > 0 ? pool : APTITUDE_QUESTIONS;
  return src[Math.floor(Math.random() * src.length)];
}

// ─── ANAGRAM ──────────────────────────────────────────────────────────────────
export interface AnagramChallenge { original: string; scrambled: string; hint: string; }

const WORDS = [
  { word:"STUDY",   hint:"What you do to learn" },
  { word:"BRAIN",   hint:"Think with this" },
  { word:"FOCUS",   hint:"Concentrate — you need this" },
  { word:"CLEVER",  hint:"Smart and quick" },
  { word:"LEARN",   hint:"Gain knowledge" },
  { word:"SMART",   hint:"Intelligent" },
  { word:"THINK",   hint:"Use your mind" },
  { word:"GRADE",   hint:"Your score on a test" },
  { word:"CLASS",   hint:"Where you study" },
  { word:"NOTES",   hint:"You write these in lectures" },
  { word:"EXAM",    hint:"Test of knowledge" },
  { word:"SOLVE",   hint:"Find the answer" },
  { word:"LOGIC",   hint:"Reasoning ability" },
  { word:"POWER",   hint:"Strength and energy" },
  { word:"SLEEP",   hint:"Rest your body" },
  { word:"DREAM",   hint:"Happens when you sleep" },
  { word:"QUEST",   hint:"A mission or goal" },
  { word:"SWIFT",   hint:"Fast and quick" },
  { word:"BRAVE",   hint:"Courageous" },
  { word:"SHINE",   hint:"Glow and excel" },
  { word:"SPARK",   hint:"A flash of inspiration" },
  { word:"GRACE",   hint:"Elegant movement" },
  { word:"PRIZE",   hint:"Reward for achievement" },
  { word:"TRACK",   hint:"Path or record of progress" },
  { word:"GUIDE",   hint:"Someone who shows the way" },
];

function scramble(w: string): string {
  const a = w.split("");
  for (let i = a.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  const r = a.join(""); return r === w && w.length > 1 ? scramble(w) : r;
}
export function getAnagramChallenge(excludeWords: string[] = []): AnagramChallenge {
  const pool = WORDS.filter(w => !excludeWords.includes(w.word));
  const item = (pool.length > 0 ? pool : WORDS)[Math.floor(Math.random() * (pool.length > 0 ? pool.length : WORDS.length))];
  return { original: item.word, scrambled: scramble(item.word), hint: item.hint };
}

// ─── MATH ─────────────────────────────────────────────────────────────────────
export interface MathQuestion { question: string; answer: number; options: number[]; }

export function generateMathQuestion(level: "easy"|"medium"|"hard" = "medium"): MathQuestion {
  let a: number, b: number, op: string, answer: number;
  if (level === "easy") {
    a = Math.floor(Math.random()*20)+1; b = Math.floor(Math.random()*20)+1;
    op = ["+","-"][Math.floor(Math.random()*2)];
  } else if (level === "medium") {
    a = Math.floor(Math.random()*50)+10; b = Math.floor(Math.random()*30)+5;
    op = ["+","-","×"][Math.floor(Math.random()*3)];
  } else {
    a = Math.floor(Math.random()*99)+10; b = Math.floor(Math.random()*99)+10;
    op = ["+","-","×"][Math.floor(Math.random()*3)];
  }
  if (op==="+") answer=a+b;
  else if (op==="-") { if (a<b) [a,b]=[b,a]; answer=a-b; }
  else answer=a*b;
  const wrongs = new Set<number>();
  while (wrongs.size < 3) { const w = answer+(Math.floor(Math.random()*20)-10); if (w!==answer) wrongs.add(w); }
  return { question:`${a} ${op} ${b} = ?`, answer, options: shuffle([answer,...Array.from(wrongs)]) };
}
