/**
 * categoryClassifier.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Adaptive transaction category classifier that:
 *  1. Checks the user's personal memory first (LocalStorage) — exact & fuzzy.
 *  2. Falls back to a keyword frequency / Naive-Bayes scorer against built-in
 *     training data that covers both standard English and Filipino/local slang.
 *
 * API
 * ───
 *  classifyText(text, type?)  → string  (best category name)
 *  learnMapping(term, category) → void  (teach the classifier a new mapping)
 *  getUserMemory()            → object  (peek at stored mappings)
 *  clearUserMemory()          → void
 */

const MEMORY_KEY = 'financeflow_category_memory_v1';

// ─── Canonical categories ────────────────────────────────────────────────────
export const ALL_CATEGORIES = {
  Income: [
    'Salary', 'Freelance', 'Business', 'Investments', 'Gifts',
    'Allowance', 'Savings', 'Bonus', 'Commission', 'Other Income',
  ],
  Expense: [
    'Dining', 'Groceries', 'Subscriptions', 'Utilities', 'Housing',
    'Transport', 'Electronics', 'Clothing', 'Healthcare', 'Education',
    'Entertainment', 'Personal Care', 'Debt/Installment', 'Gifts Given',
    'Travel', 'Pets', 'Insurance', 'Savings Transfer', 'Other Expense',
  ],
};

