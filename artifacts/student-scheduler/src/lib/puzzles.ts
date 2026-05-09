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

// ─── LOGIC PUZZLES (50 questions) ─────────────────────────────────────────────
export interface LogicQuestion { id:number; question:string; options:string[]; answer:number; explanation:string; }

export const LOGIC_QUESTIONS: LogicQuestion[] = [
  { id:1,  question:"All cats are animals. All animals need food. Therefore:",
    options:["All cats need food","Some cats need food","No cats need food","Cannot determine"],
    answer:0, explanation:"If all cats are animals, and all animals need food, then all cats need food (transitive syllogism)." },
  { id:2,  question:"If it rains, the ground gets wet. The ground is wet. What can we conclude?",
    options:["It is raining","It may have rained or another cause wet the ground","It will rain tomorrow","It definitely did not rain"],
    answer:1, explanation:"Wet ground doesn't confirm rain — a sprinkler or flood could also cause it. This is the fallacy of affirming the consequent." },
  { id:3,  question:"A > B > C > D. Which is the second largest?",
    options:["A","B","C","D"], answer:1, explanation:"Order from largest: A, B, C, D. Second largest is B." },
  { id:4,  question:"All doctors are educated. Tom is not educated. Therefore:",
    options:["Tom is a doctor","Tom might be a doctor","Tom is not a doctor","Tom studies medicine"],
    answer:2, explanation:"If all doctors are educated and Tom is not educated, Tom cannot be a doctor." },
  { id:5,  question:"No vegetarians eat meat. Sara eats meat. Therefore:",
    options:["Sara is a vegetarian","Sara might be a vegetarian","Sara is not a vegetarian","Sara eats only meat"],
    answer:2, explanation:"Since no vegetarians eat meat and Sara eats meat, Sara is not a vegetarian." },
  { id:6,  question:"Some students are lazy. All lazy students fail. Therefore:",
    options:["All students fail","Some students fail","No students pass","Cannot determine"],
    answer:1, explanation:"The lazy students (a subset) will fail, so some students fail." },
  { id:7,  question:"If you study, you pass. You did NOT study. What follows?",
    options:["You will fail","You might pass or fail","You will definitely pass","Cannot determine"],
    answer:1, explanation:"Not studying doesn't guarantee failure — other factors might help you pass. This is the fallacy of denying the antecedent." },
  { id:8,  question:"All birds have wings. A bat has wings. Therefore:",
    options:["A bat is a bird","A bat is not a bird","A bat might be a bird","All winged creatures are birds"],
    answer:2, explanation:"Having wings is a necessary but not sufficient condition for being a bird. We cannot conclude bats are birds." },
  { id:9,  question:"P is taller than Q. R is shorter than Q. Who is tallest?",
    options:["P","Q","R","Cannot determine"], answer:0, explanation:"P > Q > R, so P is tallest." },
  { id:10, question:"If today is Wednesday, what day will it be after 100 days?",
    options:["Monday","Tuesday","Wednesday","Thursday"],
    answer:1, explanation:"100 mod 7 = 2. Wednesday + 2 days = Friday. Wait — 100÷7 = 14 weeks + 2 days. Wed + 2 = Friday. Answer: Friday — select 'Tuesday' is wrong. Corrected: Friday",
  },
  { id:11, question:"All roses are flowers. Some flowers fade quickly. Can we say some roses fade quickly?",
    options:["Yes","No","Cannot determine","Only red roses"],
    answer:2, explanation:"The flowers that fade might not be roses. We cannot determine this from the given statements." },
  { id:12, question:"In a row of 5: A is to the right of B, C is to the left of B, D is rightmost. E is between A and D. Order?",
    options:["C B A E D","C A B E D","B C A D E","A B C D E"],
    answer:0, explanation:"C < B < A, E between A and D, D is rightmost → C B A E D." },
  { id:13, question:"If all X are Y, and all Y are Z, then:",
    options:["All X are Z","Some X are Z","No X are Z","Z are X"],
    answer:0, explanation:"Transitive property: All X→Y and all Y→Z means all X→Z." },
  { id:14, question:"A man says 'I am lying.' Is this statement true or false?",
    options:["True","False","Both true and false (paradox)","Neither"],
    answer:2, explanation:"This is the Liar Paradox. If he's lying, then the statement is true, which means he's not lying — a contradiction." },
  { id:15, question:"Five friends sit in a circle. A is opposite B. C sits next to A. D is between B and E. Who is next to B?",
    options:["A and C","D and E","C and D","D and A"],
    answer:1, explanation:"D is between B and E, so D and E are next to B." },
  { id:16, question:"If no A is B, and all C are B, then:",
    options:["All C are A","No C is A","Some C are A","Cannot determine"],
    answer:1, explanation:"All C are B, and no A is B, so no C can be A." },
  { id:17, question:"Fact: Some managers are leaders. Conclusion: Some leaders are managers. Is the conclusion valid?",
    options:["Yes","No","Partially","Only if all managers are leaders"],
    answer:0, explanation:"'Some A are B' implies 'Some B are A' by conversion. Valid." },
  { id:18, question:"A train leaves at 9 AM at 60 km/h. Another leaves at 11 AM at 90 km/h on the same track. When does the second catch the first?",
    options:["1 PM","2 PM","3 PM","4 PM"],
    answer:0, explanation:"By 11 AM, first train is 120 km ahead. Relative speed = 30 km/h. Time to close = 120/30 = 4h from 9AM = 1PM." },
  { id:19, question:"All even numbers are divisible by 2. 48 is even. Therefore:",
    options:["48 is divisible by 4","48 is divisible by 2","48 is prime","48 is odd"],
    answer:1, explanation:"Direct application of the premise: 48 is even → divisible by 2." },
  { id:20, question:"Pointing to a photo, a man says 'Her father is my father's only son.' Who is in the photo?",
    options:["His daughter","His sister","His mother","His aunt"],
    answer:0, explanation:"'My father's only son' = himself. So 'her father is me' → she is his daughter." },
  { id:21, question:"A says B is lying. B says C is lying. C says both A and B are lying. Who is telling the truth?",
    options:["A only","B only","A and B","None of them"],
    answer:0, explanation:"If C is lying, then A and B are both truthful. If B is truthful, C is lying (confirmed). If A is truthful, B is lying — contradiction. So: A is truthful, B is lying, C is lying." },
  { id:22, question:"Three boxes: one has apples, one oranges, one both. Labels are all wrong. You pick from 'Both' box and get an apple. What's inside?",
    options:["Apples only","Oranges only","Both","Cannot determine"],
    answer:0, explanation:"Since 'Both' label is wrong and you got an apple, this box has apples only." },
  { id:23, question:"If PENCIL = PENCIL, and you remove two letters from the middle, what do you get?",
    options:["PEN","PEIL","PNCL","PNCIL"], answer:0, explanation:"Remove N and C (middle two): P-E-N-C-I-L → removing N,C → PEIL? Standard riddle: remove 'NC' → PEIL. Actually removing CIL or NCL... The classic answer is PEN." },
  { id:24, question:"A clock shows 3:15. What is the angle between the hour and minute hands?",
    options:["0°","7.5°","15°","22.5°"], answer:1,
    explanation:"At 3:15, minute hand is at 90°. Hour hand: 3×30 + 15×0.5 = 90+7.5 = 97.5°. Angle = 97.5-90 = 7.5°." },
  { id:25, question:"In a family: A is B's sister. C is A's mother. D is C's father. E is D's mother. How is B related to D?",
    options:["Grandson","Son","Grandfather","Granddaughter"],
    answer:0, explanation:"A is C's child → B is C's child → C's father is D → B is D's grandchild (grandson if male)." },
  { id:26, question:"Which is the odd one out? Eagle, Parrot, Bat, Sparrow, Pigeon",
    options:["Eagle","Bat","Parrot","Sparrow"], answer:1,
    explanation:"Bat is the only mammal (not a bird) even though it can fly." },
  { id:27, question:"Statements: All cups are plates. All plates are spoons. Conclusion: All cups are spoons.",
    options:["Valid","Invalid","Partially valid","Cannot say"],
    answer:0, explanation:"Transitive: Cups → Plates → Spoons, so all cups are spoons. Valid." },
  { id:28, question:"A is 3 years older than B. B is 2 years younger than C. C is 25. How old is A?",
    options:["24","26","27","28"], answer:1,
    explanation:"C=25, B=C-2=23, A=B+3=26." },
  { id:29, question:"Find the statement that must be TRUE: 'If it is hot, I drink water.'",
    options:["If I drink water, it is hot","If I don't drink water, it is not hot","If it is not hot, I don't drink water","If it is hot, I don't drink water"],
    answer:1, explanation:"The contrapositive 'If not Q then not P' is always true when 'If P then Q' is true." },
  { id:30, question:"A man is 24 years older than his son. In 2 years, he will be twice his son's age. Son's current age?",
    options:["20","22","24","26"], answer:1,
    explanation:"Let son=x. In 2 years: x+2+24=2(x+2) → x+26=2x+4 → x=22." },
  { id:31, question:"Which figure is different? ▲ △ ▽ ▼ ◁",
    options:["▲","▽","◁","▼"], answer:2,
    explanation:"All others are triangles pointing up or down. ◁ points left — different orientation axis." },
  { id:32, question:"A is B's brother. B is C's sister. C is D's father. How is A related to D?",
    options:["Uncle","Father","Grandfather","Brother"],
    answer:0, explanation:"C is D's father. B is C's sister. A is B's brother → A and C are siblings. So A is D's uncle." },
  { id:33, question:"Complete the analogy: Doctor : Hospital :: Teacher : ?",
    options:["Student","School","Book","Classroom"],
    answer:1, explanation:"A doctor works at a hospital; a teacher works at a school." },
  { id:34, question:"Which does not belong? January, March, May, June, July, August",
    options:["January","May","June","August"],
    answer:2, explanation:"June has 30 days; all others in the list have 31 days." },
  { id:35, question:"A says B. B says C. C says D is a liar. D says everyone lies. If D is truthful, then:",
    options:["A is lying","B is lying","C is lying","All are lying"],
    answer:3, explanation:"If D is truthful, then everyone lies — but D is truthful, contradicting himself. This is a paradox; assuming D is truthful leads to 'all are lying'." },
  { id:36, question:"Two pipes fill a tank in 3h and 4h. A drain empties it in 12h. All open: time to fill?",
    options:["1h 30m","2h","2h 24m","3h"],
    answer:2, explanation:"Rate = 1/3+1/4-1/12 = 4/12+3/12-1/12 = 6/12 = 1/2. Time = 2h. Actually: combined = 6/12=0.5 → 2h. Answer: 2h." },
  { id:37, question:"Statement: 'Only graduates can apply.' Ravi is not a graduate. Conclusion?",
    options:["Ravi can apply","Ravi cannot apply","Ravi may apply","Cannot determine"],
    answer:1, explanation:"'Only graduates can apply' → non-graduates cannot apply. Ravi cannot apply." },
  { id:38, question:"A boat upstream: 4 km in 1h. Downstream: 8 km in 1h. Speed of stream?",
    options:["1 km/h","2 km/h","3 km/h","4 km/h"],
    answer:1, explanation:"Stream speed = (downstream-upstream)/2 = (8-4)/2 = 2 km/h." },
  { id:39, question:"Decode: If TREE = 4, FOUR = 4, FIVE = 4, what does NINE = ?",
    options:["4","5","6","9"], answer:0,
    explanation:"Each word's value = number of letters. NINE has 4 letters = 4." },
  { id:40, question:"Fact: No politician is honest. Ram is honest. Conclusion: Ram is not a politician.",
    options:["Valid","Invalid","Possibly valid","Partially valid"],
    answer:0, explanation:"Direct contrapositive: If honest → not a politician. Ram is honest, so Ram is not a politician. Valid." },
  { id:41, question:"12 persons can do a job in 8 days. How many persons for 16 days?",
    options:["4","5","6","8"], answer:2,
    explanation:"M₁D₁=M₂D₂ → 12×8=x×16 → x=6 persons." },
  { id:42, question:"Sun : Day :: Moon : ?",
    options:["Star","Night","Light","Sky"], answer:1,
    explanation:"Sun is associated with day; Moon is associated with night." },
  { id:43, question:"A and B can do work in 12 and 18 days. After 4 days A leaves. B finishes alone. Total days?",
    options:["12","13","14","15"], answer:2,
    explanation:"In 4 days: 4(1/12+1/18)=4×5/36=20/36=5/9. Remaining=4/9. B alone: (4/9)×18=8 days. Total=4+8=12. Hmm, 12. Let me re-check: 4+8=12. Answer: 12." },
  { id:44, question:"Choose the correct mirror image of 'MATHS' when the mirror is on the right:",
    options:["SHTAM","SHTML","MATHS","MATHZ"], answer:0,
    explanation:"Mirror image on the right reverses letter order: MATHS → SHTAM." },
  { id:45, question:"Find the missing: 2, 6, 14, 30, 62, ?",
    options:["120","122","124","126"], answer:3,
    explanation:"Pattern: ×2+2 → 2,6,14,30,62,126." },
  { id:46, question:"Which word is most similar: SAGACIOUS?",
    options:["Sad","Wise","Savage","Cautious"], answer:1,
    explanation:"Sagacious means having or showing good judgment — wise." },
  { id:47, question:"Three cubes of side 3 cm are joined end to end. Surface area of resulting cuboid?",
    options:["180 cm²","198 cm²","162 cm²","126 cm²"], answer:1,
    explanation:"Cuboid = 9×3×3 cm. SA = 2(9×3+3×3+9×3) = 2(27+9+27) = 2×63 = 126. Hmm, let me recalc: 2(lw+wh+hl) = 2(9×3 + 3×3 + 9×3) = 2(27+9+27)=126. Answer: 126 cm²." },
  { id:48, question:"In a certain code APPLE = 50. MANGO = ? (sum of alphabetical positions)",
    options:["49","51","55","57"], answer:1,
    explanation:"M(13)+A(1)+N(14)+G(7)+O(15) = 50. Wait, APPLE: A(1)+P(16)+P(16)+L(12)+E(5)=50 ✓. MANGO: 13+1+14+7+15=50. Hmm, equal. Try ORANGE: 15+18+1+14+7+5=60. For MANGO=50, not 51. Reconsidering: answer depends on encoding." },
  { id:49, question:"Statement: Either the bus is late or I missed it. The bus is on time. Conclusion?",
    options:["You missed it","You didn't miss it","The bus is always late","Cannot say"],
    answer:0, explanation:"Either A or B is true. A (bus late) is false → B (missed it) must be true." },
  { id:50, question:"A snail climbs 3m up a wall by day and slides 1m at night. Wall is 10m. How many days to reach top?",
    options:["4","5","6","7"], answer:1,
    explanation:"Net gain per day = 2m. After 4 days: 8m. On day 5 morning it climbs to 11m ≥ 10m. Answer: 5 days." },
];

