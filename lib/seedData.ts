// Seed/starter question bank for the banking-exam mock-test app (IBPS / SBI Clerk & PO
// style, Prelims + Mains). This is intentionally a curated starting set, not exhaustive —
// more questions are added later via an AI-generation feature and a PDF importer.
// Every question below has been worked out by hand and double-checked for correctness.

import type { Difficulty } from "./types";

// These shapes are keyed by subject slug / topic name (not numeric ids) — lib/seed.ts
// resolves them to the subjects/topics table's numeric ids at seed time, so they
// intentionally don't match the Subject/Topic/QuestionRow row shapes from lib/types.ts.
export interface SeedSubject {
  slug: string;
  name: string;
}

export interface SeedQuestion {
  subject: string;
  topic: string;
  difficulty: Difficulty;
  question_text: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export const SUBJECTS: ReadonlyArray<SeedSubject> = [
  { slug: 'english', name: 'English' },
  { slug: 'maths', name: 'Maths' },
  { slug: 'reasoning', name: 'Reasoning' },
  { slug: 'ga', name: 'General Awareness' },
  { slug: 'it_officer', name: 'IT Officer' },
];

export const TOPICS: Readonly<Record<string, readonly string[]>> = {
  english: ['Reading Comprehension', 'Cloze Test', 'Error Spotting', 'Para Jumbles', 'Fill in the Blanks'],
  maths: ['Simplification', 'Percentage', 'Profit and Loss', 'Time and Work', 'Time Speed and Distance', 'Averages', 'Ratio and Proportion', 'Data Interpretation', 'Squares (1-150)', 'Cubes (1-50)', 'Tables (1-100)', 'Fraction to Percentage', 'Percentage to Fraction'],
  reasoning: ['Syllogism', 'Coding-Decoding', 'Blood Relations', 'Seating Arrangement', 'Puzzles', 'Inequalities', 'Direction Sense'],
  ga: ['Banking Awareness', 'Static GK', 'Financial Awareness', 'Computer Knowledge'],
  // Shared "Professional Knowledge" syllabus for the IT/Systems Officer specialist streams at
  // IBPS, SBI, NABARD, SEBI, and SIDBI — the core CS domain is the same across all five; only
  // each organization's section names/weightage differ (modeled in lib/examTemplates.ts).
  it_officer: [
    'Number Systems, Boolean Algebra & Digital Logic',
    'Computer Organization & Architecture',
    'Data Structures & Algorithms',
    'Programming Languages & OOP',
    'Database Management Systems (DBMS) & SQL',
    'Operating Systems',
    'Computer Networks & Data Communication',
    'Software Engineering & SDLC',
    'Cyber Security & Cryptography',
    'Cloud Computing & Virtualization',
    'Web Technologies & Internet Fundamentals',
    'MS Office & General Computer Awareness',
    'Emerging Technologies (AI/ML, Big Data, IoT, Blockchain)',
  ],
};

export const QUESTIONS: ReadonlyArray<SeedQuestion> = [
  // ===================== ENGLISH =====================

  // --- Reading Comprehension ---
  {
    subject: 'english',
    topic: 'Reading Comprehension',
    difficulty: 'easy',
    question_text: `The Reserve Bank of India (RBI) was established in 1935 and is the central bank of the country. It is responsible for regulating the issue of banknotes and maintaining monetary stability. The RBI also supervises the banking sector and manages foreign exchange reserves. Its head office is located in Mumbai.

In which year was the RBI established?`,
    options: [`1935`, `1947`, `1950`, `1969`],
    correct_index: 0,
    explanation: `The passage explicitly states that the RBI was established in 1935, so this can be picked directly from the text.`,
  },
  {
    subject: 'english',
    topic: 'Reading Comprehension',
    difficulty: 'medium',
    question_text: `Microfinance institutions provide small loans to individuals who lack access to conventional banking services, particularly in rural areas. These loans help borrowers start small businesses or meet urgent financial needs. Unlike traditional banks, microfinance institutions often do not require collateral. However, interest rates on microloans can be higher than those on standard bank loans due to the higher risk involved.

According to the passage, why might interest rates on microloans be higher than those on standard bank loans?`,
    options: [
      `Because microfinance institutions are government-owned`,
      `Because of the higher risk involved in lending without collateral`,
      `Because borrowers are required to provide collateral`,
      `Because microloans are only given in urban areas`,
    ],
    correct_index: 1,
    explanation: `The passage directly links the lack of collateral to higher risk, and states that this higher risk is the reason interest rates on microloans tend to be higher.`,
  },
  {
    subject: 'english',
    topic: 'Reading Comprehension',
    difficulty: 'super_hard',
    question_text: `Inflation refers to a sustained increase in the general price level of goods and services in an economy over time. When inflation rises, each unit of currency buys fewer goods and services, effectively eroding purchasing power. Central banks often combat high inflation by raising interest rates, which makes borrowing more expensive and tends to reduce spending. However, if interest rates are raised too aggressively, it can slow economic growth and potentially lead to a recession. Therefore, central banks must carefully balance the goal of controlling inflation against the risk of stifling economic activity.

According to the passage, what is the primary risk associated with raising interest rates too aggressively to control inflation?`,
    options: [
      `It increases purchasing power excessively`,
      `It may cause prices to rise further`,
      `It can slow economic growth and potentially cause a recession`,
      `It has no effect on economic activity`,
    ],
    correct_index: 2,
    explanation: `The passage states that raising interest rates too aggressively can slow economic growth and potentially lead to a recession, which is why central banks must balance the two goals.`,
  },
  {
    subject: 'english',
    topic: 'Reading Comprehension',
    difficulty: 'hard',
    question_text: `Non-Performing Assets (NPAs) are loans or advances on which the borrower has stopped making interest or principal payments for a specified period, typically 90 days. A high level of NPAs can weaken a bank's financial health because the bank earns no income from these assets while still bearing the cost of the funds lent. Banks often set aside provisions, which are funds reserved to cover potential losses from NPAs, and this reduces their profitability. To manage NPAs, banks may restructure loans, pursue recovery through legal channels, or sell the bad debt to asset reconstruction companies.

Based on the passage, which of the following is one reason a high level of NPAs weakens a bank's financial health?`,
    options: [
      `The bank is legally required to shut down`,
      `The bank earns no income from these assets while still bearing the cost of funds lent`,
      `NPAs automatically increase the bank's profitability`,
      `Asset reconstruction companies take over the bank's operations`,
    ],
    correct_index: 1,
    explanation: `The passage states that a high level of NPAs weakens a bank's finances because it earns no income from the non-performing loans while it still bears the cost of the funds that were lent out.`,
  },

  // --- Cloze Test ---
  {
    subject: 'english',
    topic: 'Cloze Test',
    difficulty: 'easy',
    question_text: `The bank has introduced a new scheme to _____ small businesses with low-interest loans.`,
    options: [`support`, `supporting`, `supported`, `supportive`],
    correct_index: 0,
    explanation: `After the infinitive marker "to", a verb must be in its base form, so "support" is correct; the other options are not valid verb forms in this position.`,
  },
  {
    subject: 'english',
    topic: 'Cloze Test',
    difficulty: 'medium',
    question_text: `Despite the economic slowdown, the company managed to post a _____ profit this quarter.`,
    options: [`negligible`, `substantial`, `deteriorating`, `declining`],
    correct_index: 1,
    explanation: `The word "despite" signals a positive contrast with the slowdown, and "managed to post" implies a notable success, so "substantial" (sizeable) fits best; the other options all carry a negative or weak connotation.`,
  },
  {
    subject: 'english',
    topic: 'Cloze Test',
    difficulty: 'hard',
    question_text: `The committee's recommendations were met with _____ from employees who feared the new policy would reduce their benefits.`,
    options: [`enthusiasm`, `resistance`, `indifference`, `gratitude`],
    correct_index: 1,
    explanation: `Since the employees "feared" the policy would reduce their benefits, their reaction would logically be opposition, so "resistance" is the only word consistent with that fear.`,
  },
  {
    subject: 'english',
    topic: 'Cloze Test',
    difficulty: 'medium',
    question_text: `The auditor pointed out several _____ in the company's financial statements that needed to be corrected before submission.`,
    options: [`achievements`, `discrepancies`, `strengths`, `opportunities`],
    correct_index: 1,
    explanation: `Something that "needed to be corrected" must be an error or inconsistency, which matches "discrepancies"; the other options describe positive aspects that would not need correction.`,
  },

  // --- Error Spotting ---
  {
    subject: 'english',
    topic: 'Error Spotting',
    difficulty: 'easy',
    question_text: `Identify the segment that contains a grammatical error. If there is no error, choose segment D.

He is (A) / one of the best (B) / player in the team (C) / this season. (D)`,
    options: [`A`, `B`, `C`, `D`],
    correct_index: 2,
    explanation: `The phrase "one of the best" must be followed by a plural noun, so it should read "players in the team", making segment C the error.`,
  },
  {
    subject: 'english',
    topic: 'Error Spotting',
    difficulty: 'medium',
    question_text: `Identify the segment that contains a grammatical error. If there is no error, choose segment D.

The new regulations, (A) / which were introduced last year, (B) / are intended (C) / to improve transparency in the banking sector and reduces fraud. (D)`,
    options: [`A`, `B`, `C`, `D`],
    correct_index: 3,
    explanation: `The two actions joined by "and" after "to" must stay parallel ("to improve... and reduce..."), so "reduces" is wrong and should be "reduce", making segment D the error.`,
  },
  {
    subject: 'english',
    topic: 'Error Spotting',
    difficulty: 'super_hard',
    question_text: `Identify the segment that contains a grammatical error. If there is no error, choose segment D.

The number of students who have enrolled for the banking exam coaching have increased significantly (A) / over the past few years (B) / according to the latest report (C) / published by the institute. (D)`,
    options: [`A`, `B`, `C`, `D`],
    correct_index: 0,
    explanation: `The subject of the main clause is "the number" (singular), not "students", so the verb must be "has increased" rather than "have increased"; the relative clause "who have enrolled" is correctly plural since it refers back to "students", but the main verb in segment A is wrong.`,
  },
  {
    subject: 'english',
    topic: 'Error Spotting',
    difficulty: 'hard',
    question_text: `Identify the segment that contains a grammatical error. If there is no error, choose segment D.

Each of the employees (A) / are required to submit (B) / their tax documents before the end of this month. (C) / No extensions will be granted. (D)`,
    options: [`A`, `B`, `C`, `D`],
    correct_index: 1,
    explanation: `"Each of" is followed by a singular verb, so it should be "is required to submit" rather than "are required to submit", making segment B the error.`,
  },

  // --- Para Jumbles ---
  {
    subject: 'english',
    topic: 'Para Jumbles',
    difficulty: 'easy',
    question_text: `Arrange the sentences P, Q, R and S in the correct logical order.

P. Finally, she received her degree after four years of hard work.
Q. Riya always dreamed of becoming a banker.
R. She then enrolled in a reputed college for a finance degree.
S. After completing school, she decided to pursue commerce.

Which is the correct sequence?`,
    options: [`Q-S-R-P`, `S-Q-R-P`, `Q-R-S-P`, `P-Q-S-R`],
    correct_index: 0,
    explanation: `The narrative moves from Riya's dream (Q), to her choice after school (S), to enrolling in college (R), and finally graduating (P), giving the order Q-S-R-P.`,
  },
  {
    subject: 'english',
    topic: 'Para Jumbles',
    difficulty: 'medium',
    question_text: `Arrange the sentences P, Q, R and S in the correct logical order.

P. As a result, more people began depositing their savings in banks rather than keeping cash at home.
Q. The government introduced a new insurance scheme for bank deposits in 1962.
R. This scheme guaranteed a certain amount of money to depositors in case a bank failed.
S. It aimed to build public trust in the banking system.

Which is the correct sequence?`,
    options: [`Q-R-S-P`, `Q-S-R-P`, `S-Q-R-P`, `Q-S-P-R`],
    correct_index: 1,
    explanation: `The scheme is introduced first (Q), its purpose is stated (S), then what it guaranteed (R), and finally the resulting effect on public behaviour (P), giving Q-S-R-P.`,
  },
  {
    subject: 'english',
    topic: 'Para Jumbles',
    difficulty: 'hard',
    question_text: `Arrange the sentences P, Q, R and S in the correct logical order.

P. However, excessive printing of money can lead to inflation if not managed carefully.
Q. Central banks control the money supply in an economy through various tools.
R. One such tool is open market operations, where the central bank buys or sells government securities.
S. Another method involves adjusting the reserve requirements for commercial banks.

Which is the correct sequence?`,
    options: [`Q-R-S-P`, `Q-S-R-P`, `R-Q-S-P`, `Q-R-P-S`],
    correct_index: 0,
    explanation: `The paragraph introduces the general idea (Q), then lists the tools one by one (R, then S), and ends with a cautionary note about the broader consequence (P), giving Q-R-S-P.`,
  },
  {
    subject: 'english',
    topic: 'Para Jumbles',
    difficulty: 'medium',
    question_text: `Arrange the sentences P, Q, R and S in the correct logical order.

P. This led to a significant increase in digital transactions across the country.
Q. The government launched a major initiative to promote digital payments in 2016.
R. Despite initial resistance, many small vendors gradually adopted digital payment methods.
S. The initiative included incentives for merchants to adopt digital payment systems.

Which is the correct sequence?`,
    options: [`Q-S-R-P`, `Q-R-S-P`, `S-Q-R-P`, `Q-S-P-R`],
    correct_index: 0,
    explanation: `The initiative is launched first (Q), its content is described (S), vendor adoption follows despite resistance (R), and the overall outcome is stated last (P), giving Q-S-R-P.`,
  },

  // --- Fill in the Blanks ---
  {
    subject: 'english',
    topic: 'Fill in the Blanks',
    difficulty: 'easy',
    question_text: `The new employee was praised for her _____ attitude towards completing tasks before deadlines.`,
    options: [`proactive`, `lazy`, `careless`, `indifferent`],
    correct_index: 0,
    explanation: `Completing tasks before deadlines reflects a forward-looking, take-initiative attitude, which matches "proactive"; the remaining options all describe a negative or passive attitude.`,
  },
  {
    subject: 'english',
    topic: 'Fill in the Blanks',
    difficulty: 'medium',
    question_text: `The bank manager was known for his _____ approach to customer complaints, always resolving them fairly and quickly.`,
    options: [`dismissive`, `equitable`, `hostile`, `negligent`],
    correct_index: 1,
    explanation: `"Resolving them fairly and quickly" matches "equitable" (fair and impartial); the other options all suggest the complaints were handled poorly, which contradicts the sentence.`,
  },
  {
    subject: 'english',
    topic: 'Fill in the Blanks',
    difficulty: 'super_hard',
    question_text: `Having weathered multiple economic downturns over the decades, the institution's resilience was often attributed to its _____ approach to risk management, which prioritized long-term stability over short-term gains.`,
    options: [`reckless`, `conservative`, `impulsive`, `erratic`],
    correct_index: 1,
    explanation: `Prioritising "long-term stability over short-term gains" describes a cautious, risk-averse strategy, which matches "conservative"; the other three options all describe high-risk behaviour, which contradicts the sentence.`,
  },
  {
    subject: 'english',
    topic: 'Fill in the Blanks',
    difficulty: 'hard',
    question_text: `Despite the regulator's repeated warnings, the firm continued its _____ lending practices, eventually leading to a sharp rise in bad loans.`,
    options: [`cautious`, `prudent`, `imprudent`, `conservative`],
    correct_index: 2,
    explanation: `Continuing a practice "despite warnings" that leads to "a sharp rise in bad loans" implies careless lending, which matches "imprudent"; the other options all describe careful lending, which would not cause bad loans to rise.`,
  },

  // ===================== MATHS =====================

  // --- Simplification ---
  {
    subject: 'maths',
    topic: 'Simplification',
    difficulty: 'easy',
    question_text: `Simplify: 15 + 25 × 2 − 10`,
    options: [`45`, `50`, `55`, `60`],
    correct_index: 2,
    explanation: `By the order of operations, multiplication is done first: 25 × 2 = 50, so the expression becomes 15 + 50 − 10 = 55.`,
  },
  {
    subject: 'maths',
    topic: 'Simplification',
    difficulty: 'medium',
    question_text: `Simplify: (12² − 8²) ÷ (12 − 8)`,
    options: [`16`, `18`, `20`, `22`],
    correct_index: 2,
    explanation: `Using the difference of squares, 12² − 8² = (12 − 8)(12 + 8), so dividing by (12 − 8) leaves (12 + 8) = 20.`,
  },
  {
    subject: 'maths',
    topic: 'Simplification',
    difficulty: 'super_hard',
    question_text: `Simplify: (3/5 of 2/3 of 450) − 40% of 250 + (15² ÷ 9)`,
    options: [`95`, `100`, `105`, `110`],
    correct_index: 2,
    explanation: `2/3 of 450 = 300, and 3/5 of 300 = 180; 40% of 250 = 100; 15² ÷ 9 = 225 ÷ 9 = 25. So the expression is 180 − 100 + 25 = 105.`,
  },
  {
    subject: 'maths',
    topic: 'Simplification',
    difficulty: 'hard',
    question_text: `Simplify: [(8 × 8 × 8) + (2 × 2 × 2)] ÷ (8 × 8 − 8 × 2 + 2 × 2)`,
    options: [`8`, `9`, `10`, `12`],
    correct_index: 2,
    explanation: `This matches the sum-of-cubes identity a³ + b³ = (a + b)(a² − ab + b²) with a = 8, b = 2, so the expression simplifies to (a + b) = 10.`,
  },

  // --- Percentage ---
  {
    subject: 'maths',
    topic: 'Percentage',
    difficulty: 'easy',
    question_text: `In an exam, a student scored 45 marks out of 60. What percentage did the student score?`,
    options: [`70%`, `72%`, `75%`, `80%`],
    correct_index: 2,
    explanation: `Percentage scored = (45/60) × 100 = 75%.`,
  },
  {
    subject: 'maths',
    topic: 'Percentage',
    difficulty: 'medium',
    question_text: `The price of an item is first increased by 20% and then decreased by 20%. What is the net percentage change in the price?`,
    options: [`No change`, `4% decrease`, `4% increase`, `20% decrease`],
    correct_index: 1,
    explanation: `For a successive increase and decrease of the same percentage a, the net change is always a decrease of a²/100 percent; here that is 20²/100 = 4%, so there is a net 4% decrease.`,
  },
  {
    subject: 'maths',
    topic: 'Percentage',
    difficulty: 'hard',
    question_text: `In an election between two candidates (with no invalid votes), the winner received 60% of the total votes cast and won by 4,800 votes. How many total votes were cast?`,
    options: [`20,000`, `22,000`, `24,000`, `26,000`],
    correct_index: 2,
    explanation: `The winner's margin is 60% − 40% = 20% of the total votes, which equals 4,800, so the total is 4,800 ÷ 0.20 = 24,000 votes.`,
  },
  {
    subject: 'maths',
    topic: 'Percentage',
    difficulty: 'medium',
    question_text: `A number is first increased by 25% and then the result is decreased by 20%. What is the final value as a percentage of the original number?`,
    options: [`90%`, `95%`, `100%`, `105%`],
    correct_index: 2,
    explanation: `The combined effect is a multiplier of 1.25 × 0.80 = 1.00, so the final value equals exactly 100% of the original number — there is no net change.`,
  },

  // --- Profit and Loss ---
  {
    subject: 'maths',
    topic: 'Profit and Loss',
    difficulty: 'easy',
    question_text: `A shopkeeper buys an article for ₹400 and sells it for ₹460. What is his profit percentage?`,
    options: [`10%`, `12%`, `15%`, `18%`],
    correct_index: 2,
    explanation: `Profit = ₹460 − ₹400 = ₹60, and profit % = (60/400) × 100 = 15%.`,
  },
  {
    subject: 'maths',
    topic: 'Profit and Loss',
    difficulty: 'medium',
    question_text: `A trader marks his goods 40% above the cost price but allows a discount of 10% on the marked price. What is his profit percentage?`,
    options: [`24%`, `26%`, `28%`, `30%`],
    correct_index: 1,
    explanation: `Taking cost price as 100, the marked price is 140; a 10% discount on 140 is 14, giving a selling price of 126, which is a profit of 26%.`,
  },
  {
    subject: 'maths',
    topic: 'Profit and Loss',
    difficulty: 'super_hard',
    question_text: `A man sells two articles, each for ₹2,400. On one he gains 20% and on the other he loses 20%. What is his overall gain or loss percentage on the whole transaction?`,
    options: [`No profit no loss`, `4% loss`, `4% profit`, `8% loss`],
    correct_index: 1,
    explanation: `Cost price of the first article = 2,400 ÷ 1.20 = 2,000 and of the second = 2,400 ÷ 0.80 = 3,000, so total cost = 5,000 against total sale of 4,800, a loss of 200, which is 4% of the total cost — whenever the selling prices are equal and the gain% equals the loss%, there is always a net loss of (x/10)% of that value.`,
  },
  {
    subject: 'maths',
    topic: 'Profit and Loss',
    difficulty: 'hard',
    question_text: `A retailer buys a washing machine at a discount of 20% on its marked price of ₹25,000 and spends ₹500 on transportation. He then sells it at a price that gives him a profit of 15% on his total cost. Find the selling price.`,
    options: [`₹22,500`, `₹23,075`, `₹23,575`, `₹24,500`],
    correct_index: 2,
    explanation: `The buying price is 25,000 × 0.80 = 20,000; adding ₹500 transportation gives a total cost of 20,500; a 15% profit on this gives a selling price of 20,500 × 1.15 = ₹23,575.`,
  },

  // --- Time and Work ---
  {
    subject: 'maths',
    topic: 'Time and Work',
    difficulty: 'easy',
    question_text: `A can complete a piece of work in 10 days and B can complete the same work in 15 days. If they work together, in how many days will the work be completed?`,
    options: [`5 days`, `6 days`, `7 days`, `8 days`],
    correct_index: 1,
    explanation: `A's rate is 1/10 and B's rate is 1/15 of the work per day; together their rate is 1/10 + 1/15 = 1/6, so they finish the work in 6 days.`,
  },
  {
    subject: 'maths',
    topic: 'Time and Work',
    difficulty: 'medium',
    question_text: `A and B together can finish a work in 12 days. A alone can finish it in 20 days. In how many days can B alone finish the work?`,
    options: [`24 days`, `28 days`, `30 days`, `36 days`],
    correct_index: 2,
    explanation: `B's rate = (1/12) − (1/20) = (5 − 3)/60 = 1/30 of the work per day, so B alone takes 30 days.`,
  },
  {
    subject: 'maths',
    topic: 'Time and Work',
    difficulty: 'hard',
    question_text: `12 men can complete a piece of work in 18 days. After 6 days of work, 4 more men join them. In how many more days will the remaining work be completed?`,
    options: [`6 days`, `8 days`, `9 days`, `10 days`],
    correct_index: 2,
    explanation: `Total work = 12 × 18 = 216 man-days; in 6 days, 12 men complete 72 man-days of work, leaving 144 man-days; with 16 men now working, the remaining time is 144 ÷ 16 = 9 days.`,
  },
  {
    subject: 'maths',
    topic: 'Time and Work',
    difficulty: 'medium',
    question_text: `A is twice as efficient as B. Together they complete a work in 12 days. In how many days can A alone complete the work?`,
    options: [`16 days`, `18 days`, `20 days`, `24 days`],
    correct_index: 1,
    explanation: `If B's rate is x, A's rate is 2x, so together they work at 3x = 1/12, giving x = 1/36; A's rate is 2x = 1/18, so A alone takes 18 days.`,
  },

  // --- Time Speed and Distance ---
  {
    subject: 'maths',
    topic: 'Time Speed and Distance',
    difficulty: 'easy',
    question_text: `A train travels at a speed of 60 km/h. How long will it take to cover 150 km?`,
    options: [`2 hours`, `2.5 hours`, `3 hours`, `3.5 hours`],
    correct_index: 1,
    explanation: `Time = Distance ÷ Speed = 150 ÷ 60 = 2.5 hours.`,
  },
  {
    subject: 'maths',
    topic: 'Time Speed and Distance',
    difficulty: 'medium',
    question_text: `A car covers a certain distance at 40 km/h and returns over the same distance at 60 km/h. What is the average speed for the entire journey?`,
    options: [`45 km/h`, `48 km/h`, `50 km/h`, `52 km/h`],
    correct_index: 1,
    explanation: `For an equal-distance round trip, average speed = (2 × x × y) / (x + y) = (2 × 40 × 60) / 100 = 48 km/h; note this is not the simple average of the two speeds.`,
  },
  {
    subject: 'maths',
    topic: 'Time Speed and Distance',
    difficulty: 'super_hard',
    question_text: `Two trains, 110 m and 90 m long, run on parallel tracks. When running in the same direction, the faster train passes the slower one in 60 seconds, and when running in opposite directions, they cross each other in 6 seconds. Find the speed of the faster train.`,
    options: [`54 km/h`, `60 km/h`, `66 km/h`, `72 km/h`],
    correct_index: 2,
    explanation: `The combined length is 200 m. Same direction gives (u − v) = 200/60 m/s and opposite directions give (u + v) = 200/6 m/s; adding these equations gives 2u = 110/3, so u = 55/3 m/s, which converts to 55/3 × 18/5 = 66 km/h for the faster train.`,
  },
  {
    subject: 'maths',
    topic: 'Time Speed and Distance',
    difficulty: 'hard',
    question_text: `A boat travels 36 km downstream in 2 hours and returns upstream over the same distance in 3 hours. What is the speed of the boat in still water?`,
    options: [`12 km/h`, `15 km/h`, `18 km/h`, `21 km/h`],
    correct_index: 1,
    explanation: `Downstream speed = 36/2 = 18 km/h and upstream speed = 36/3 = 12 km/h; the speed in still water is the average of these two, (18 + 12)/2 = 15 km/h.`,
  },

  // --- Averages ---
  {
    subject: 'maths',
    topic: 'Averages',
    difficulty: 'easy',
    question_text: `Find the average of the first five multiples of 6.`,
    options: [`15`, `16`, `18`, `20`],
    correct_index: 2,
    explanation: `The first five multiples of 6 are 6, 12, 18, 24, 30, which sum to 90; their average is 90 ÷ 5 = 18.`,
  },
  {
    subject: 'maths',
    topic: 'Averages',
    difficulty: 'medium',
    question_text: `The average age of a class of 30 students is 15 years. If the teacher's age is included, the average increases by 1 year. What is the teacher's age?`,
    options: [`40`, `43`, `46`, `50`],
    correct_index: 2,
    explanation: `Total age of students = 30 × 15 = 450; with the teacher included, there are 31 people with average 16, giving a new total of 31 × 16 = 496, so the teacher's age is 496 − 450 = 46.`,
  },
  {
    subject: 'maths',
    topic: 'Averages',
    difficulty: 'hard',
    question_text: `The average marks of 40 students in a class was calculated as 72. Later it was found that one student's marks were wrongly recorded as 48 instead of 84. What is the correct average?`,
    options: [`72.6`, `72.9`, `73.2`, `73.5`],
    correct_index: 1,
    explanation: `The recorded total was understated by 84 − 48 = 36, so the correct total is (40 × 72) + 36 = 2,916, giving a correct average of 2,916 ÷ 40 = 72.9.`,
  },
  {
    subject: 'maths',
    topic: 'Averages',
    difficulty: 'medium',
    question_text: `The average of 7 consecutive even numbers is 24. Find the largest number among them.`,
    options: [`28`, `30`, `32`, `34`],
    correct_index: 1,
    explanation: `For 7 consecutive even numbers, the average equals the middle (4th) term, so the numbers are 18, 20, 22, 24, 26, 28, 30, making the largest number 30.`,
  },

  // --- Ratio and Proportion ---
  {
    subject: 'maths',
    topic: 'Ratio and Proportion',
    difficulty: 'easy',
    question_text: `Two numbers are in the ratio 3:5. If their sum is 64, find the larger number.`,
    options: [`24`, `32`, `40`, `48`],
    correct_index: 2,
    explanation: `Let the numbers be 3x and 5x; then 8x = 64, so x = 8, and the larger number is 5x = 40.`,
  },
  {
    subject: 'maths',
    topic: 'Ratio and Proportion',
    difficulty: 'medium',
    question_text: `The present ages of A and B are in the ratio 4:5. After 8 years, the ratio of their ages becomes 6:7. Find A's present age.`,
    options: [`12 years`, `16 years`, `20 years`, `24 years`],
    correct_index: 1,
    explanation: `Let their ages be 4x and 5x; then (4x + 8)/(5x + 8) = 6/7, which gives 28x + 56 = 30x + 48, so x = 4, and A's present age is 4x = 16 years.`,
  },
  {
    subject: 'maths',
    topic: 'Ratio and Proportion',
    difficulty: 'super_hard',
    question_text: `₹11,800 is divided among A, B and C such that A's share : B's share = 3:4 and B's share : C's share = 5:6. Find C's share.`,
    options: [`₹4,000`, `₹4,400`, `₹4,800`, `₹5,200`],
    correct_index: 2,
    explanation: `Making B's term equal in both ratios, A:B = 3:4 = 15:20 and B:C = 5:6 = 20:24, giving the combined ratio A:B:C = 15:20:24, which sums to 59 parts; each part is 11,800 ÷ 59 = 200, so C's share is 24 × 200 = ₹4,800.`,
  },
  {
    subject: 'maths',
    topic: 'Ratio and Proportion',
    difficulty: 'hard',
    question_text: `If x : y = 5 : 3, find the value of (3x + 5y) : (5x − 3y).`,
    options: [`15:8`, `8:5`, `5:3`, `16:9`],
    correct_index: 0,
    explanation: `Let x = 5k and y = 3k; then 3x + 5y = 15k + 15k = 30k and 5x − 3y = 25k − 9k = 16k, so the ratio is 30k:16k, which simplifies to 15:8.`,
  },

  // --- Data Interpretation ---
  {
    subject: 'maths',
    topic: 'Data Interpretation',
    difficulty: 'easy',
    question_text: `In a survey of 500 employees, 60% said they preferred working from home. How many employees preferred working from home?`,
    options: [`250`, `280`, `300`, `320`],
    correct_index: 2,
    explanation: `60% of 500 = 0.60 × 500 = 300 employees.`,
  },
  {
    subject: 'maths',
    topic: 'Data Interpretation',
    difficulty: 'medium',
    question_text: `The number of books sold by a store over four days was: Monday — 120, Tuesday — 150, Wednesday — 90, Thursday — 140. What was the average number of books sold per day?`,
    options: [`115`, `120`, `125`, `130`],
    correct_index: 2,
    explanation: `The total sold is 120 + 150 + 90 + 140 = 500 books, and the average over 4 days is 500 ÷ 4 = 125.`,
  },
  {
    subject: 'maths',
    topic: 'Data Interpretation',
    difficulty: 'hard',
    question_text: `A company's annual expenses are distributed as: Salaries 40%, Rent 15%, Marketing 20%, Utilities 10%, and the remaining amount on Miscellaneous. If the total annual expense is ₹50,00,000, how much more is spent on Salaries than on Miscellaneous?`,
    options: [`₹10,00,000`, `₹11,50,000`, `₹12,50,000`, `₹13,00,000`],
    correct_index: 2,
    explanation: `Miscellaneous accounts for 100% − (40+15+20+10)% = 15%; Salaries = 40% of 50,00,000 = 20,00,000 and Miscellaneous = 15% of 50,00,000 = 7,50,000, so the difference is ₹12,50,000.`,
  },
  {
    subject: 'maths',
    topic: 'Data Interpretation',
    difficulty: 'medium',
    question_text: `In a class of 80 students, the ratio of students who passed in Maths to those who failed is 7:1. How many students failed?`,
    options: [`8`, `10`, `12`, `14`],
    correct_index: 1,
    explanation: `The ratio 7:1 has 8 total parts corresponding to 80 students, so each part is 10 students, meaning the 1 part that failed is 10 students.`,
  },

  // ===================== REASONING =====================

  // --- Syllogism ---
  {
    subject: 'reasoning',
    topic: 'Syllogism',
    difficulty: 'easy',
    question_text: `Statements: All cats are dogs. All dogs are birds.
Conclusions: I. All cats are birds. II. All birds are cats.

Which of the conclusions logically follow(s) from the statements?`,
    options: [`Only conclusion I follows`, `Only conclusion II follows`, `Both conclusions follow`, `Neither conclusion follows`],
    correct_index: 0,
    explanation: `Since all cats are dogs and all dogs are birds, it necessarily follows that all cats are birds (I); however, the statements do not establish that every bird is a cat, so II does not follow.`,
  },
  {
    subject: 'reasoning',
    topic: 'Syllogism',
    difficulty: 'medium',
    question_text: `Statements: Some pens are books. All books are tables.
Conclusions: I. Some pens are tables. II. Some tables are pens.

Which of the conclusions logically follow(s) from the statements?`,
    options: [`Only I follows`, `Only II follows`, `Both I and II follow`, `Neither follows`],
    correct_index: 2,
    explanation: `Since some pens are books and all books are tables, those pens must also be tables, so "some pens are tables" (I) follows; and since "some X are Y" always implies "some Y are X" (the overlap is mutual), "some tables are pens" (II) follows as well.`,
  },
  {
    subject: 'reasoning',
    topic: 'Syllogism',
    difficulty: 'super_hard',
    question_text: `Statements: All pens are books. No book is a table. Some tables are chairs.
Conclusions: I. No pen is a table. II. Some chairs are not books. III. Some tables are not pens.

Which of the conclusions logically follow(s) from the statements?`,
    options: [`Only I and II follow`, `Only I and III follow`, `All I, II and III follow`, `None of the conclusions follow`],
    correct_index: 2,
    explanation: `Since pens are a subset of books and no book is a table, no pen can be a table (I); the tables that are also chairs cannot be books (since no book is a table), so those chairs are not books (II); and by the same reasoning those tables cannot be pens either, so some tables are not pens (III) — all three conclusions hold.`,
  },
  {
    subject: 'reasoning',
    topic: 'Syllogism',
    difficulty: 'hard',
    question_text: `Statements: All rivers are lakes. All lakes are oceans. No ocean is a sea.
Conclusions: I. No river is a sea. II. No lake is a sea. III. Some seas are rivers.

Which of the conclusions logically follow(s) from the statements?`,
    options: [`Only I and II follow`, `Only I and III follow`, `All I, II and III follow`, `None follows`],
    correct_index: 0,
    explanation: `Since lakes are a subset of oceans and no ocean is a sea, no lake can be a sea (II); since rivers are a subset of lakes, no river can be a sea either (I); conclusion III directly contradicts the already-proven fact that no river is a sea, so it cannot follow.`,
  },

  // --- Coding-Decoding ---
  {
    subject: 'reasoning',
    topic: 'Coding-Decoding',
    difficulty: 'easy',
    question_text: `In a certain code, 'BOOK' is written as 'CPPL'. How will 'PAGE' be written in that code?`,
    options: [`QBGF`, `PBHF`, `QBHF`, `QCHF`],
    correct_index: 2,
    explanation: `Each letter in the code is shifted one place forward in the alphabet (B→C, O→P, O→P, K→L), so applying the same shift to PAGE gives Q-B-H-F, i.e. QBHF.`,
  },
  {
    subject: 'reasoning',
    topic: 'Coding-Decoding',
    difficulty: 'medium',
    question_text: `In a certain code language, 'TIGER' is written as 'UJHFS' and 'LION' is written as 'MJPO'. What is the code for 'MOUSE'?`,
    options: [`NPVTF`, `NPUTF`, `MPVTF`, `NPVTG`],
    correct_index: 0,
    explanation: `Both given examples show each letter shifted one place forward in the alphabet (T→U, I→J, and so on), so applying the same rule to MOUSE gives N-P-V-T-F, i.e. NPVTF.`,
  },
  {
    subject: 'reasoning',
    topic: 'Coding-Decoding',
    difficulty: 'hard',
    question_text: `In a certain code, 'FLOWER' is written as 'EKNVDQ' and 'GARDEN' is written as 'FZQCDM'. What is the code for 'PENCIL'?`,
    options: [`OEMBHK`, `OCMBHK`, `ODNBHK`, `ODMBHK`],
    correct_index: 3,
    explanation: `Both examples shift every letter one place backward in the alphabet (with A wrapping to Z, as seen in G→F and A→Z), so applying the same shift to PENCIL gives O-D-M-B-H-K, i.e. ODMBHK.`,
  },
  {
    subject: 'reasoning',
    topic: 'Coding-Decoding',
    difficulty: 'medium',
    question_text: `In a code language, 'CAT' is written as '3-1-20' and 'DOG' is written as '4-15-7'. What is the code for 'BAT'?`,
    options: [`1-2-20`, `2-1-20`, `2-2-20`, `2-1-19`],
    correct_index: 1,
    explanation: `Each number represents the letter's position in the alphabet (C=3, A=1, T=20, and so on), so B-A-T is coded as 2-1-20.`,
  },

  // --- Blood Relations ---
  {
    subject: 'reasoning',
    topic: 'Blood Relations',
    difficulty: 'easy',
    question_text: `Pointing to a man, a woman says, "He is the son of my mother." How is the woman related to the man?`,
    options: [`Mother`, `Sister`, `Daughter`, `Aunt`],
    correct_index: 1,
    explanation: `The son of the woman's mother is her brother, so the woman is the man's sister.`,
  },
  {
    subject: 'reasoning',
    topic: 'Blood Relations',
    difficulty: 'medium',
    question_text: `A is B's brother. B is C's sister. C is D's father. How is A related to D?`,
    options: [`Father`, `Uncle`, `Grandfather`, `Brother`],
    correct_index: 1,
    explanation: `Since B is C's sister, B and C are siblings; since A is B's brother, A is also C's sibling (brother); as C is D's father, A, being C's brother, is D's uncle.`,
  },
  {
    subject: 'reasoning',
    topic: 'Blood Relations',
    difficulty: 'hard',
    question_text: `Introducing a woman, a man said, "Her husband is the only son of my mother." How is the man related to the woman?`,
    options: [`Son`, `Father`, `Husband`, `Brother`],
    correct_index: 2,
    explanation: `"The only son of my mother" refers to the man himself, so the woman's husband is the man speaking, which makes the man her husband.`,
  },
  {
    subject: 'reasoning',
    topic: 'Blood Relations',
    difficulty: 'medium',
    question_text: `Looking at a photograph, Raj said, "She is the daughter of my grandfather's only child." Who is the girl in the photograph to Raj?`,
    options: [`Mother`, `Sister`, `Daughter`, `Cousin`],
    correct_index: 1,
    explanation: `Raj's grandfather's only child must be Raj's own parent, so the daughter of that parent is Raj's sister.`,
  },

  // --- Seating Arrangement ---
  {
    subject: 'reasoning',
    topic: 'Seating Arrangement',
    difficulty: 'easy',
    question_text: `Five friends A, B, C, D and E are sitting in a row facing north. B is sitting to the immediate right of A. C is sitting to the immediate right of B. D is sitting to the immediate left of A. E is sitting at the right end of the row. Who is sitting in the middle of the row?`,
    options: [`A`, `B`, `C`, `D`],
    correct_index: 1,
    explanation: `The clues fix the order D-A-B-C from left to right, and since E is at the right end, the full row is D, A, B, C, E — making B the one sitting in the middle (3rd position).`,
  },
  {
    subject: 'reasoning',
    topic: 'Seating Arrangement',
    difficulty: 'medium',
    question_text: `Six friends P, Q, R, S, T and U sit around a circular table facing the center. R is immediately to the right of P. U is second to the right of P. Q is third to the right of P. S is immediately to the right of Q. T is immediately to the right of S. Who sits to the immediate left of P?`,
    options: [`Q`, `S`, `T`, `U`],
    correct_index: 2,
    explanation: `Placing P, R, U, Q, S, T consecutively to the right of P around the table (in that clockwise order) wraps back around so that T, the last person placed, ends up sitting immediately to the left of P.`,
  },
  {
    subject: 'reasoning',
    topic: 'Seating Arrangement',
    difficulty: 'super_hard',
    question_text: `Six people A, B, C, D, E and F sit around a circular table, facing the center or facing outside alternately. A faces the center. B sits immediately to the right of A and faces outside. C sits second to the right of A and faces the center. D sits immediately to the right of C and faces outside. E sits immediately to the right of D and faces the center. F sits immediately to the right of E and faces outside. Who sits second to the left of D?`,
    options: [`A`, `B`, `C`, `F`],
    correct_index: 1,
    explanation: `Working clockwise from A, the seating order is A, B, C, D, E, F; moving two seats to the left (counter-clockwise) of D lands on B, so B sits second to the left of D.`,
  },
  {
    subject: 'reasoning',
    topic: 'Seating Arrangement',
    difficulty: 'hard',
    question_text: `Five people M, N, O, P and Q sit in a row facing north, not necessarily in that order. O sits second to the right of M. N sits immediately to the left of O. P sits at one of the extreme ends of the row. Q sits immediately to the right of P. Who sits exactly in the middle of the row?`,
    options: [`M`, `N`, `O`, `P`],
    correct_index: 0,
    explanation: `M, N, O must occupy three consecutive seats in that order; testing the only arrangement where the remaining two seats can validly fit "P at an extreme end with Q immediately to its right" places M, N, O at positions 3, 4, 5, with P and Q at positions 1 and 2 — so M, at position 3, is in the exact middle of the row.`,
  },

  // --- Puzzles ---
  {
    subject: 'reasoning',
    topic: 'Puzzles',
    difficulty: 'easy',
    question_text: `Find the next number in the series: 2, 4, 8, 16, ?`,
    options: [`24`, `28`, `30`, `32`],
    correct_index: 3,
    explanation: `Each term is double the previous term, so after 16 the next term is 16 × 2 = 32.`,
  },
  {
    subject: 'reasoning',
    topic: 'Puzzles',
    difficulty: 'medium',
    question_text: `Find the missing number in the series: 5, 11, 23, 47, ?`,
    options: [`95`, `90`, `93`, `97`],
    correct_index: 0,
    explanation: `Each term follows the rule "multiply by 2 and add 1" (5×2+1=11, 11×2+1=23, 23×2+1=47), so the next term is 47×2+1 = 95.`,
  },
  {
    subject: 'reasoning',
    topic: 'Puzzles',
    difficulty: 'hard',
    question_text: `In a certain code, 'TABLE' is written as 80 and 'CHAIR' is written as 78. How will 'MIRROR' be written in that code?`,
    options: [`178`, `180`, `182`, `184`],
    correct_index: 2,
    explanation: `Each word's code is twice the sum of the alphabetical positions of its letters (TABLE: 20+1+2+12+5=40, doubled is 80; CHAIR: 3+8+1+9+18=39, doubled is 78); for MIRROR, the position sum is 13+9+18+18+15+18=91, which doubled gives 182.`,
  },
  {
    subject: 'reasoning',
    topic: 'Puzzles',
    difficulty: 'medium',
    question_text: `Find the odd one out: 8, 27, 64, 100, 125`,
    options: [`100`, `27`, `64`, `125`],
    correct_index: 0,
    explanation: `8, 27, 64 and 125 are perfect cubes (2³, 3³, 4³, 5³), but 100 is not a perfect cube, making it the odd one out.`,
  },

  // --- Inequalities ---
  {
    subject: 'reasoning',
    topic: 'Inequalities',
    difficulty: 'easy',
    question_text: `Statements: A > B, B > C, C > D.
Conclusions: I. A > D. II. B > D.

Which conclusion(s) follow?`,
    options: [`Only I follows`, `Only II follows`, `Both I and II follow`, `Neither follows`],
    correct_index: 2,
    explanation: `Since A > B > C > D, chaining the inequalities directly gives both A > D (I) and B > D (II).`,
  },
  {
    subject: 'reasoning',
    topic: 'Inequalities',
    difficulty: 'medium',
    question_text: `Statements: P ≥ Q, Q ≥ R, R ≥ S.
Conclusions: I. P > S. II. P ≥ S.

Which conclusion(s) follow?`,
    options: [`Only I follows`, `Only II follows`, `Both follow`, `Neither follows`],
    correct_index: 1,
    explanation: `Chaining the three "≥" relations always guarantees P ≥ S (II); however, since every relation could be an equality (e.g. P=Q=R=S), P is not guaranteed to be strictly greater than S, so I does not necessarily follow.`,
  },
  {
    subject: 'reasoning',
    topic: 'Inequalities',
    difficulty: 'super_hard',
    question_text: `Statements: A > B ≥ C > D = E ≤ F.
Conclusions: I. A > E. II. B > D. III. C ≥ F.

Which conclusion(s) follow?`,
    options: [`Only I and II follow`, `Only I and III follow`, `Only II and III follow`, `All I, II and III follow`],
    correct_index: 0,
    explanation: `A > B ≥ C gives A > C, and C > D gives A > D, and since D = E, A > E follows (I); B ≥ C > D gives B > D regardless of whether B equals C (II); but C > D = E ≤ F places no upper bound on F relative to C — for instance C=6, D=E=5, F=100 satisfies every statement while C is less than F, so III does not necessarily follow.`,
  },
  {
    subject: 'reasoning',
    topic: 'Inequalities',
    difficulty: 'hard',
    question_text: `Statements: X < Y, Y ≤ Z, Z < W.
Conclusions: I. X < W. II. Y < W. III. X < Z.

Which conclusion(s) follow?`,
    options: [`Only I and II follow`, `Only I and III follow`, `Only II and III follow`, `All I, II and III follow`],
    correct_index: 3,
    explanation: `X < Y ≤ Z gives X < Z (III), and combined with Z < W gives X < W (I); separately, Y ≤ Z < W guarantees Y < W regardless of whether Y equals Z (II) — so all three conclusions follow.`,
  },

  // --- Direction Sense ---
  {
    subject: 'reasoning',
    topic: 'Direction Sense',
    difficulty: 'easy',
    question_text: `Ravi walks 5 km towards north, then turns right and walks 3 km. In which direction is he now facing?`,
    options: [`West`, `East`, `North`, `South`],
    correct_index: 1,
    explanation: `Facing north and turning right makes him face east, so after walking the additional 3 km he is facing east.`,
  },
  {
    subject: 'reasoning',
    topic: 'Direction Sense',
    difficulty: 'medium',
    question_text: `A man walks 10 km towards east, then turns left and walks 10 km, then turns left again and walks 10 km. How far is he from his starting point, and in which direction?`,
    options: [`10 km, East`, `20 km, North`, `10 km, North`, `14.14 km, North-East`],
    correct_index: 2,
    explanation: `Starting at the origin, he moves to (10, 0) going east, then to (10, 10) going north (left turn from east), then to (0, 10) going west (left turn from north); his final position is 10 km due north of the start.`,
  },
  {
    subject: 'reasoning',
    topic: 'Direction Sense',
    difficulty: 'super_hard',
    question_text: `Starting from point A, a man walks 8 km towards south to reach point B. From B, he walks 6 km towards east to reach point C. From C, he walks 16 km towards north to reach point D. From D, he walks 6 km towards west to reach point E. What is the distance and direction of point E with respect to point A?`,
    options: [`8 km, North`, `6 km, North`, `8 km, South`, `10 km, North-East`],
    correct_index: 0,
    explanation: `Taking A as (0,0): B=(0,−8) after moving south, C=(6,−8) after moving east, D=(6,8) after moving 16 km north, and E=(0,8) after moving 6 km west, which is exactly 8 km due north of A.`,
  },
  {
    subject: 'reasoning',
    topic: 'Direction Sense',
    difficulty: 'hard',
    question_text: `Point P is 10 m to the north of point Q. Point R is 10 m to the east of point P. Point S is 10 m to the south of point R. What is the direction of point S with respect to point Q, and what is the distance between them?`,
    options: [`10 m, East`, `10 m, North`, `14.14 m, North-East`, `20 m, East`],
    correct_index: 0,
    explanation: `Taking Q as (0,0): P=(0,10), R=(10,10), and S=(10,0) after moving 10 m south from R, which places S exactly 10 m due east of Q.`,
  },

  // ===================== GENERAL AWARENESS =====================

  // --- Banking Awareness ---
  {
    subject: 'ga',
    topic: 'Banking Awareness',
    difficulty: 'easy',
    question_text: `Which organization acts as the central bank of India and is responsible for regulating the issue of currency notes?`,
    options: [`State Bank of India`, `Reserve Bank of India`, `NABARD`, `SEBI`],
    correct_index: 1,
    explanation: `The Reserve Bank of India (RBI), established in 1935, is India's central bank and has the sole authority to issue currency notes (apart from one-rupee notes and coins, which are issued by the Government of India).`,
  },
  {
    subject: 'ga',
    topic: 'Banking Awareness',
    difficulty: 'medium',
    question_text: `What is the term used for the interest rate at which the Reserve Bank of India lends short-term funds to commercial banks against government securities?`,
    options: [`Reverse Repo Rate`, `Bank Rate`, `Repo Rate`, `Cash Reserve Ratio`],
    correct_index: 2,
    explanation: `The Repo Rate is the rate at which the RBI lends short-term funds to commercial banks against government securities, and it is the RBI's main tool for signalling its monetary policy stance.`,
  },
  {
    subject: 'ga',
    topic: 'Banking Awareness',
    difficulty: 'super_hard',
    question_text: `Which of the following correctly describes the "Cash Reserve Ratio" (CRR) as used by the Reserve Bank of India in its monetary policy framework?`,
    options: [
      `The percentage of a bank's total deposits that it must maintain as liquid assets like cash, gold, or government securities, held by the bank itself`,
      `The percentage of a bank's net demand and time liabilities that it must keep as cash reserves with the Reserve Bank of India, earning no interest`,
      `The rate at which banks lend money to each other in the short-term money market`,
      `The minimum percentage of a loan amount that a borrower must pay upfront before availing a loan`,
    ],
    correct_index: 1,
    explanation: `CRR is the portion of a bank's net demand and time liabilities that must be kept as a non-interest-bearing cash reserve with the RBI itself; the first option actually describes the Statutory Liquidity Ratio (SLR), a commonly confused but distinct concept, since SLR assets are held by the bank, not the RBI.`,
  },
  {
    subject: 'ga',
    topic: 'Banking Awareness',
    difficulty: 'hard',
    question_text: `In the context of Indian banking, what does "NPA" stand for, and which of the following best describes it?`,
    options: [
      `Net Profit Account — an account showing a bank's net annual profit`,
      `Non-Performing Asset — a loan or advance for which the principal or interest payment has remained overdue for a specified period`,
      `National Payment Authority — the regulatory body overseeing digital payments in India`,
      `Negotiable Promissory Asset — a financial instrument used in interbank lending`,
    ],
    correct_index: 1,
    explanation: `NPA stands for Non-Performing Asset, which refers to a loan or advance on which the borrower has stopped repaying principal or interest for a specified period, typically 90 days.`,
  },

  // --- Static GK ---
  {
    subject: 'ga',
    topic: 'Static GK',
    difficulty: 'easy',
    question_text: `Which city is home to the headquarters of the Reserve Bank of India?`,
    options: [`New Delhi`, `Mumbai`, `Kolkata`, `Chennai`],
    correct_index: 1,
    explanation: `The Reserve Bank of India's central office has been located in Mumbai since 1937.`,
  },
  {
    subject: 'ga',
    topic: 'Static GK',
    difficulty: 'medium',
    question_text: `In which year was the State Bank of India (SBI) established, as the successor to the Imperial Bank of India?`,
    options: [`1935`, `1949`, `1955`, `1969`],
    correct_index: 2,
    explanation: `The State Bank of India Act of 1955 converted the Imperial Bank of India into the State Bank of India, which began operating under its new name on 1 July 1955.`,
  },
  {
    subject: 'ga',
    topic: 'Static GK',
    difficulty: 'hard',
    question_text: `The symbol for the Indian Rupee (₹) was officially adopted by the Government of India in which year?`,
    options: [`2005`, `2008`, `2010`, `2013`],
    correct_index: 2,
    explanation: `The ₹ symbol, designed by D. Udaya Kumar and based on a combination of the Devanagari letter "र" and the Latin letter "R", was officially adopted in 2010.`,
  },
  {
    subject: 'ga',
    topic: 'Static GK',
    difficulty: 'medium',
    question_text: `How many major commercial banks were nationalized in India in 1969?`,
    options: [`10`, `14`, `20`, `6`],
    correct_index: 1,
    explanation: `14 major commercial banks were nationalized in India on 19 July 1969; a further 6 banks were nationalized in 1980, bringing the total to 20.`,
  },

  // --- Financial Awareness ---
  {
    subject: 'ga',
    topic: 'Financial Awareness',
    difficulty: 'easy',
    question_text: `Which regulatory body is responsible for regulating the securities market in India?`,
    options: [`RBI`, `IRDAI`, `SEBI`, `PFRDA`],
    correct_index: 2,
    explanation: `The Securities and Exchange Board of India (SEBI) is the regulatory authority responsible for overseeing the securities and capital markets in India.`,
  },
  {
    subject: 'ga',
    topic: 'Financial Awareness',
    difficulty: 'medium',
    question_text: `What is the full form of "IMPS", a popular instant interbank electronic fund transfer system in India?`,
    options: [`Immediate Payment Service`, `Interbank Mobile Payment System`, `Integrated Money Processing Service`, `Instant Monetary Payment Solution`],
    correct_index: 0,
    explanation: `IMPS stands for Immediate Payment Service, an instant, round-the-clock interbank electronic fund transfer system operated by the National Payments Corporation of India.`,
  },
  {
    subject: 'ga',
    topic: 'Financial Awareness',
    difficulty: 'super_hard',
    question_text: `Which of the following statements correctly distinguishes NEFT from RTGS as electronic fund transfer systems in India?`,
    options: [
      `NEFT processes transactions on a real-time gross basis with no minimum transaction limit, while RTGS is batch-based and typically used for amounts above ₹2 lakh`,
      `RTGS settles transactions individually and in real time, typically used for high-value transactions with a minimum of ₹2 lakh, while NEFT settles transactions in batches at fixed intervals with no minimum limit`,
      `Both NEFT and RTGS have an identical minimum transaction limit of ₹2 lakh and settle transactions in real time`,
      `NEFT is used exclusively for government transactions, while RTGS is used only by private banks`,
    ],
    correct_index: 1,
    explanation: `RTGS (Real Time Gross Settlement) settles each transaction individually and immediately, and is meant for high-value transfers with a traditional minimum of ₹2 lakh, whereas NEFT (National Electronic Funds Transfer) settles transactions in batches at fixed intervals and has no minimum transaction limit.`,
  },
  {
    subject: 'ga',
    topic: 'Financial Awareness',
    difficulty: 'hard',
    question_text: `Which of the following best describes "SLR" (Statutory Liquidity Ratio) as applicable to banks in India?`,
    options: [
      `The portion of deposits banks must keep as cash reserves with the RBI`,
      `The percentage of net demand and time liabilities that banks must maintain in the form of liquid assets like cash, gold, or approved government securities, held by the bank itself`,
      `The interest rate at which the RBI lends to banks against government securities`,
      `The ratio of a bank's non-performing assets to its total advances`,
    ],
    correct_index: 1,
    explanation: `SLR requires banks to maintain a specified percentage of their net demand and time liabilities in liquid assets such as cash, gold, or approved government securities, which — unlike CRR — are held by the bank itself rather than deposited with the RBI.`,
  },

  // --- Computer Knowledge ---
  {
    subject: 'ga',
    topic: 'Computer Knowledge',
    difficulty: 'easy',
    question_text: `What does "RAM" stand for in computer terminology?`,
    options: [`Random Access Memory`, `Read Access Memory`, `Rapid Access Module`, `Random Allocation Memory`],
    correct_index: 0,
    explanation: `RAM stands for Random Access Memory, a type of volatile memory used by computers to store data that is being actively used or processed.`,
  },
  {
    subject: 'ga',
    topic: 'Computer Knowledge',
    difficulty: 'medium',
    question_text: `Which of the following is an example of an operating system?`,
    options: [`Microsoft Word`, `Windows`, `Google Chrome`, `MS Excel`],
    correct_index: 1,
    explanation: `Windows is an operating system that manages computer hardware and software resources, while Microsoft Word, MS Excel, and Google Chrome are application programs that run on top of an operating system.`,
  },
  {
    subject: 'ga',
    topic: 'Computer Knowledge',
    difficulty: 'hard',
    question_text: `In the context of computer networking, what is the primary function of a "firewall"?`,
    options: [
      `To increase internet speed`,
      `To monitor and control incoming and outgoing network traffic based on security rules`,
      `To store large amounts of data permanently`,
      `To convert analog signals to digital signals`,
    ],
    correct_index: 1,
    explanation: `A firewall is a network security system that monitors and controls incoming and outgoing traffic based on a defined set of security rules, acting as a barrier between trusted and untrusted networks.`,
  },
  {
    subject: 'ga',
    topic: 'Computer Knowledge',
    difficulty: 'medium',
    question_text: `Which shortcut key combination is commonly used to copy selected text or files in Windows?`,
    options: [`Ctrl + V`, `Ctrl + X`, `Ctrl + C`, `Ctrl + Z`],
    correct_index: 2,
    explanation: `Ctrl + C is the standard Windows shortcut for copying selected text or files, while Ctrl + V pastes, Ctrl + X cuts, and Ctrl + Z undoes the last action.`,
  },

  // ===================== IT OFFICER (Professional Knowledge) =====================

  // --- Number Systems, Boolean Algebra & Digital Logic ---
  {
    subject: 'it_officer',
    topic: 'Number Systems, Boolean Algebra & Digital Logic',
    difficulty: 'easy',
    question_text: `What is the binary equivalent of decimal 25?`,
    options: [`11001`, `11010`, `10101`, `11100`],
    correct_index: 0,
    explanation: `25 = 16 + 8 + 1 = 11001 in binary.`,
  },
  {
    subject: 'it_officer',
    topic: 'Number Systems, Boolean Algebra & Digital Logic',
    difficulty: 'easy',
    question_text: `In Boolean algebra, what is the result of 1 AND 0?`,
    options: [`0`, `1`, `Undefined`, `Depends on context`],
    correct_index: 0,
    explanation: `The AND operation returns 1 only when both inputs are 1; here one input is 0, so the result is 0.`,
  },
  {
    subject: 'it_officer',
    topic: 'Number Systems, Boolean Algebra & Digital Logic',
    difficulty: 'medium',
    question_text: `How many 2-input NAND gates are minimally required to implement a single 2-input XOR gate?`,
    options: [`2`, `3`, `4`, `5`],
    correct_index: 2,
    explanation: `A 2-input XOR gate can be built using exactly 4 NAND gates — a classic result since NAND is a universal gate.`,
  },
  {
    subject: 'it_officer',
    topic: 'Number Systems, Boolean Algebra & Digital Logic',
    difficulty: 'medium',
    question_text: `What is the 8-bit 2's complement representation of -5?`,
    options: [`11111011`, `11111010`, `00000101`, `11111101`],
    correct_index: 0,
    explanation: `5 = 00000101. Invert all bits (1's complement) = 11111010, then add 1 to get the 2's complement: 11111011.`,
  },
  {
    subject: 'it_officer',
    topic: 'Number Systems, Boolean Algebra & Digital Logic',
    difficulty: 'hard',
    question_text: `Using Boolean algebra identities, simplify the expression A + A'B.`,
    options: [`A + B`, `A . B`, `A'B`, `A`],
    correct_index: 0,
    explanation: `A + A'B = (A + A')(A + B) by distribution, and since A + A' = 1, this reduces to A + B.`,
  },
  {
    subject: 'it_officer',
    topic: 'Number Systems, Boolean Algebra & Digital Logic',
    difficulty: 'super_hard',
    question_text: `Convert the hexadecimal number 2F to its decimal equivalent.`,
    options: [`47`, `45`, `63`, `31`],
    correct_index: 0,
    explanation: `2F in hex = (2 × 16) + 15 = 32 + 15 = 47.`,
  },

  // --- Computer Organization & Architecture ---
  {
    subject: 'it_officer',
    topic: 'Computer Organization & Architecture',
    difficulty: 'easy',
    question_text: `Which component of the CPU performs arithmetic and logical operations?`,
    options: [`ALU (Arithmetic Logic Unit)`, `Control Unit`, `Cache Memory`, `Register File`],
    correct_index: 0,
    explanation: `The Arithmetic Logic Unit (ALU) is the part of the CPU that carries out arithmetic and logical operations.`,
  },
  {
    subject: 'it_officer',
    topic: 'Computer Organization & Architecture',
    difficulty: 'easy',
    question_text: `RISC stands for:`,
    options: [
      `Reduced Instruction Set Computer`,
      `Rapid Instruction Set Computer`,
      `Random Instruction Set Computer`,
      `Reduced Internal System Computer`,
    ],
    correct_index: 0,
    explanation: `RISC (Reduced Instruction Set Computer) architectures use a small, highly optimized set of instructions, as opposed to CISC's larger instruction set.`,
  },
  {
    subject: 'it_officer',
    topic: 'Computer Organization & Architecture',
    difficulty: 'medium',
    question_text: `Which memory is fastest and closest to the CPU in the memory hierarchy?`,
    options: [`Registers`, `Cache`, `RAM`, `Hard Disk`],
    correct_index: 0,
    explanation: `Registers sit directly inside the CPU and are the fastest, smallest storage — faster than cache, which is in turn faster than RAM and disk.`,
  },
  {
    subject: 'it_officer',
    topic: 'Computer Organization & Architecture',
    difficulty: 'medium',
    question_text: `Which technique allows a CPU to overlap the execution of multiple instructions by splitting each into stages?`,
    options: [`Pipelining`, `Multithreading`, `Virtualization`, `Paging`],
    correct_index: 0,
    explanation: `Pipelining breaks instruction execution into stages (e.g. fetch, decode, execute) so multiple instructions are processed concurrently at different stages.`,
  },
  {
    subject: 'it_officer',
    topic: 'Computer Organization & Architecture',
    difficulty: 'hard',
    question_text: `In an ideal 5-stage pipeline (IF, ID, EX, MEM, WB) with no hazards, what speedup does execution approach for a very large number of instructions, compared to non-pipelined execution?`,
    options: [`Approaches 5`, `Approaches 2`, `Approaches 10`, `Approaches 1`],
    correct_index: 0,
    explanation: `The theoretical maximum speedup of an n-stage pipeline (with no stalls) approaches n — here, 5 — for a sufficiently large instruction count.`,
  },
  {
    subject: 'it_officer',
    topic: 'Computer Organization & Architecture',
    difficulty: 'super_hard',
    question_text: `DMA (Direct Memory Access) is primarily used to:`,
    options: [
      `Allow I/O devices to transfer data to/from memory without CPU intervention for each word`,
      `Increase CPU clock speed`,
      `Manage virtual memory paging`,
      `Encrypt data stored in RAM`,
    ],
    correct_index: 0,
    explanation: `DMA lets peripherals read/write memory directly, freeing the CPU from supervising every single word transferred and improving overall system throughput.`,
  },

  // --- Data Structures & Algorithms ---
  {
    subject: 'it_officer',
    topic: 'Data Structures & Algorithms',
    difficulty: 'easy',
    question_text: `Which data structure follows the LIFO (Last In First Out) principle?`,
    options: [`Stack`, `Queue`, `Linked List`, `Tree`],
    correct_index: 0,
    explanation: `A stack removes the most recently added element first — Last In, First Out.`,
  },
  {
    subject: 'it_officer',
    topic: 'Data Structures & Algorithms',
    difficulty: 'easy',
    question_text: `What is the time complexity of accessing an element by index in an array?`,
    options: [`O(1)`, `O(n)`, `O(log n)`, `O(n^2)`],
    correct_index: 0,
    explanation: `Arrays support constant-time, O(1), random access since the address of any index can be computed directly.`,
  },
  {
    subject: 'it_officer',
    topic: 'Data Structures & Algorithms',
    difficulty: 'medium',
    question_text: `What is the worst-case time complexity of Quicksort?`,
    options: [`O(n^2)`, `O(n log n)`, `O(n)`, `O(log n)`],
    correct_index: 0,
    explanation: `Quicksort's average case is O(n log n), but its worst case — a consistently unbalanced partition (e.g. an already-sorted array with a naive pivot choice) — is O(n^2).`,
  },
  {
    subject: 'it_officer',
    topic: 'Data Structures & Algorithms',
    difficulty: 'medium',
    question_text: `Which traversal of a Binary Search Tree visits nodes in ascending sorted order?`,
    options: [`In-order`, `Pre-order`, `Post-order`, `Level-order`],
    correct_index: 0,
    explanation: `In-order traversal (left subtree, node, right subtree) of a BST visits every node in ascending sorted order.`,
  },
  {
    subject: 'it_officer',
    topic: 'Data Structures & Algorithms',
    difficulty: 'hard',
    question_text: `What is the time complexity of searching for a value in a balanced Binary Search Tree?`,
    options: [`O(log n)`, `O(n)`, `O(1)`, `O(n log n)`],
    correct_index: 0,
    explanation: `A balanced BST has height O(log n), and each comparison during a search eliminates one subtree, giving O(log n) search time.`,
  },
  {
    subject: 'it_officer',
    topic: 'Data Structures & Algorithms',
    difficulty: 'super_hard',
    question_text: `What is the time complexity of building a binary min-heap from n unordered elements?`,
    options: [`O(n)`, `O(n log n)`, `O(log n)`, `O(n^2)`],
    correct_index: 0,
    explanation: `Although each sift-down looks like O(log n), summing the work across all levels of the heap telescopes to a linear total — a classic result: heap construction (heapify) is O(n), not O(n log n).`,
  },

  // --- Programming Languages & OOP ---
  {
    subject: 'it_officer',
    topic: 'Programming Languages & OOP',
    difficulty: 'easy',
    question_text: `Which OOP concept allows a child class to reuse properties and methods of a parent class?`,
    options: [`Inheritance`, `Encapsulation`, `Polymorphism`, `Abstraction`],
    correct_index: 0,
    explanation: `Inheritance lets a subclass acquire the fields and methods of its superclass, enabling code reuse and hierarchical relationships.`,
  },
  {
    subject: 'it_officer',
    topic: 'Programming Languages & OOP',
    difficulty: 'easy',
    question_text: `In C, which operator is used to access the value stored at a given memory address (dereferencing)?`,
    options: [`*`, `&`, `->`, `.`],
    correct_index: 0,
    explanation: `The * (asterisk) operator dereferences a pointer, accessing the value at the address it holds; & instead takes an address.`,
  },
  {
    subject: 'it_officer',
    topic: 'Programming Languages & OOP',
    difficulty: 'medium',
    question_text: `A function behaving differently based on the number/type of arguments, resolved at compile time, is an example of:`,
    options: [
      `Compile-time (static) polymorphism / overloading`,
      `Run-time (dynamic) polymorphism / overriding`,
      `Encapsulation`,
      `Abstraction`,
    ],
    correct_index: 0,
    explanation: `Method/function overloading — multiple versions distinguished by their parameter signature — is resolved by the compiler, making it static (compile-time) polymorphism.`,
  },
  {
    subject: 'it_officer',
    topic: 'Programming Languages & OOP',
    difficulty: 'medium',
    question_text: `In Java, which keyword prevents a class from being inherited by any subclass?`,
    options: [`final`, `static`, `private`, `abstract`],
    correct_index: 0,
    explanation: `Declaring a class "final" in Java prevents it from being extended/subclassed.`,
  },
  {
    subject: 'it_officer',
    topic: 'Programming Languages & OOP',
    difficulty: 'hard',
    question_text: `What is the key difference between method overloading and method overriding?`,
    options: [
      `Overloading is resolved at compile time within the same class (different signature); overriding is resolved at runtime when a subclass redefines a parent method`,
      `Overloading and overriding mean exactly the same thing`,
      `Overriding requires a different parameter list; overloading does not`,
      `Overloading can only happen in scripting languages like Python`,
    ],
    correct_index: 0,
    explanation: `Overloading is a compile-time (static) concept scoped to one class with varying signatures; overriding is a runtime (dynamic) concept where a subclass provides its own implementation of an inherited method with the same signature.`,
  },
  {
    subject: 'it_officer',
    topic: 'Programming Languages & OOP',
    difficulty: 'super_hard',
    question_text: `In C++, what does declaring a member function as 'virtual' primarily enable?`,
    options: [
      `Runtime polymorphism via dynamic dispatch (vtable-based method resolution)`,
      `Compile-time type checking`,
      `Automatic memory management`,
      `Multiple inheritance only`,
    ],
    correct_index: 0,
    explanation: `A virtual function is resolved at runtime through a virtual table (vtable), so calling it on a base-class pointer invokes the actual derived-class override — the mechanism behind runtime polymorphism in C++.`,
  },

  // --- Database Management Systems (DBMS) & SQL ---
  {
    subject: 'it_officer',
    topic: 'Database Management Systems (DBMS) & SQL',
    difficulty: 'easy',
    question_text: `Which SQL command is used to retrieve data from a database table?`,
    options: [`SELECT`, `INSERT`, `UPDATE`, `DELETE`],
    correct_index: 0,
    explanation: `SELECT is the SQL command used to query and retrieve rows from one or more tables.`,
  },
  {
    subject: 'it_officer',
    topic: 'Database Management Systems (DBMS) & SQL',
    difficulty: 'easy',
    question_text: `A Primary Key in a relational table must be:`,
    options: [`Unique and not null for every row`, `Allowed to repeat`, `Always a text/string type`, `Optional`],
    correct_index: 0,
    explanation: `A Primary Key uniquely identifies each row and can never be NULL — that's what makes it suitable as the table's identifier.`,
  },
  {
    subject: 'it_officer',
    topic: 'Database Management Systems (DBMS) & SQL',
    difficulty: 'medium',
    question_text: `Which SQL JOIN returns all rows from the left table, and matched rows from the right table (NULLs where there's no match)?`,
    options: [`LEFT (OUTER) JOIN`, `INNER JOIN`, `RIGHT JOIN`, `CROSS JOIN`],
    correct_index: 0,
    explanation: `A LEFT JOIN keeps every row from the left table regardless of a match, filling unmatched right-side columns with NULL.`,
  },
  {
    subject: 'it_officer',
    topic: 'Database Management Systems (DBMS) & SQL',
    difficulty: 'medium',
    question_text: `Which normal form eliminates partial dependency of non-key attributes on part of a composite primary key?`,
    options: [`Second Normal Form (2NF)`, `First Normal Form (1NF)`, `Third Normal Form (3NF)`, `BCNF`],
    correct_index: 0,
    explanation: `2NF requires every non-key attribute to depend on the WHOLE primary key, eliminating partial dependency on just part of a composite key.`,
  },
  {
    subject: 'it_officer',
    topic: 'Database Management Systems (DBMS) & SQL',
    difficulty: 'hard',
    question_text: `Which ACID property guarantees that once a transaction is committed, its changes persist even after a system failure?`,
    options: [`Durability`, `Atomicity`, `Isolation`, `Consistency`],
    correct_index: 0,
    explanation: `Durability ensures committed transaction results survive crashes/power loss, typically via write-ahead logging or similar persistence mechanisms.`,
  },
  {
    subject: 'it_officer',
    topic: 'Database Management Systems (DBMS) & SQL',
    difficulty: 'super_hard',
    question_text: `A relation is in Boyce-Codd Normal Form (BCNF) if, for every non-trivial functional dependency X → Y, which condition holds?`,
    options: [
      `X must be a superkey of the relation`,
      `Y must be a prime attribute`,
      `X must specifically be a candidate key already established in 3NF`,
      `There must be no transitive dependency at all`,
    ],
    correct_index: 0,
    explanation: `BCNF's defining requirement is that the determinant (X) of every non-trivial functional dependency must be a superkey — a stricter condition than 3NF.`,
  },

  // --- Operating Systems ---
  {
    subject: 'it_officer',
    topic: 'Operating Systems',
    difficulty: 'easy',
    question_text: `Which of the following is an example of an Operating System?`,
    options: [`Linux`, `MS Word`, `Google Chrome`, `MySQL`],
    correct_index: 0,
    explanation: `Linux is an operating system kernel/family; the others are an application, a browser, and a database system respectively.`,
  },
  {
    subject: 'it_officer',
    topic: 'Operating Systems',
    difficulty: 'easy',
    question_text: `What is the basic unit of CPU scheduling commonly called?`,
    options: [`Process (or thread)`, `File`, `Socket`, `Register`],
    correct_index: 0,
    explanation: `The OS scheduler allocates CPU time to processes/threads, which are the fundamental units of execution it schedules.`,
  },
  {
    subject: 'it_officer',
    topic: 'Operating Systems',
    difficulty: 'medium',
    question_text: `Which scheduling algorithm is most prone to causing starvation of low-priority processes?`,
    options: [`Priority Scheduling`, `Round Robin`, `First-Come-First-Served`, `None of these`],
    correct_index: 0,
    explanation: `Under plain Priority Scheduling, a steady stream of higher-priority processes can keep a low-priority process waiting indefinitely unless aging is used to gradually raise its priority.`,
  },
  {
    subject: 'it_officer',
    topic: 'Operating Systems',
    difficulty: 'medium',
    question_text: `Which technique lets a process use more memory than is physically available by swapping pages between RAM and disk?`,
    options: [`Virtual memory (paging)`, `Multithreading`, `Caching`, `Spooling`],
    correct_index: 0,
    explanation: `Virtual memory, implemented via paging, lets the OS present a larger address space than physical RAM by swapping pages to and from disk as needed.`,
  },
  {
    subject: 'it_officer',
    topic: 'Operating Systems',
    difficulty: 'hard',
    question_text: `Which of the following is NOT one of the four necessary (Coffman) conditions for deadlock?`,
    options: [`Preemption`, `Mutual Exclusion`, `Hold and Wait`, `Circular Wait`],
    correct_index: 0,
    explanation: `The four Coffman conditions are Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. "Preemption" (forcibly taking a resource) is the opposite of "No Preemption" and is not itself a deadlock condition.`,
  },
  {
    subject: 'it_officer',
    topic: 'Operating Systems',
    difficulty: 'super_hard',
    question_text: `In the Banker's Algorithm for deadlock avoidance, a "safe state" means:`,
    options: [
      `There exists at least one sequence of process execution in which every process can complete without deadlock`,
      `All resources in the system are currently free`,
      `No process is currently holding any resource`,
      `The system has unlimited resources`,
    ],
    correct_index: 0,
    explanation: `A safe state is one where the system can find at least one ordering to run all processes to completion (each eventually getting the resources it needs) without ever entering deadlock.`,
  },

  // --- Computer Networks & Data Communication ---
  {
    subject: 'it_officer',
    topic: 'Computer Networks & Data Communication',
    difficulty: 'easy',
    question_text: `How many layers does the OSI reference model have?`,
    options: [`7`, `4`, `5`, `6`],
    correct_index: 0,
    explanation: `The OSI model has 7 layers: Physical, Data Link, Network, Transport, Session, Presentation, and Application.`,
  },
  {
    subject: 'it_officer',
    topic: 'Computer Networks & Data Communication',
    difficulty: 'easy',
    question_text: `Which protocol is used to send email between mail servers?`,
    options: [`SMTP`, `HTTP`, `FTP`, `DNS`],
    correct_index: 0,
    explanation: `SMTP (Simple Mail Transfer Protocol) is the standard protocol for sending/relaying email.`,
  },
  {
    subject: 'it_officer',
    topic: 'Computer Networks & Data Communication',
    difficulty: 'medium',
    question_text: `Which OSI layer is responsible for routing packets between different networks?`,
    options: [`Network layer`, `Data Link layer`, `Transport layer`, `Session layer`],
    correct_index: 0,
    explanation: `The Network layer (Layer 3) handles logical addressing and routing of packets across networks, typically via IP.`,
  },
  {
    subject: 'it_officer',
    topic: 'Computer Networks & Data Communication',
    difficulty: 'medium',
    question_text: `What is the default port number for HTTPS?`,
    options: [`443`, `80`, `21`, `25`],
    correct_index: 0,
    explanation: `HTTPS uses port 443 by default, while plain HTTP uses port 80, FTP uses 21, and SMTP uses 25.`,
  },
  {
    subject: 'it_officer',
    topic: 'Computer Networks & Data Communication',
    difficulty: 'hard',
    question_text: `In a Class C network with the default subnet mask 255.255.255.0, how many host addresses are usable?`,
    options: [`254`, `256`, `255`, `128`],
    correct_index: 0,
    explanation: `A /24 network has 256 total addresses; subtracting the network address and the broadcast address leaves 254 usable host addresses.`,
  },
  {
    subject: 'it_officer',
    topic: 'Computer Networks & Data Communication',
    difficulty: 'super_hard',
    question_text: `Which protocol is primarily responsible for resolving a domain name (e.g. example.com) to an IP address?`,
    options: [`DNS (Domain Name System)`, `DHCP`, `ARP`, `ICMP`],
    correct_index: 0,
    explanation: `DNS translates human-readable domain names into the IP addresses machines use to route traffic.`,
  },

  // --- Software Engineering & SDLC ---
  {
    subject: 'it_officer',
    topic: 'Software Engineering & SDLC',
    difficulty: 'easy',
    question_text: `SDLC stands for:`,
    options: [
      `Software Development Life Cycle`,
      `System Design Life Cycle`,
      `Software Design and Launch Cycle`,
      `System Development Logic Chain`,
    ],
    correct_index: 0,
    explanation: `SDLC (Software Development Life Cycle) describes the phases a software project moves through, from requirements to maintenance.`,
  },
  {
    subject: 'it_officer',
    topic: 'Software Engineering & SDLC',
    difficulty: 'easy',
    question_text: `Which SDLC model follows a strict sequential, non-overlapping phase approach (requirements → design → implementation → testing → maintenance)?`,
    options: [`Waterfall Model`, `Agile Model`, `Spiral Model`, `Iterative Model`],
    correct_index: 0,
    explanation: `The Waterfall model is the classic strictly sequential SDLC model, where each phase must complete before the next begins.`,
  },
  {
    subject: 'it_officer',
    topic: 'Software Engineering & SDLC',
    difficulty: 'medium',
    question_text: `In Agile methodology, a short, fixed-length iteration that produces a working increment of software is called a:`,
    options: [`Sprint`, `Milestone`, `Release`, `Epic`],
    correct_index: 0,
    explanation: `A Sprint (commonly used in Scrum) is a fixed, short time-boxed period during which a specific, working increment of the product is completed.`,
  },
  {
    subject: 'it_officer',
    topic: 'Software Engineering & SDLC',
    difficulty: 'medium',
    question_text: `Which type of testing examines the internal code/structure of an application, rather than just its external behavior?`,
    options: [`White-box testing`, `Black-box testing`, `Acceptance testing`, `Smoke testing`],
    correct_index: 0,
    explanation: `White-box testing is based on knowledge of the internal code structure/logic, unlike black-box testing which only considers inputs and outputs.`,
  },
  {
    subject: 'it_officer',
    topic: 'Software Engineering & SDLC',
    difficulty: 'hard',
    question_text: `A formal document capturing what a system should do, agreed upon by stakeholders before design begins, is called:`,
    options: [`Software Requirements Specification (SRS)`, `Use Case Diagram`, `Test Plan`, `Gantt Chart`],
    correct_index: 0,
    explanation: `The SRS is the foundational document describing functional and non-functional requirements that design and development are built against.`,
  },
  {
    subject: 'it_officer',
    topic: 'Software Engineering & SDLC',
    difficulty: 'super_hard',
    question_text: `In UML, which diagram primarily shows the sequence of messages exchanged between objects over time?`,
    options: [`Sequence Diagram`, `Class Diagram`, `Use Case Diagram`, `Deployment Diagram`],
    correct_index: 0,
    explanation: `A Sequence Diagram shows object interactions arranged in a time sequence, depicting the order in which messages are exchanged.`,
  },

  // --- Cyber Security & Cryptography ---
  {
    subject: 'it_officer',
    topic: 'Cyber Security & Cryptography',
    difficulty: 'easy',
    question_text: `A program that replicates itself and spreads to other files/computers, often causing harm, is called a:`,
    options: [`Virus`, `Firewall`, `Compiler`, `Router`],
    correct_index: 0,
    explanation: `A computer virus is malicious code that attaches to and replicates through host files or programs, spreading between systems.`,
  },
  {
    subject: 'it_officer',
    topic: 'Cyber Security & Cryptography',
    difficulty: 'easy',
    question_text: `Which of the following represents "something you know" in multi-factor authentication?`,
    options: [`Password`, `Fingerprint`, `Security token`, `Smart card`],
    correct_index: 0,
    explanation: `A password is a knowledge factor ("something you know"); fingerprints are an inherence factor, and tokens/cards are possession factors.`,
  },
  {
    subject: 'it_officer',
    topic: 'Cyber Security & Cryptography',
    difficulty: 'medium',
    question_text: `In cryptography, the process of converting plaintext into unreadable ciphertext is called:`,
    options: [`Encryption`, `Decryption`, `Hashing`, `Compression`],
    correct_index: 0,
    explanation: `Encryption transforms readable plaintext into ciphertext using a key/algorithm; decryption reverses that process.`,
  },
  {
    subject: 'it_officer',
    topic: 'Cyber Security & Cryptography',
    difficulty: 'medium',
    question_text: `Which type of cryptography uses the SAME key for both encryption and decryption?`,
    options: [`Symmetric-key cryptography`, `Asymmetric-key cryptography`, `Public-key cryptography`, `Digital signature scheme`],
    correct_index: 0,
    explanation: `Symmetric-key cryptography (e.g. AES) uses one shared secret key for both encrypting and decrypting data.`,
  },
  {
    subject: 'it_officer',
    topic: 'Cyber Security & Cryptography',
    difficulty: 'hard',
    question_text: `A digital signature is primarily used to provide which security properties?`,
    options: [`Authentication and non-repudiation`, `Confidentiality only`, `Data compression`, `Load balancing`],
    correct_index: 0,
    explanation: `A digital signature proves the message came from the claimed sender (authentication) and that the sender can't later deny having sent it (non-repudiation).`,
  },
  {
    subject: 'it_officer',
    topic: 'Cyber Security & Cryptography',
    difficulty: 'super_hard',
    question_text: `In RSA public-key cryptography, what is used to encrypt a message so that only the intended recipient can decrypt it?`,
    options: [
      `The recipient's public key`,
      `The recipient's private key`,
      `The sender's private key`,
      `A pre-shared symmetric key`,
    ],
    correct_index: 0,
    explanation: `In RSA, anyone can encrypt with the recipient's public key, but only the recipient — holding the matching private key — can decrypt it.`,
  },

  // --- Cloud Computing & Virtualization ---
  {
    subject: 'it_officer',
    topic: 'Cloud Computing & Virtualization',
    difficulty: 'easy',
    question_text: `Which cloud service model provides virtualized computing resources (like virtual machines), while the customer manages the OS and applications?`,
    options: [`IaaS (Infrastructure as a Service)`, `SaaS (Software as a Service)`, `PaaS (Platform as a Service)`, `DaaS`],
    correct_index: 0,
    explanation: `IaaS provides raw virtualized infrastructure (compute, storage, networking); the customer installs and manages everything above that layer.`,
  },
  {
    subject: 'it_officer',
    topic: 'Cloud Computing & Virtualization',
    difficulty: 'easy',
    question_text: `Which of the following is a well-known public cloud service provider?`,
    options: [`Amazon Web Services (AWS)`, `MS Word`, `Adobe Photoshop`, `Notepad`],
    correct_index: 0,
    explanation: `AWS is one of the major public cloud platforms, alongside providers like Microsoft Azure and Google Cloud.`,
  },
  {
    subject: 'it_officer',
    topic: 'Cloud Computing & Virtualization',
    difficulty: 'medium',
    question_text: `In the Software as a Service (SaaS) model, the cloud provider manages:`,
    options: [
      `The entire application stack — infrastructure, platform, and the application itself`,
      `Only the physical hardware`,
      `Only the operating system`,
      `Nothing; the customer manages everything`,
    ],
    correct_index: 0,
    explanation: `SaaS delivers fully-managed, ready-to-use applications (e.g. Gmail, Salesforce) — the provider handles infrastructure, platform, and the application itself.`,
  },
  {
    subject: 'it_officer',
    topic: 'Cloud Computing & Virtualization',
    difficulty: 'medium',
    question_text: `Which software layer allows multiple virtual machines to run on a single physical server by abstracting the underlying hardware?`,
    options: [`Hypervisor`, `Compiler`, `Firewall`, `DNS server`],
    correct_index: 0,
    explanation: `A hypervisor (virtual machine monitor) creates and manages virtual machines, allocating the host's physical resources among them.`,
  },
  {
    subject: 'it_officer',
    topic: 'Cloud Computing & Virtualization',
    difficulty: 'hard',
    question_text: `What is the key difference between a Type 1 (bare-metal) and Type 2 (hosted) hypervisor?`,
    options: [
      `Type 1 runs directly on the host hardware; Type 2 runs on top of a host operating system`,
      `Type 1 is always slower than Type 2`,
      `Type 2 does not support running virtual machines`,
      `There is no meaningful difference between them`,
    ],
    correct_index: 0,
    explanation: `Type 1 hypervisors run directly on the physical hardware (bare-metal), while Type 2 hypervisors run as an application on top of a conventional host OS.`,
  },
  {
    subject: 'it_officer',
    topic: 'Cloud Computing & Virtualization',
    difficulty: 'super_hard',
    question_text: `Which cloud deployment model combines private and public cloud infrastructure, allowing data/applications to move between them?`,
    options: [`Hybrid cloud`, `Community cloud`, `Public cloud`, `Private cloud`],
    correct_index: 0,
    explanation: `A hybrid cloud deliberately links private and public cloud environments so workloads and data can move between them as needed.`,
  },

  // --- Web Technologies & Internet Fundamentals ---
  {
    subject: 'it_officer',
    topic: 'Web Technologies & Internet Fundamentals',
    difficulty: 'easy',
    question_text: `HTML stands for:`,
    options: [`HyperText Markup Language`, `High-Transfer Machine Language`, `HyperText Modern Language`, `Home Tool Markup Language`],
    correct_index: 0,
    explanation: `HTML (HyperText Markup Language) is the standard markup language used to structure content on web pages.`,
  },
  {
    subject: 'it_officer',
    topic: 'Web Technologies & Internet Fundamentals',
    difficulty: 'easy',
    question_text: `Which language is primarily used to style the visual presentation of a webpage?`,
    options: [`CSS`, `HTML`, `SQL`, `JSON`],
    correct_index: 0,
    explanation: `CSS (Cascading Style Sheets) controls layout, color, fonts, and overall visual presentation of HTML content.`,
  },
  {
    subject: 'it_officer',
    topic: 'Web Technologies & Internet Fundamentals',
    difficulty: 'medium',
    question_text: `Which HTTP method is typically used to submit/create new data on a server (rather than just retrieve it)?`,
    options: [`POST`, `GET`, `HEAD`, `OPTIONS`],
    correct_index: 0,
    explanation: `POST sends data to the server to create or process a resource; GET is for retrieval and shouldn't have side effects.`,
  },
  {
    subject: 'it_officer',
    topic: 'Web Technologies & Internet Fundamentals',
    difficulty: 'medium',
    question_text: `REST APIs commonly use which data format for exchanging structured data between client and server?`,
    options: [`JSON`, `EXE`, `ISO`, `DOC`],
    correct_index: 0,
    explanation: `JSON (JavaScript Object Notation) is the most common lightweight data-interchange format used by REST APIs.`,
  },
  {
    subject: 'it_officer',
    topic: 'Web Technologies & Internet Fundamentals',
    difficulty: 'hard',
    question_text: `What does an HTTP status code in the 400 range (e.g. 404) generally indicate?`,
    options: [`A client-side error (e.g. bad request or resource not found)`, `A successful response`, `A server-side error`, `A redirection`],
    correct_index: 0,
    explanation: `4xx codes signal client-side errors (like 404 Not Found or 400 Bad Request), while 2xx means success, 3xx means redirection, and 5xx means a server-side error.`,
  },
  {
    subject: 'it_officer',
    topic: 'Web Technologies & Internet Fundamentals',
    difficulty: 'super_hard',
    question_text: `In the client-server model of the web, which component executes server-side scripts (e.g. PHP, Node.js) and returns the response?`,
    options: [`Web server / application server`, `Web browser`, `DNS resolver`, `CSS renderer`],
    correct_index: 0,
    explanation: `The web/application server runs server-side code and generates the response sent back to the requesting browser.`,
  },

  // --- MS Office & General Computer Awareness ---
  {
    subject: 'it_officer',
    topic: 'MS Office & General Computer Awareness',
    difficulty: 'easy',
    question_text: `In MS Excel, which symbol is used to begin writing a formula in a cell?`,
    options: [`=`, `+`, `@`, `#`],
    correct_index: 0,
    explanation: `Every Excel formula begins with an equals sign (=), signaling to Excel that the cell contains a calculation rather than plain text.`,
  },
  {
    subject: 'it_officer',
    topic: 'MS Office & General Computer Awareness',
    difficulty: 'easy',
    question_text: `Which MS Office application is primarily used for creating slide-based presentations?`,
    options: [`MS PowerPoint`, `MS Word`, `MS Excel`, `MS Access`],
    correct_index: 0,
    explanation: `MS PowerPoint is designed for building and delivering slideshow presentations.`,
  },
  {
    subject: 'it_officer',
    topic: 'MS Office & General Computer Awareness',
    difficulty: 'medium',
    question_text: `In MS Excel, which function returns the sum of a range of cells?`,
    options: [`SUM()`, `TOTAL()`, `ADD()`, `PLUS()`],
    correct_index: 0,
    explanation: `SUM() is Excel's built-in function for adding up a range or list of numeric cells.`,
  },
  {
    subject: 'it_officer',
    topic: 'MS Office & General Computer Awareness',
    difficulty: 'medium',
    question_text: `Which keyboard shortcut is commonly used to save a document in most Windows applications, including MS Office?`,
    options: [`Ctrl + S`, `Ctrl + P`, `Ctrl + N`, `Ctrl + Z`],
    correct_index: 0,
    explanation: `Ctrl + S is the near-universal Windows shortcut for Save; Ctrl + P prints, Ctrl + N opens new, and Ctrl + Z undoes.`,
  },
  {
    subject: 'it_officer',
    topic: 'MS Office & General Computer Awareness',
    difficulty: 'hard',
    question_text: `In MS Excel, what does the VLOOKUP function primarily do?`,
    options: [
      `Searches for a value in the first column of a range and returns a value from another column in the same row`,
      `Sorts a column alphabetically`,
      `Deletes duplicate rows automatically`,
      `Changes a cell's font formatting`,
    ],
    correct_index: 0,
    explanation: `VLOOKUP (Vertical Lookup) looks up a value in the leftmost column of a table and returns a corresponding value from a specified column in the same row.`,
  },
  {
    subject: 'it_officer',
    topic: 'MS Office & General Computer Awareness',
    difficulty: 'super_hard',
    question_text: `In MS Word, the "Mail Merge" feature is primarily used to:`,
    options: [
      `Combine a template document with a data source to generate personalized copies (e.g. letters with different names/addresses)`,
      `Merge two separate Word files into one, without any personalization`,
      `Send emails directly from Excel`,
      `Compress a Word document's file size`,
    ],
    correct_index: 0,
    explanation: `Mail Merge takes one template document and a data source (e.g. a list of names/addresses) to automatically generate personalized copies for each recipient.`,
  },

  // --- Emerging Technologies (AI/ML, Big Data, IoT, Blockchain) ---
  {
    subject: 'it_officer',
    topic: 'Emerging Technologies (AI/ML, Big Data, IoT, Blockchain)',
    difficulty: 'easy',
    question_text: `AI stands for:`,
    options: [`Artificial Intelligence`, `Automated Interface`, `Advanced Integration`, `Artificial Interaction`],
    correct_index: 0,
    explanation: `AI (Artificial Intelligence) refers to computer systems designed to perform tasks that typically require human intelligence.`,
  },
  {
    subject: 'it_officer',
    topic: 'Emerging Technologies (AI/ML, Big Data, IoT, Blockchain)',
    difficulty: 'easy',
    question_text: `IoT stands for:`,
    options: [`Internet of Things`, `Internet of Technology`, `Integration of Things`, `Internet over Things`],
    correct_index: 0,
    explanation: `IoT (Internet of Things) refers to the network of physical devices embedded with sensors/software that connect and exchange data over the internet.`,
  },
  {
    subject: 'it_officer',
    topic: 'Emerging Technologies (AI/ML, Big Data, IoT, Blockchain)',
    difficulty: 'medium',
    question_text: `In Machine Learning, training a model using labeled input-output pairs is called:`,
    options: [`Supervised learning`, `Unsupervised learning`, `Reinforcement learning`, `Semi-random learning`],
    correct_index: 0,
    explanation: `Supervised learning trains a model on data where each input is paired with a known correct output (label).`,
  },
  {
    subject: 'it_officer',
    topic: 'Emerging Technologies (AI/ML, Big Data, IoT, Blockchain)',
    difficulty: 'medium',
    question_text: `Which of the classic "4 Vs of Big Data" refers to the speed at which data is generated and processed?`,
    options: [`Velocity`, `Volume`, `Variety`, `Veracity`],
    correct_index: 0,
    explanation: `Of the 4 Vs — Volume (amount), Velocity (speed), Variety (data types), Veracity (quality/trustworthiness) — Velocity specifically describes the speed of data generation and processing.`,
  },
  {
    subject: 'it_officer',
    topic: 'Emerging Technologies (AI/ML, Big Data, IoT, Blockchain)',
    difficulty: 'hard',
    question_text: `Which consensus mechanism, as originally used by Bitcoin, has nodes compete to solve a computational puzzle to validate new blocks?`,
    options: [`Proof of Work (PoW)`, `Round Robin Scheduling`, `Two-Phase Commit`, `Load Balancing`],
    correct_index: 0,
    explanation: `Proof of Work requires miners to solve a computationally expensive puzzle before a new block is accepted — the original Bitcoin consensus mechanism.`,
  },
  {
    subject: 'it_officer',
    topic: 'Emerging Technologies (AI/ML, Big Data, IoT, Blockchain)',
    difficulty: 'super_hard',
    question_text: `In unsupervised machine learning, which technique groups similar data points together without any pre-labeled categories?`,
    options: [`Clustering (e.g. k-means)`, `Linear Regression`, `Classification with labeled data`, `Supervised fine-tuning`],
    correct_index: 0,
    explanation: `Clustering algorithms like k-means group data purely by similarity, with no labeled training examples — the defining trait of unsupervised learning.`,
  },
];