// ─── Built-in keyword training data ─────────────────────────────────────────
// Each entry: [ keyword_or_phrase, category, weight (default 1) ]
// Weight > 1 = strong signal. Include Filipino/Taglish/local slang.
const KEYWORD_RULES = [
  // ── INCOME ──
  ['salary',        'Salary',       3],
  ['sweldo',        'Salary',       3],   // Filipino: salary
  ['sahod',         'Salary',       3],   // Filipino: wage
  ['payroll',       'Salary',       2],
  ['payslip',       'Salary',       2],
  ['bonus',         'Bonus',        3],
  ['incentive',     'Bonus',        2],
  ['thirteen',      'Bonus',        2],
  ['13th',          'Bonus',        2],
  ['commission',    'Commission',   3],
  ['freelance',     'Freelance',    3],
  ['client',        'Freelance',    2],
  ['project pay',   'Freelance',    2],
  ['gig',           'Freelance',    2],
  ['sideline',      'Freelance',    2],   // local: side job
  ['raket',         'Freelance',    3],   // Filipino slang: side hustle
  ['investment',    'Investments',  2],
  ['dividend',      'Investments',  3],
  ['stock',         'Investments',  2],
  ['crypto',        'Investments',  2],
  ['interest',      'Investments',  2],
  ['gift',          'Gifts',        2],
  ['padala',        'Gifts',        3],   // Filipino: remittance/send money
  ['lola',          'Gifts',        2],
  ['nanay',         'Gifts',        2],
  ['tatay',         'Gifts',        2],
  ['pamana',        'Gifts',        2],   // Filipino: inheritance/gift
  ['allowance',     'Allowance',    3],
  ['baon',          'Allowance',    3],   // Filipino: packed lunch money / allowance
  ['business',      'Business',     2],
  ['tinda',         'Business',     3],   // Filipino: sell / small business
  ['negosyo',       'Business',     3],   // Filipino: business
  ['kita',          'Business',     2],   // Filipino: earnings
  ['savings',       'Savings',      2],

  // ── EXPENSE — Food & Dining ──
  ['food',          'Dining',       2],
  ['lunch',         'Dining',       2],
  ['dinner',        'Dining',       2],
  ['breakfast',     'Dining',       2],
  ['merienda',      'Dining',       3],   // Filipino: afternoon snack
  ['pulutan',       'Dining',       3],   // Filipino: bar snacks
  ['inuman',        'Dining',       2],   // Filipino: drinking session food
  ['jollibee',      'Dining',       3],
  ['mcdo',          'Dining',       3],
  ['mcdonald',      'Dining',       3],
  ['kfc',           'Dining',       3],
  ['chowking',      'Dining',       3],
  ['mang inasal',   'Dining',       3],
  ['max\'s',        'Dining',       2],
  ['carinderia',    'Dining',       3],   // local eatery
  ['turo-turo',     'Dining',       3],   // local cafeteria style
  ['lutong',        'Dining',       2],   // cooked food
  ['ulam',          'Dining',       2],   // Filipino: viand/main dish
  ['kanin',         'Dining',       2],   // rice
  ['coffee',        'Dining',       2],
  ['cafe',          'Dining',       2],
  ['restaurant',    'Dining',       2],
  ['pizza',         'Dining',       2],
  ['burger',        'Dining',       2],
  ['shawarma',      'Dining',       2],
  ['milk tea',      'Dining',       2],
  ['milktea',       'Dining',       2],
  ['boba',          'Dining',       2],
  ['chuchu',        'Dining',       2],   // slang: miscellaneous snack stuff

  // ── EXPENSE — Groceries ──
  ['grocery',       'Groceries',    3],
  ['groceries',     'Groceries',    3],
  ['palengke',      'Groceries',    3],   // wet market
  ['market',        'Groceries',    2],
  ['supermarket',   'Groceries',    2],
  ['sm',            'Groceries',    1],
  ['robinson',      'Groceries',    2],
  ['puregold',      'Groceries',    3],
  ['savemore',      'Groceries',    3],
  ['landers',       'Groceries',    2],
  ['shoprite',      'Groceries',    2],
  ['ministop',      'Groceries',    1],
  ['7-eleven',      'Groceries',    1],
  ['711',           'Groceries',    1],
  ['indomie',       'Groceries',    2],
  ['pandesal',      'Groceries',    3],   // local bread
  ['gulay',         'Groceries',    3],   // vegetables

  // ── EXPENSE — Subscriptions ──
  ['spotify',       'Subscriptions', 3],
  ['netflix',       'Subscriptions', 3],
  ['youtube',       'Subscriptions', 3],
  ['apple music',   'Subscriptions', 3],
  ['amazon',        'Subscriptions', 2],
  ['disney',        'Subscriptions', 3],
  ['hbo',           'Subscriptions', 3],
  ['viu',           'Subscriptions', 3],
  ['vivamax',       'Subscriptions', 3],   // local streaming PH
  ['subscription',  'Subscriptions', 3],
  ['premium',       'Subscriptions', 2],
  ['membership',    'Subscriptions', 2],
  ['monthly fee',   'Subscriptions', 2],
  ['renewal',       'Subscriptions', 2],

  // ── EXPENSE — Utilities ──
  ['meralco',       'Utilities',    3],   // PH: electric company
  ['pldt',          'Utilities',    3],
  ['globe',         'Utilities',    2],
  ['smart',         'Utilities',    2],
  ['dito',          'Utilities',    2],
  ['converge',      'Utilities',    3],
  ['internet',      'Utilities',    2],
  ['wifi',          'Utilities',    2],
  ['load',          'Utilities',    2],   // prepaid load
  ['electricity',   'Utilities',    2],
  ['kuryente',      'Utilities',    3],   // Filipino: electricity
  ['tubig',         'Utilities',    3],   // Filipino: water
  ['water bill',    'Utilities',    3],
  ['gas bill',      'Utilities',    2],
  ['bill',          'Utilities',    1],
  ['utility',       'Utilities',    2],

  // ── EXPENSE — Transport ──
  ['grab',          'Transport',    3],
  ['angkas',        'Transport',    3],   // Filipino: motorcycle taxi
  ['jeep',          'Transport',    2],   // jeepney
  ['jeepney',       'Transport',    3],
  ['lrt',           'Transport',    3],
  ['mrt',           'Transport',    3],
  ['bus',           'Transport',    2],
  ['tricycle',      'Transport',    3],
  ['trike',         'Transport',    2],
  ['habal',         'Transport',    3],   // Filipino: habal-habal (motorbike)
  ['pedicab',       'Transport',    3],
  ['taxi',          'Transport',    2],
  ['gas',           'Transport',    2],
  ['petron',        'Transport',    3],
  ['shell',         'Transport',    2],
  ['caltex',        'Transport',    3],
  ['toll',          'Transport',    2],
  ['parking',       'Transport',    2],
  ['beep',          'Transport',    3],   // beep card (PH transit)
  ['fare',          'Transport',    2],
  ['pamasahe',      'Transport',    3],   // Filipino: transportation allowance

  // ── EXPENSE — Housing ──
  ['rent',          'Housing',      3],
  ['renta',         'Housing',      3],   // Filipino: rent
  ['upa',           'Housing',      3],   // Filipino: rent
  ['condo',         'Housing',      2],
  ['apartment',     'Housing',      2],
  ['boarding',      'Housing',      2],
  ['dorm',          'Housing',      2],
  ['home',          'Housing',      1],
  ['maintenance',   'Housing',      2],
  ['association',   'Housing',      2],
  ['hoa',           'Housing',      2],

  // ── EXPENSE — Healthcare ──
  ['doctor',        'Healthcare',   3],
  ['hospital',      'Healthcare',   3],
  ['ospital',       'Healthcare',   3],   // Filipino
  ['gamot',         'Healthcare',   3],   // Filipino: medicine
  ['medicine',      'Healthcare',   2],
  ['pharmacy',      'Healthcare',   2],
  ['botika',        'Healthcare',   3],   // Filipino: pharmacy
  ['clinic',        'Healthcare',   2],
  ['dental',        'Healthcare',   2],
  ['checkup',       'Healthcare',   2],
  ['medical',       'Healthcare',   2],
  ['laboratoryo',   'Healthcare',   3],
  ['lab test',      'Healthcare',   2],
  ['vitamins',      'Healthcare',   2],

  // ── EXPENSE — Education ──
  ['tuition',       'Education',    3],
  ['school',        'Education',    2],
  ['books',         'Education',    2],
  ['bayad eskwela', 'Education',    3],
  ['uniform',       'Education',    2],
  ['review',        'Education',    2],
  ['tutorial',      'Education',    2],
  ['course',        'Education',    2],
  ['seminar',       'Education',    2],

  // ── EXPENSE — Electronics ──
  ['laptop',        'Electronics',  3],
  ['phone',         'Electronics',  2],
  ['tablet',        'Electronics',  2],
  ['earphones',     'Electronics',  2],
  ['headset',       'Electronics',  2],
  ['charger',       'Electronics',  2],
  ['keyboard',      'Electronics',  2],
  ['monitor',       'Electronics',  2],
  ['camera',        'Electronics',  2],

  // ── EXPENSE — Clothing ──
  ['clothes',       'Clothing',     2],
  ['damit',         'Clothing',     3],   // Filipino: clothes
  ['shoes',         'Clothing',     2],
  ['sapatos',       'Clothing',     3],
  ['shirt',         'Clothing',     2],
  ['pants',         'Clothing',     2],
  ['jeans',         'Clothing',     2],
  ['bag',           'Clothing',     2],
  ['fashion',       'Clothing',     2],
  ['shein',         'Clothing',     3],
  ['lazada',        'Clothing',     1],
  ['shopee',        'Clothing',     1],

  // ── EXPENSE — Entertainment ──
  ['movie',         'Entertainment', 2],
  ['pelikula',      'Entertainment', 3],  // Filipino: movie
  ['cinema',        'Entertainment', 3],
  ['concert',       'Entertainment', 3],
  ['event',         'Entertainment', 2],
  ['game',          'Entertainment', 2],
  ['steam',         'Entertainment', 3],
  ['nintendo',      'Entertainment', 2],
  ['xbox',          'Entertainment', 2],
  ['playstation',   'Entertainment', 2],
  ['gaming',        'Entertainment', 2],
  ['recreation',    'Entertainment', 2],

  // ── EXPENSE — Personal Care ──
  ['salon',         'Personal Care', 2],
  ['gupit',         'Personal Care', 3],  // Filipino: haircut
  ['haircut',       'Personal Care', 3],
  ['grooming',      'Personal Care', 2],
  ['spa',           'Personal Care', 2],
  ['pampa-ganda',   'Personal Care', 3],
  ['facial',        'Personal Care', 2],
  ['skincare',      'Personal Care', 2],
  ['soap',          'Personal Care', 2],
  ['shampoo',       'Personal Care', 2],
  ['toothpaste',    'Personal Care', 2],
  ['hygiene',       'Personal Care', 2],

  // ── EXPENSE — Debt/Installment ──
  ['installment',   'Debt/Installment', 3],
  ['hulog',         'Debt/Installment', 3],  // Filipino: installment
  ['loan',          'Debt/Installment', 3],
  ['utang',         'Debt/Installment', 3],  // Filipino: debt
  ['bayad utang',   'Debt/Installment', 3],
  ['pautang',       'Debt/Installment', 2],
  ['mortgage',      'Debt/Installment', 3],
  ['amortization',  'Debt/Installment', 3],
  ['credit card',   'Debt/Installment', 3],
  ['bayad cc',      'Debt/Installment', 3],
  ['sss',           'Debt/Installment', 2],
  ['philhealth',    'Debt/Installment', 2],
  ['pag-ibig',      'Debt/Installment', 3],
  ['hdmf',          'Debt/Installment', 2],

  // ── EXPENSE — Travel ──
  ['hotel',         'Travel',       3],
  ['airfare',       'Travel',       3],
  ['flight',        'Travel',       3],
  ['airline',       'Travel',       3],
  ['vacation',      'Travel',       3],
  ['bakasyon',      'Travel',       3],  // Filipino: vacation
  ['airbnb',        'Travel',       3],
  ['booking',       'Travel',       2],
  ['resort',        'Travel',       2],
  ['pasalubong',    'Travel',       2],  // Filipino: travel gifts

  // ── EXPENSE — Pets ──
  ['alaga',         'Pets',         2],  // Filipino: pet / take care of
  ['pet',           'Pets',         3],
  ['vet',           'Pets',         3],
  ['veterinarian',  'Pets',         3],
  ['pabahay aso',   'Pets',         3],
  ['dog food',      'Pets',         3],
  ['cat food',      'Pets',         3],
  ['pet shop',      'Pets',         3],
  ['aquarium',      'Pets',         2],

  // ── EXPENSE — Insurance ──
  ['insurance',     'Insurance',    3],
  ['premium',       'Insurance',    1],
  ['hmo',           'Insurance',    3],
  ['medicard',      'Insurance',    3],
  ['aia',           'Insurance',    2],
  ['sun life',      'Insurance',    2],
  ['manulife',      'Insurance',    2],
  ['vul',           'Insurance',    3],
];