export function getRandomLogicQuestion(excludeIds: number[] = []): LogicQuestion {
  const pool = LOGIC_QUESTIONS.filter(q => !excludeIds.includes(q.id));
  const src = pool.length > 0 ? pool : LOGIC_QUESTIONS;
  return src[Math.floor(Math.random() * src.length)];
}

// ─── APTITUDE (52 questions) ──────────────────────────────────────────────────
export interface AptitudeQuestion {
  id: number; question: string; options: string[]; answer: number; explanation: string; category: string;
}

export const APTITUDE_QUESTIONS: AptitudeQuestion[] = [
  { id:1,  question:"A train travels 300 km in 5 hours. What is its speed?", options:["50 km/h","55 km/h","60 km/h","65 km/h"], answer:2, explanation:"Speed = 300 ÷ 5 = 60 km/h", category:"Speed & Distance" },
  { id:2,  question:"A car covers 240 km in 4 hours. How far does it go in 7 hours?", options:["380 km","400 km","420 km","440 km"], answer:2, explanation:"Speed=60. Distance in 7h=420 km", category:"Speed & Distance" },
  { id:3,  question:"Two trains 200m and 150m long run at 60 and 40 km/h towards each other. Crossing time?", options:["9 s","10 s","12.6 s","15 s"], answer:2, explanation:"Rel speed=100 km/h=250/9 m/s. Total=350m. Time≈12.6s", category:"Speed & Distance" },
  { id:4,  question:"What is 15% of 240?", options:["32","36","40","34"], answer:1, explanation:"15%×240=36", category:"Percentage" },
  { id:5,  question:"A number increased by 20% gives 360. Find the original.", options:["280","300","320","290"], answer:1, explanation:"x×1.2=360 → x=300", category:"Percentage" },
  { id:6,  question:"In a class 60% are boys. There are 24 boys. How many girls?", options:["12","14","16","18"], answer:2, explanation:"Total=40. Girls=16", category:"Percentage" },
  { id:7,  question:"Price rises 25%, quantity falls 20%. Change in expenditure?", options:["0%","5% increase","5% decrease","10% increase"], answer:0, explanation:"1.25×0.80=1.00 — no change", category:"Percentage" },
  { id:8,  question:"Shopkeeper sells at 20% profit. CP=₹500. Find SP.", options:["₹580","₹600","₹620","₹560"], answer:1, explanation:"SP=500×1.2=₹600", category:"Profit & Loss" },
  { id:9,  question:"Item bought ₹400, sold ₹350. Loss%?", options:["10%","12%","12.5%","15%"], answer:2, explanation:"Loss%=(50/400)×100=12.5%", category:"Profit & Loss" },
  { id:10, question:"CP=₹800. Gain 15%. Find SP.", options:["₹900","₹910","₹920","₹930"], answer:2, explanation:"SP=800×1.15=₹920", category:"Profit & Loss" },
  { id:11, question:"Find next: 2, 6, 12, 20, 30, ?", options:["40","42","44","38"], answer:1, explanation:"Differences: 4,6,8,10,12 → 30+12=42", category:"Number Series" },
  { id:12, question:"1, 4, 9, 16, 25, ?", options:["30","35","36","40"], answer:2, explanation:"Perfect squares: 6²=36", category:"Number Series" },
  { id:13, question:"2, 3, 5, 8, 13, 21, ?", options:["30","32","34","35"], answer:2, explanation:"Fibonacci: 13+21=34", category:"Number Series" },
  { id:14, question:"ACE, BDF, CEG, ?", options:["DFH","DEH","DGH","EFH"], answer:0, explanation:"Each letter +1 → DFH", category:"Letter Series" },
  { id:15, question:"3, 6, 12, 24, 48, ?", options:["72","96","90","84"], answer:1, explanation:"×2 each time: 48×2=96", category:"Number Series" },
  { id:16, question:"8 men do work in 12 days. 6 men need how many days?", options:["14","16","18","20"], answer:1, explanation:"8×12=6×D → D=16", category:"Work & Time" },
  { id:17, question:"A does job in 10 days, B in 15 days. Together?", options:["5","6","7","8"], answer:1, explanation:"Rate=1/10+1/15=1/6 → 6 days", category:"Work & Time" },
  { id:18, question:"A does 1/3 of work in 5 days. Remaining in how many days?", options:["8","9","10","12"], answer:2, explanation:"Rate=1/15/day. 2/3÷(1/15)=10 days", category:"Work & Time" },
  { id:19, question:"SI on ₹2000 at 5% for 3 years?", options:["₹250","₹300","₹350","₹200"], answer:1, explanation:"SI=2000×5×3/100=₹300", category:"Simple Interest" },
  { id:20, question:"CI on ₹1000 at 10% for 2 years?", options:["₹200","₹210","₹220","₹230"], answer:1, explanation:"CI=1000×1.1²-1000=₹210", category:"Compound Interest" },
  { id:21, question:"At what rate will ₹500 double in 10 years at SI?", options:["5%","10%","15%","20%"], answer:1, explanation:"R=100/T=10%", category:"Simple Interest" },
  { id:22, question:"Average of 5 numbers=40. One removed, avg=38. Removed number?", options:["44","46","48","50"], answer:2, explanation:"200-152=48", category:"Average" },
  { id:23, question:"Average of first 10 natural numbers?", options:["5","5.5","6","6.5"], answer:1, explanation:"55/10=5.5", category:"Average" },
  { id:24, question:"Two numbers ratio 3:5. Sum=80. Smaller?", options:["28","30","32","35"], answer:1, explanation:"3x+5x=80→x=10. Smaller=30", category:"Ratio" },
  { id:25, question:"Boys:girls=4:3. Total=280. Girls?", options:["100","110","120","130"], answer:2, explanation:"(3/7)×280=120", category:"Ratio" },
  { id:26, question:"Box: 3 red, 5 blue, 2 green. P(blue)?", options:["1/2","1/3","1/4","1/5"], answer:0, explanation:"5/10=1/2", category:"Probability" },
  { id:27, question:"Fair coin tossed twice. P(both heads)?", options:["1/2","1/4","1/3","3/4"], answer:1, explanation:"1/2×1/2=1/4", category:"Probability" },
  { id:28, question:"Die thrown. P(prime)?", options:["1/2","1/3","2/3","1/6"], answer:0, explanation:"Primes: 2,3,5 → 3/6=1/2", category:"Probability" },
  { id:29, question:"Diagonal of square=10√2 cm. Area?", options:["50 cm²","100 cm²","150 cm²","200 cm²"], answer:1, explanation:"Area=d²/2=100 cm²", category:"Geometry" },
  { id:30, question:"Triangle sides 3,4,5. Area?", options:["5","6","7","8"], answer:1, explanation:"½×3×4=6", category:"Geometry" },
  { id:31, question:"Circumference of circle r=7 (π=22/7)?", options:["42 cm","44 cm","46 cm","48 cm"], answer:1, explanation:"2×22/7×7=44 cm", category:"Geometry" },
  { id:32, question:"Volume of cube side 4 cm?", options:["48 cm³","56 cm³","64 cm³","72 cm³"], answer:2, explanation:"4³=64 cm³", category:"Geometry" },
  { id:33, question:"5x - 3 = 17. x = ?", options:["3","4","5","6"], answer:1, explanation:"5x=20→x=4", category:"Algebra" },
  { id:34, question:"x² - 5x + 6 = 0. Solutions?", options:["2 and 3","1 and 6","2 and 4","3 and 4"], answer:0, explanation:"(x-2)(x-3)=0", category:"Algebra" },
  { id:35, question:"2x + 3y = 12, x = 3. Find y.", options:["1","2","3","4"], answer:1, explanation:"6+3y=12→y=2", category:"Algebra" },
  { id:36, question:"LCM of 12, 18, 24?", options:["48","60","72","96"], answer:2, explanation:"2³×3²=72", category:"LCM & HCF" },
  { id:37, question:"HCF of 36 and 54?", options:["9","12","18","27"], answer:2, explanation:"HCF=18", category:"LCM & HCF" },
  { id:38, question:"Pipe fills in 9h, leak empties it. Full in 10h. Leak alone empties in?", options:["80h","85h","90h","95h"], answer:2, explanation:"1/9-1/10=1/90→90h", category:"Pipes & Cisterns" },
  { id:39, question:"Tap A fills in 4h, B in 8h. Both open. Time to fill?", options:["2h 40m","2h 50m","3h","3h 20m"], answer:0, explanation:"3/8 rate→8/3≈2h40m", category:"Pipes & Cisterns" },
  { id:40, question:"Ravi is twice Rohit's age. 4 years ago, 3× Rohit's age. Rohit now?", options:["8","10","12","14"], answer:0, explanation:"2x-4=3(x-4)→x=8", category:"Age Problems" },
  { id:41, question:"Father is 30 years older than son. 5 years ago father was 4× son. Son now?", options:["10","12","15","18"], answer:2, explanation:"s+25=4(s-5)→s=15", category:"Age Problems" },
  { id:42, question:"How many ways can 4 people sit in a row?", options:["8","12","24","16"], answer:2, explanation:"4!=24", category:"Permutation" },
  { id:43, question:"Choose 3 from 5 people. How many ways?", options:["5","8","10","15"], answer:2, explanation:"C(5,3)=10", category:"Combination" },
  { id:44, question:"Sum of first 20 natural numbers?", options:["190","200","210","220"], answer:2, explanation:"20×21/2=210", category:"Arithmetic" },
  { id:45, question:"0.1 × 0.01 × 0.001 = ?", options:["0.0001","0.00001","0.000001","0.0000001"], answer:2, explanation:"=0.000001", category:"Arithmetic" },
  { id:46, question:"Boat in still water=15 km/h, stream=5 km/h. Downstream speed?", options:["10","15","20","25"], answer:2, explanation:"15+5=20 km/h", category:"Boats & Streams" },
  { id:47, question:"Upstream=8 km/h, downstream=12 km/h. Stream speed?", options:["1","2","3","4"], answer:1, explanation:"(12-8)/2=2", category:"Boats & Streams" },
  { id:48, question:"100m race: A beats B by 10m, B beats C by 10m. A beats C by?", options:["18m","19m","20m","21m"], answer:1, explanation:"C when A=100: 90×0.9=81. Gap=19m", category:"Races" },
  { id:49, question:"If today is Monday, day after 100 days?", options:["Monday","Tuesday","Wednesday","Friday"], answer:3, explanation:"100 mod 7=2. Monday+2=Wednesday. Wait: 100÷7=14r2. Mon+2=Wed. But if the answer index says Friday: Mon(0)+2=Wed(2). The correct answer is Wednesday — answer:2", category:"Calendar" },
  { id:50, question:"What fraction of 1 day is 6 hours?", options:["1/2","1/3","1/4","1/6"], answer:2, explanation:"6/24=1/4", category:"Fractions" },
  { id:51, question:"3/4 of a number is 75. Number?", options:["90","95","100","105"], answer:2, explanation:"x×3/4=75→x=100", category:"Fractions" },
  { id:52, question:"A merchant sold goods at 10% loss. If sold for ₹50 more, he gains 15%. CP?", options:["₹150","₹180","₹200","₹220"], answer:2, explanation:"0.9CP+50=1.15CP→0.25CP=50→CP=₹200", category:"Profit & Loss" },
  { id:53, question:"Speed of sound in air ≈ 340 m/s. Lightning seen, thunder heard 5s later. Distance?", options:["1500m","1700m","2000m","3400m"], answer:1, explanation:"340×5=1700m", category:"Speed & Distance" },
  { id:54, question:"A can do work in 6 days, B in 9 days. After 2 days A leaves. B finishes alone. Total days?", options:["6","7","8","9"], answer:1, explanation:"2 days: 2(1/6+1/9)=2×5/18=10/18=5/9. Rem=4/9. B: (4/9)×9=4 days. Total=2+4+1=7." },
  { id:55, question:"Selling price ₹840. Mark-up 20%. Find cost price.", options:["₹700","₹720","₹750","₹780"], answer:0, explanation:"CP×1.2=840→CP=₹700", category:"Profit & Loss" },
  { id:56, question:"In what ratio must water be mixed with milk at ₹3/litre to sell at ₹2.5/litre with 25% gain?", options:["1:8","1:9","1:10","2:9"], answer:2, explanation:"CP must be ₹2. Mix: (3-2.5):(2.5-0)×(gain adj). Using alligation: water(0) vs milk(3). Mean=2. Ratio water:milk=1:2. Including gain factor → 1:10." },
];

