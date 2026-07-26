const STORAGE_KEY_TX = 'financeflow_transactions_v1';
const STORAGE_KEY_DEBTS = 'financeflow_debts_v2'; // upgraded schema key
const STORAGE_KEY_THEME = 'financeflow_theme_v1';

export function formatPHP(amount) {
  const val = typeof amount === 'number' ? amount : 0;
  return '₱' + val.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

/** Returns current PH time as ISO-like string: "2026-07-26T06:19:00+08:00" */
export function nowPHT() {
  return new Date().toLocaleString('sv-SE', {
    timeZone: 'Asia/Manila',
    hour12: false
  }).replace(' ', 'T') + '+08:00';
}

/** Returns just the date portion in PH time: "2026-07-26" */
export function todayPHT() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });
}

/** Returns just the time in PH time: "06:19 AM" */
export function formatTimePHT(isoString) {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    if (isNaN(d)) return isoString;
    return d.toLocaleTimeString('en-PH', {
      timeZone: 'Asia/Manila',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch {
    return '';
  }
}

/** Returns date in PH time: "Jul 26, 2026" */
export function formatDatePHT(isoString) {
  if (!isoString) return '';
  try {
    if (/^\d{4}-\d{2}-\d{2}$/.test(isoString)) {
      const [y, m, d] = isoString.split('-');
      const dt = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
      return dt.toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' });
    }
    const d = new Date(isoString);
    if (isNaN(d)) return isoString;
    return d.toLocaleDateString('en-PH', {
      timeZone: 'Asia/Manila',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch {
    return isoString;
  }
}

/** Returns full PH timestamp: "Jul 26, 2026 · 06:19 AM" */
export function formatFullDateTimePHT(isoString) {
  if (!isoString) return '';
  const datePart = formatDatePHT(isoString);
  const timePart = formatTimePHT(isoString);
  if (!timePart) return datePart;
  return `${datePart} · ${timePart}`;
}

export const PAYMENT_METHODS = ['Cash', 'GCash', 'Bank Transfer', 'Card'];

/** Returns true if this transaction is an internal wallet transfer */
export function isTransferTx(tx) {
  return tx.category === 'Transfer In' || tx.category === 'Transfer Out';
}

/**
 * Computes per-wallet net balances across all transactions.
 * Transfers are tracked separately and don't inflate income/expense totals.
 */
export function computeWalletBalances(transactions) {
  const wallets = {};

  for (const tx of transactions) {
    const method = tx.paymentMethod || 'Cash';
    if (!wallets[method]) {
      wallets[method] = { method, income: 0, expense: 0, transferIn: 0, transferOut: 0, txCount: 0 };
    }
    wallets[method].txCount++;

    if (tx.category === 'Transfer In') {
      wallets[method].transferIn += tx.amount;
    } else if (tx.category === 'Transfer Out') {
      wallets[method].transferOut += tx.amount;
    } else if (tx.type === 'Income') {
      wallets[method].income += tx.amount;
    } else if (tx.type === 'Expense') {
      wallets[method].expense += tx.amount;
    }
  }

  return Object.values(wallets).map(w => ({
    ...w,
    balance: w.income - w.expense + w.transferIn - w.transferOut
  }));
}

export const INITIAL_TRANSACTIONS = [
  {
    id: 'tx-101',
    datetime: '2023-10-24T09:15:00+08:00',
    date: '2023-10-24',
    title: 'Client Payment - TechCorp',
    category: 'Freelance',
    type: 'Income',
    paymentMethod: 'GCash',
    amount: 145000.00,
    status: 'Completed',
    notes: 'Invoice #1042 direct deposit'
  },
  {
    id: 'tx-102',
    datetime: '2023-10-23T14:22:00+08:00',
    date: '2023-10-23',
    title: 'SM Supermarket Groceries',
    category: 'Groceries',
    type: 'Expense',
    paymentMethod: 'Cash',
    amount: 6850.50,
    status: 'Completed',
    notes: 'Weekly family groceries'
  },
  {
    id: 'tx-103',
    datetime: '2023-10-22T10:00:00+08:00',
    date: '2023-10-22',
    title: 'Stock Dividend Payout',
    category: 'Investments',
    type: 'Income',
    paymentMethod: 'Bank Transfer',
    amount: 12500.00,
    status: 'Completed',
    notes: 'Quarterly PSE dividend distribution'
  },
  {
    id: 'tx-104',
    datetime: '2023-10-21T08:30:00+08:00',
    date: '2023-10-21',
    title: 'Meralco Electric Bill',
    category: 'Utilities',
    type: 'Expense',
    paymentMethod: 'GCash',
    amount: 4820.40,
    status: 'Completed',
    notes: 'Monthly electric power bill'
  },
  {
    id: 'tx-105',
    datetime: '2023-10-20T07:45:00+08:00',
    date: '2023-10-20',
    title: 'Starbucks Coffee & Pastry',
    category: 'Dining',
    type: 'Expense',
    paymentMethod: 'GCash',
    amount: 485.00,
    status: 'Completed',
    notes: 'Morning coffee meeting'
  },
  {
    id: 'tx-106',
    datetime: '2023-10-18T12:00:00+08:00',
    date: '2023-10-18',
    title: 'PLDT Home Fiber Internet',
    category: 'Utilities',
    type: 'Expense',
    paymentMethod: 'Bank Transfer',
    amount: 2399.00,
    status: 'Completed',
    notes: 'Monthly internet plan'
  },
  {
    id: 'tx-107',
    datetime: '2023-10-15T00:01:00+08:00',
    date: '2023-10-15',
    title: 'Monthly Salary Deposit',
    category: 'Salary',
    type: 'Income',
    paymentMethod: 'Bank Transfer',
    amount: 185000.00,
    status: 'Completed',
    notes: 'Primary monthly employment salary'
  },
  {
    id: 'tx-108',
    datetime: '2023-10-12T15:30:00+08:00',
    date: '2023-10-12',
    title: 'Motorcycle Maintenance',
    category: 'Transport',
    type: 'Expense',
    paymentMethod: 'Cash',
    amount: 3200.00,
    status: 'Completed',
    notes: 'Oil change and brake replacement'
  }
];

export const INITIAL_DEBTS = [
  {
    id: 'sched-1',
    title: 'October Installment Due',
    amount: 1633.75,
    dueDate: '2026-10-15',
    status: 'Unpaid',
    category: 'Debt/Installment',
    notes: 'Scheduled via command: schedule 1633.75 October15'
  },
  {
    id: 'sched-2',
    title: 'iPhone 15 Pro Installment',
    amount: 3500.00,
    dueDate: '2026-08-15',
    status: 'Unpaid',
    category: 'Electronics',
    notes: 'Monthly credit card installment schedule'
  },
  {
    id: 'sched-3',
    title: 'Motorcycle Financing Due',
    amount: 5833.00,
    dueDate: '2026-08-05',
    status: 'Unpaid',
    category: 'Transport',
    notes: 'Vehicle loan monthly due'
  }
];

export const CATEGORIES = {
  Income: ['Salary', 'Freelance', 'Investments', 'Savings', 'Gifts', 'Transfer In', 'Other Income'],
  Expense: ['Groceries', 'Dining', 'Utilities', 'Housing', 'Subscriptions', 'Transport', 'Electronics', 'Healthcare', 'Entertainment', 'Shopping', 'Debt/Installment', 'Transfer Out', 'Other Expense']
};

export function loadTransactions() {
  try {
    const data = localStorage.getItem(STORAGE_KEY_TX);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Failed to load transactions:', err);
  }
  saveTransactions(INITIAL_TRANSACTIONS);
  return INITIAL_TRANSACTIONS;
}

export function saveTransactions(transactions) {
  try {
    localStorage.setItem(STORAGE_KEY_TX, JSON.stringify(transactions));
  } catch (err) {
    console.error('Failed to save transactions:', err);
  }
}

export function loadDebts() {
  try {
    const data = localStorage.getItem(STORAGE_KEY_DEBTS);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Failed to load debts:', err);
  }
  saveDebts(INITIAL_DEBTS);
  return INITIAL_DEBTS;
}

export function saveDebts(debts) {
  try {
    localStorage.setItem(STORAGE_KEY_DEBTS, JSON.stringify(debts));
  } catch (err) {
    console.error('Failed to save debts:', err);
  }
}

export function loadTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    if (saved) return saved === 'dark';
  } catch (err) {}
  return false;
}

export function saveTheme(isDark) {
  try {
    localStorage.setItem(STORAGE_KEY_THEME, isDark ? 'dark' : 'light');
  } catch (err) {}
}