// ─── Fuzzy similarity (Jaro-Winkler) ─────────────────────────────────────────
function jaro(s1, s2) {
  if (s1 === s2) return 1;
  const l1 = s1.length, l2 = s2.length;
  const matchDist = Math.max(Math.floor(Math.max(l1, l2) / 2) - 1, 0);
  const s1Matches = new Array(l1).fill(false);
  const s2Matches = new Array(l2).fill(false);
  let matches = 0, transpositions = 0;
  for (let i = 0; i < l1; i++) {
    const lo = Math.max(0, i - matchDist);
    const hi = Math.min(i + matchDist + 1, l2);
    for (let j = lo; j < hi; j++) {
      if (s2Matches[j] || s1[i] !== s2[j]) continue;
      s1Matches[i] = s2Matches[j] = true;
      matches++;
      break;
    }
  }
  if (!matches) return 0;
  let k = 0;
  for (let i = 0; i < l1; i++) {
    if (!s1Matches[i]) continue;
    while (!s2Matches[k]) k++;
    if (s1[i] !== s2[k]) transpositions++;
    k++;
  }
  return (matches / l1 + matches / l2 + (matches - transpositions / 2) / matches) / 3;
}

function jaroWinkler(s1, s2, p = 0.1) {
  const j = jaro(s1, s2);
  let prefix = 0;
  for (let i = 0; i < Math.min(s1.length, s2.length, 4); i++) {
    if (s1[i] === s2[i]) prefix++;
    else break;
  }
  return j + prefix * p * (1 - j);
}