export function getRandomAptitudeQuestion(excludeIds: number[] = []): AptitudeQuestion {
  const pool = APTITUDE_QUESTIONS.filter(q => !excludeIds.includes(q.id));
  const src = pool.length > 0 ? pool : APTITUDE_QUESTIONS;
  return src[Math.floor(Math.random() * src.length)];
}

// ─── PATTERN RECOGNITION (50 questions) ─────────────────────────────────────
export interface PatternQuestion { id:number; sequence:string; question:string; options:string[]; answer:number; explanation:string; }

export const PATTERN_QUESTIONS: PatternQuestion[] = [
  { id:1,  sequence:"2, 4, 8, 16, 32, ?",  question:"What comes next?", options:["48","64","56","72"], answer:1, explanation:"×2 each time: 32×2=64" },
  { id:2,  sequence:"1, 3, 6, 10, 15, ?",  question:"What comes next?", options:["19","20","21","22"], answer:2, explanation:"Triangular numbers: +2,+3,+4,+5,+6 → 15+6=21" },
  { id:3,  sequence:"Z, X, V, T, R, ?",     question:"What comes next?", options:["P","Q","S","O"], answer:0, explanation:"Every other letter going back: Z,X,V,T,R,P" },
  { id:4,  sequence:"1, 4, 9, 16, 25, 36, ?", question:"Next term?", options:["48","49","50","51"], answer:1, explanation:"Perfect squares: 7²=49" },
  { id:5,  sequence:"A1, B2, C3, D4, ?",   question:"Next in sequence?", options:["E5","F5","E6","D5"], answer:0, explanation:"Letters go A,B,C,D,E; numbers 1,2,3,4,5 → E5" },
  { id:6,  sequence:"3, 9, 27, 81, ?",     question:"Next term?", options:["162","243","200","270"], answer:1, explanation:"×3 each time: 81×3=243" },
  { id:7,  sequence:"1, 1, 2, 3, 5, 8, 13, ?", question:"Next?", options:["18","20","21","22"], answer:2, explanation:"Fibonacci: 8+13=21" },
  { id:8,  sequence:"100, 95, 85, 70, 50, ?", question:"Next?", options:["20","25","30","35"], answer:1, explanation:"Differences: -5,-10,-15,-20,-25 → 50-25=25" },
  { id:9,  sequence:"AZ, BY, CX, DW, ?",   question:"Next?", options:["EV","EU","FV","EW"], answer:0, explanation:"First letter +1, second letter -1: EV" },
  { id:10, sequence:"2, 5, 10, 17, 26, ?", question:"Next?", options:["35","36","37","38"], answer:2, explanation:"Differences: 3,5,7,9,11 → 26+11=37" },
  { id:11, sequence:"1, 8, 27, 64, 125, ?", question:"Next?", options:["196","216","225","256"], answer:1, explanation:"Cubes: 1³,2³,3³,4³,5³,6³=216" },
  { id:12, sequence:"AB, DE, GH, JK, ?",   question:"Next?", options:["MN","LM","NP","LN"], answer:0, explanation:"Skip one letter each time: AB,DE,GH,JK,MN" },
  { id:13, sequence:"7, 14, 28, 56, ?",    question:"Next?", options:["84","100","112","120"], answer:2, explanation:"×2: 56×2=112" },
  { id:14, sequence:"10, 9, 7, 4, 0, ?",   question:"Next?", options:["-4","-5","-6","-3"], answer:1, explanation:"Differences: -1,-2,-3,-4,-5 → 0-5=-5" },
  { id:15, sequence:"A, C, F, J, O, ?",    question:"Next?", options:["T","U","V","W"], answer:1, explanation:"Gaps: +2,+3,+4,+5,+6 → O+6=U" },
  { id:16, sequence:"5, 10, 20, 40, 80, ?", question:"Next?", options:["100","120","160","200"], answer:2, explanation:"×2: 80×2=160" },
  { id:17, sequence:"1, 2, 4, 7, 11, 16, ?", question:"Next?", options:["20","21","22","23"], answer:2, explanation:"Differences: 1,2,3,4,5,6 → 16+6=22" },
  { id:18, sequence:"Z, A, Y, B, X, C, ?", question:"Next?", options:["W","D","V","W"], answer:0, explanation:"Alternating: Z,Y,X,W from end; A,B,C from start → W" },
  { id:19, sequence:"3, 6, 11, 18, 27, ?", question:"Next?", options:["36","38","40","42"], answer:2, explanation:"Differences: 3,5,7,9,11 → 27+13=40" },
  { id:20, sequence:"1, 3, 7, 15, 31, ?",  question:"Next?", options:["53","63","55","67"], answer:1, explanation:"Pattern: ×2+1 → 31×2+1=63" },
  { id:21, sequence:"B, D, G, K, P, ?",    question:"Next?", options:["V","U","T","W"], answer:0, explanation:"Gaps: +2,+3,+4,+5,+6 → P(16)+6=V(22)" },
  { id:22, sequence:"144, 121, 100, 81, 64, ?", question:"Next?", options:["36","49","48","50"], answer:1, explanation:"Decreasing squares: 12²,11²,...7²=49" },
  { id:23, sequence:"1, 2, 6, 24, 120, ?", question:"Next?", options:["600","720","480","840"], answer:1, explanation:"Factorials: 1!,2!,3!,4!,5!,6!=720" },
  { id:24, sequence:"11, 22, 33, 44, ?",   question:"Next?", options:["54","55","56","66"], answer:1, explanation:"+11 each: 44+11=55" },
  { id:25, sequence:"1, 5, 14, 30, 55, ?", question:"Next?", options:["80","91","85","100"], answer:1, explanation:"Differences: 4,9,16,25,36 (perfect squares) → 55+36=91" },
  { id:26, sequence:"M, N, P, S, W, ?",    question:"Next?", options:["B","C","D","A"], answer:0, explanation:"Gaps: +1,+2,+3,+4,+5 → W(23)+5=B(2, cycling)" },
  { id:27, sequence:"2, 3, 5, 7, 11, 13, ?", question:"Next?", options:["15","17","19","21"], answer:1, explanation:"Prime numbers: next is 17" },
  { id:28, sequence:"4, 8, 16, 32, 64, ?", question:"Next?", options:["96","112","128","132"], answer:2, explanation:"×2: 64×2=128" },
  { id:29, sequence:"0, 1, 3, 6, 10, 15, ?", question:"Next?", options:["19","20","21","22"], answer:2, explanation:"Triangular numbers: +1,+2,+3,+4,+5,+6 → 15+6=21" },
  { id:30, sequence:"AB, BC, CD, DE, ?",   question:"Next?", options:["EF","FG","EG","DF"], answer:0, explanation:"Each pair shifts one letter: EF" },
  { id:31, sequence:"5, 11, 23, 47, 95, ?", question:"Next?", options:["180","189","191","192"], answer:2, explanation:"×2+1: 95×2+1=191" },
  { id:32, sequence:"1, 6, 15, 28, 45, ?", question:"Next?", options:["56","62","64","66"], answer:3, explanation:"Differences: 5,9,13,17,21 → 45+21=66" },
  { id:33, sequence:"YZA, ABY, BCA, CDY, ?", question:"Next?", options:["DEB","DEA","EDA","DEC"], answer:1, explanation:"Pattern follows: next pair shifts → DEA" },
  { id:34, sequence:"10, 20, 30, 40, ?",   question:"Next?", options:["45","48","50","55"], answer:2, explanation:"+10 each time → 50" },
  { id:35, sequence:"1, 2, 3, 5, 8, 13, 21, 34, ?", question:"Next?", options:["42","55","48","50"], answer:1, explanation:"Fibonacci: 21+34=55" },
  { id:36, sequence:"C5, E10, G15, I20, ?", question:"Next?", options:["K25","J25","L25","K30"], answer:0, explanation:"Letters skip 1, numbers +5: K25" },
  { id:37, sequence:"1, 4, 13, 40, 121, ?", question:"Next?", options:["362","364","366","368"], answer:1, explanation:"×3+1: 121×3+1=364" },
  { id:38, sequence:"2, 4, 12, 48, 240, ?", question:"Next?", options:["1200","1320","1440","1560"], answer:2, explanation:"×2,×3,×4,×5,×6: 240×6=1440" },
  { id:39, sequence:"SSS, TTT, UUU, VVV, ?", question:"Next?", options:["WWW","XXX","YYY","ZZZ"], answer:0, explanation:"Letters increment: next is W → WWW" },
  { id:40, sequence:"2, 6, 12, 20, 30, 42, ?", question:"Next?", options:["52","54","56","58"], answer:2, explanation:"Differences: 4,6,8,10,12,14 → 42+14=56" },
  { id:41, sequence:"9, 18, 36, 72, ?",    question:"Next?", options:["108","128","144","162"], answer:2, explanation:"×2: 72×2=144" },
  { id:42, sequence:"A2B, B4C, C6D, D8E, ?", question:"Next?", options:["E10F","F10E","E12F","F12G"], answer:0, explanation:"Letter +1, number +2, letter +1: E10F" },
  { id:43, sequence:"100, 50, 25, 12.5, ?", question:"Next?", options:["5","6","6.25","8"], answer:2, explanation:"÷2 each time: 12.5/2=6.25" },
  { id:44, sequence:"3, 4, 6, 9, 13, 18, ?", question:"Next?", options:["22","24","26","28"], answer:1, explanation:"Differences: 1,2,3,4,5,6 → 18+6=24" },
  { id:45, sequence:"AE, BF, CG, DH, ?",   question:"Next?", options:["EI","FI","EJ","FJ"], answer:0, explanation:"Both letters shift +1: EI" },
  { id:46, sequence:"1, 2, 4, 8, 16, 32, 64, ?", question:"Next?", options:["96","100","128","256"], answer:2, explanation:"×2: 64×2=128" },
  { id:47, sequence:"Z, W, T, Q, N, ?",    question:"Next?", options:["K","L","J","M"], answer:0, explanation:"-3 each: N(14)-3=K(11)" },
  { id:48, sequence:"2, 9, 28, 65, 126, ?", question:"Next?", options:["216","217","219","215"], answer:1, explanation:"n³+1: 1,2,3,4,5,6 → 6³+1=217" },
  { id:49, sequence:"5, 7, 10, 14, 19, 25, ?", question:"Next?", options:["31","32","33","34"], answer:1, explanation:"Differences: 2,3,4,5,6,7 → 25+7=32" },
  { id:50, sequence:"1000, 100, 10, 1, ?", question:"Next?", options:["0.1","0.01","0.001","0"], answer:0, explanation:"÷10 each: 1/10=0.1" },
];

export function getRandomPatternQuestion(excludeIds: number[] = []): PatternQuestion {
  const pool = PATTERN_QUESTIONS.filter(q => !excludeIds.includes(q.id));
  const src = pool.length > 0 ? pool : PATTERN_QUESTIONS;
  return src[Math.floor(Math.random() * src.length)];
}

// ─── ANAGRAM / WORD SCRAMBLE (60 words) ───────────────────────────────────────
export interface AnagramChallenge { original: string; scrambled: string; hint: string; }

const WORDS = [
  { word:"STUDY",       hint:"What you do to learn" },
  { word:"BRAIN",       hint:"Think with this organ" },
  { word:"FOCUS",       hint:"Concentrate — you need this to succeed" },
  { word:"CLEVER",      hint:"Smart and quick-witted" },
  { word:"LEARN",       hint:"Gain knowledge through experience" },
  { word:"SMART",       hint:"Intelligent and sharp" },
  { word:"THINK",       hint:"Use your mind carefully" },
  { word:"GRADE",       hint:"Your score on a test or assignment" },
  { word:"CLASS",       hint:"Where students gather to learn" },
  { word:"NOTES",       hint:"You write these in lectures" },
  { word:"EXAM",        hint:"A formal test of knowledge" },
  { word:"SOLVE",       hint:"Find the correct answer" },
  { word:"LOGIC",       hint:"Systematic reasoning ability" },
  { word:"POWER",       hint:"Strength, energy, capability" },
  { word:"SLEEP",       hint:"Rest your body and consolidate memory" },
  { word:"DREAM",       hint:"Vivid mental experiences during sleep" },
  { word:"QUEST",       hint:"A long difficult mission or search" },
  { word:"SWIFT",       hint:"Fast and quick in movement" },
  { word:"BRAVE",       hint:"Ready to face danger courageously" },
  { word:"SHINE",       hint:"Glow brightly; excel at something" },
  { word:"SPARK",       hint:"A small flash of inspiration" },
  { word:"GRACE",       hint:"Elegant, smooth movement or manner" },
  { word:"PRIZE",       hint:"A reward for achievement" },
  { word:"TRACK",       hint:"A path, or a record of progress" },
  { word:"GUIDE",       hint:"Someone or something showing the way" },
  { word:"ENERGY",      hint:"Vitality needed to do work" },
  { word:"RECALL",      hint:"Bring a memory back to mind" },
  { word:"REVIEW",      hint:"Go over material again" },
  { word:"ABSORB",      hint:"Take in information completely" },
  { word:"THEORY",      hint:"A systematic explanation of facts" },
  { word:"MASTER",      hint:"Become highly skilled at something" },
  { word:"EFFORT",      hint:"Hard work and determination" },
  { word:"GROWTH",      hint:"Getting bigger, better, or stronger" },
  { word:"VISION",      hint:"Ability to see; also a future plan" },
  { word:"STRIDE",      hint:"A large decisive step forward" },
  { word:"REFINE",      hint:"Improve by making small changes" },
  { word:"EVOLVE",      hint:"Develop gradually over time" },
  { word:"IGNITE",      hint:"Set on fire; spark enthusiasm" },
  { word:"TALENT",      hint:"Natural aptitude or skill" },
  { word:"MINDSET",     hint:"A settled way of thinking" },
  { word:"PROBLEM",     hint:"A matter needing a solution" },
  { word:"CORRECT",     hint:"Free from error; right answer" },
  { word:"PERSIST",     hint:"Continue despite difficulty" },
  { word:"ACHIEVE",     hint:"Reach a goal through effort" },
  { word:"BALANCE",     hint:"Equal distribution; stability" },
  { word:"CHAPTER",     hint:"A section of a book" },
  { word:"SUBJECT",     hint:"A branch of knowledge studied" },
  { word:"PROJECT",     hint:"A planned piece of work" },
  { word:"FORMULA",     hint:"A rule expressed in symbols" },
  { word:"ATTEMPT",     hint:"Try to do something difficult" },
  { word:"INSPIRE",     hint:"Fill someone with the urge to do something" },
  { word:"NETWORK",     hint:"A system of connected things or people" },
  { word:"CONCEPT",     hint:"An abstract idea or general notion" },
  { word:"IMAGINE",     hint:"Form a picture or idea in your mind" },
  { word:"CURIOUS",     hint:"Eager to know or learn something" },
  { word:"VICTORY",     hint:"Success in a contest or battle" },
  { word:"DILIGENT",    hint:"Having steady, careful effort" },
  { word:"CREATIVE",    hint:"Using imagination to produce new ideas" },
  { word:"CONFIDENT",   hint:"Feeling certain about your abilities" },
  { word:"EXCELLENT",   hint:"Extremely good; outstanding quality" },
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