// ─── LocalStorage user memory ─────────────────────────────────────────────────
export function getUserMemory() {
  try {
    const raw = localStorage.getItem(MEMORY_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Store a term → category mapping from manual user edits.
 * Also tokenizes the term so individual words can be matched later.
 * @param {string} term   - raw title/description text
 * @param {string} category
 */
export function learnMapping(term, category) {
  if (!term || !category) return;
  const memory = getUserMemory();
  const key = term.toLowerCase().trim();
  // Store the full phrase
  memory[key] = category;
  // Also store each significant token (≥3 chars)
  key.split(/\s+/).forEach(token => {
    if (token.length >= 3) {
      // Only overwrite if not already learned (don't clobber specific with vague)
      if (!memory[token]) memory[token] = category;
    }
  });
  try {
    localStorage.setItem(MEMORY_KEY, JSON.stringify(memory));
  } catch { /* storage full — silently skip */ }
}

export function clearUserMemory() {
  localStorage.removeItem(MEMORY_KEY);
}

// ─── Core classifier ──────────────────────────────────────────────────────────
/**
 * Classify a transaction description into a category.
 *
 * Resolution order:
 *  1. Exact match in user memory
 *  2. Substring / token match in user memory
 *  3. Fuzzy (Jaro-Winkler) match against user memory keys (threshold 0.88)
 *  4. Built-in keyword rules (scored by weight × substring hits)
 *  5. Fallback defaults: 'Savings' (Income) | 'Other Expense' (Expense)
 *
 * @param {string} text      - raw description / title
 * @param {'Income'|'Expense'|null} type  - optional hint
 * @returns {string}
 */
export function classifyText(text, type = null) {
  if (!text) return type === 'Income' ? 'Savings' : 'Other Expense';
  const lower = text.toLowerCase().trim();
  const memory = getUserMemory();
  const memoryKeys = Object.keys(memory);

  // ── 1. Exact memory match ──────────────────────────────────────────────────
  if (memory[lower]) return memory[lower];

  // ── 2. Substring / token memory match ─────────────────────────────────────
  // Check if any learned key appears as a substring of the input
  let bestMemoryMatch = null;
  let bestMemoryKeyLen = 0;
  for (const mk of memoryKeys) {
    if (lower.includes(mk) && mk.length > bestMemoryKeyLen) {
      bestMemoryMatch = memory[mk];
      bestMemoryKeyLen = mk.length;
    }
  }
  if (bestMemoryMatch) return bestMemoryMatch;

  // Check if any token of the input matches a learned key
  const tokens = lower.split(/\s+/).filter(t => t.length >= 3);
  for (const token of tokens) {
    if (memory[token]) return memory[token];
  }

  // ── 3. Fuzzy memory match ──────────────────────────────────────────────────
  const FUZZY_THRESHOLD = 0.88;
  let bestFuzzyScore = 0;
  let bestFuzzyCategory = null;
  for (const mk of memoryKeys) {
    // Compare full phrase
    const sim = jaroWinkler(lower, mk);
    if (sim > FUZZY_THRESHOLD && sim > bestFuzzyScore) {
      bestFuzzyScore = sim;
      bestFuzzyCategory = memory[mk];
    }
    // Compare token-by-token
    for (const token of tokens) {
      const simT = jaroWinkler(token, mk);
      if (simT > FUZZY_THRESHOLD && simT > bestFuzzyScore) {
        bestFuzzyScore = simT;
        bestFuzzyCategory = memory[mk];
      }
    }
  }
  if (bestFuzzyCategory) return bestFuzzyCategory;

  // ── 4. Built-in keyword scoring ────────────────────────────────────────────
  const scores = {};
  for (const [keyword, category, weight = 1] of KEYWORD_RULES) {
    // Optionally restrict to the given type's categories
    if (type && !ALL_CATEGORIES[type]?.includes(category)) continue;
    if (lower.includes(keyword)) {
      scores[category] = (scores[category] || 0) + weight;
    }
    // Also fuzzy-match the keyword against each input token
    for (const token of tokens) {
      const sim = jaroWinkler(token, keyword);
      if (sim >= 0.90) {
        scores[category] = (scores[category] || 0) + weight * sim;
      }
    }
  }

  if (Object.keys(scores).length > 0) {
    return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
  }

  // ── 5. Fallback defaults ───────────────────────────────────────────────────
  return type === 'Income' ? 'Savings' : 'Other Expense';
}
