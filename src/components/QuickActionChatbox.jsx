import React, { useState } from 'react';
import { formatPHP, nowPHT, PAYMENT_METHODS, formatDatePHT } from '../services/storage';
import { classifyText } from '../utils/categoryClassifier';

// ─── Schedule Parser ─────────────────────────────────────────────────────────
// Understands: "schedule 1633.75 October15" / "schedule 1633.75 Oct 15" / "schedule 2500 2026-10-15 Phone Installment"
function parseSchedule(text) {
  const trimmed = text.trim();
  if (!trimmed.toLowerCase().startsWith('schedule')) return null;

  const amountMatch = trimmed.match(/^schedule\s+([\d,]+(?:\.\d{1,2})?)/i);
  if (!amountMatch) {
    return { valid: false, error: 'Specify an amount, e.g. "schedule 1633.75 October15"' };
  }

  const amount = parseFloat(amountMatch[1].replace(/,/g, ''));
  if (isNaN(amount) || amount <= 0) {
    return { valid: false, error: 'Invalid scheduled amount' };
  }

  const rest = trimmed.slice(amountMatch[0].length).trim();
  if (!rest) {
    return { valid: false, error: 'Specify a due date, e.g. "schedule 1633.75 October15"' };
  }

  const MONTHS = {
    jan: 0, january: 0,
    feb: 1, february: 1,
    mar: 2, march: 2,
    apr: 3, april: 3,
    may: 4,
    jun: 5, june: 5,
    jul: 6, july: 6,
    aug: 7, august: 7,
    sep: 8, september: 8,
    oct: 9, october: 9,
    nov: 10, november: 10,
    dec: 11, december: 11
  };

  const currentYear = new Date().getFullYear();
  let dueDate = null;
  let matchedString = '';

  // 1. Month name + day (e.g. October15, Oct 15, October 15)
  const monthDayMatch = rest.match(/^(january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sep|october|oct|november|nov|december|dec)[\s\-]*(\d{1,2})/i);
  if (monthDayMatch) {
    matchedString = monthDayMatch[0];
    const mStr = monthDayMatch[1].toLowerCase();
    const day = parseInt(monthDayMatch[2], 10);
    const monthIdx = MONTHS[mStr];
    if (monthIdx !== undefined && day >= 1 && day <= 31) {
      dueDate = `${currentYear}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }

  // 2. ISO format (2026-10-15)
  if (!dueDate) {
    const isoMatch = rest.match(/^(\d{4}-\d{2}-\d{2})/);
    if (isoMatch) {
      matchedString = isoMatch[0];
      dueDate = isoMatch[1];
    }
  }

  // 3. MM/DD or MM/DD/YYYY
  if (!dueDate) {
    const slashMatch = rest.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);
    if (slashMatch) {
      matchedString = slashMatch[0];
      const m = parseInt(slashMatch[1], 10);
      const d = parseInt(slashMatch[2], 10);
      let y = slashMatch[3] ? parseInt(slashMatch[3], 10) : currentYear;
      if (y < 100) y += 2000;
      if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        dueDate = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      }
    }
  }

  if (!dueDate) {
    return { valid: false, error: 'Could not parse date. Try: "schedule 1633.75 October15"' };
  }

  const remainderTitle = rest.slice(matchedString.length).trim();
  const title = remainderTitle
    ? remainderTitle.charAt(0).toUpperCase() + remainderTitle.slice(1)
    : `Scheduled Due (${amountMatch[1]})`;

  return {
    valid: true,
    isSchedule: true,
    amount,
    dueDate,
    title,
    category: 'Debt/Installment'
  };
}

// ─── Transfer Parser ─────────────────────────────────────────────────────────
function parseTransfer(text) {
  const t = text.trim().toLowerCase();
  if (!t.startsWith('transfer')) return null;

  const amountMatch = t.match(/transfer\s+([\d,]+(?:\.\d{1,2})?)/);
  if (!amountMatch) return { valid: false, error: 'Specify an amount, e.g. "transfer 500 gcash to cash"' };
  const amount = parseFloat(amountMatch[1].replace(/,/g, ''));
  if (isNaN(amount) || amount <= 0) return { valid: false, error: 'Invalid transfer amount' };

  const aliases = {
    'gcash': 'GCash', 'cash': 'Cash',
    'bank': 'Bank Transfer', 'bank transfer': 'Bank Transfer',
    'card': 'Card', 'credit': 'Card',
  };

  const resolve = (word) => {
    for (const [alias, canon] of Object.entries(aliases)) {
      if (word.includes(alias)) return canon;
    }
    return null;
  };

  const toIdx = t.indexOf(' to ');
  if (toIdx === -1) return { valid: false, error: 'Specify source and destination: "transfer 500 gcash to cash"' };

  const beforeTo = t.slice(0, toIdx);
  const afterTo = t.slice(toIdx + 4);

  const from = resolve(beforeTo);
  const to = resolve(afterTo.trim());

  if (!from) return { valid: false, error: 'Unknown source wallet. Use: gcash, cash, bank, card' };
  if (!to) return { valid: false, error: 'Unknown destination wallet. Use: gcash, cash, bank, card' };
  if (from === to) return { valid: false, error: 'Source and destination wallets must be different' };

  return { valid: true, isTransfer: true, amount, from, to };
}

// ─── Wallet-First +/- Parser ───────────────────────────────────────────────
// Only accepts commands starting with a wallet name: "cash +100 From lola" / "gcash -85 Spotify"
// Explicitly REJECTS commands starting with "+" or "-"
function parseRegular(text) {
  const trimmed = text.trim();
  if (!trimmed) return null;

  // Reject starting with + or -
  if (trimmed.startsWith('+') || trimmed.startsWith('-')) {
    return {
      valid: false,
      error: 'Commands starting with + or - are no longer supported. Please start with a wallet name, e.g. "cash +100 From lola" or "gcash -85 Spotify"'
    };
  }

  const walletAliases = {
    'gcash': 'GCash',
    'cash': 'Cash',
    'bank': 'Bank Transfer',
    'card': 'Card',
    'credit': 'Card'
  };

  // Must match: <wallet> <+|-><amount> [description]
  const walletFirstMatch = trimmed.match(/^(gcash|cash|bank|card|credit)\s*([+\-])\s*([\d,]+(?:\.\d{1,2})?)(?:\s+(.*))?$/i);

  if (!walletFirstMatch) {
    return null;
  }

  const alias = walletFirstMatch[1].toLowerCase();
  const wallet = walletAliases[alias] || 'Cash';
  const sign = walletFirstMatch[2];
  const amountStr = walletFirstMatch[3];
  const noteStr = walletFirstMatch[4] || '';

  const amount = parseFloat(amountStr.replace(/,/g, ''));
  if (isNaN(amount) || amount <= 0) {
    return { valid: false, error: 'Please specify a valid numeric amount' };
  }

  const type = sign === '+' ? 'Income' : 'Expense';
  // Use the adaptive classifier (checks user memory first, then built-in rules)
  const category = classifyText(noteStr, type);

  return {
    valid: true,
    isTransfer: false,
    isSchedule: false,
    type,
    amount,
    paymentMethod: wallet,
    title: noteStr ? noteStr.charAt(0).toUpperCase() + noteStr.slice(1) : (type === 'Income' ? 'Quick Income' : 'Quick Expense'),
    category,
    notes: `Logged via Quick Terminal ("${trimmed}")`
  };
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function QuickActionChatbox({ onAddQuickTransaction, onAddSchedule }) {
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState(null);

  const lowerInput = input.trim().toLowerCase();
  const isScheduleCmd = lowerInput.startsWith('schedule');
  const isTransferCmd = lowerInput.startsWith('transfer');

  const parsed = isScheduleCmd
    ? parseSchedule(input)
    : isTransferCmd
    ? parseTransfer(input)
    : parseRegular(input);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!parsed || !parsed.valid) {
      setFeedback({
        type: 'error',
        message: parsed?.error || 'Commands must start with a wallet (cash/gcash), "transfer", or "schedule". e.g. "cash +100 From lola" or "gcash -85 Spotify"'
      });
      setTimeout(() => setFeedback(null), 4000);
      return;
    }

    const now = nowPHT();
    const today = now.split('T')[0];

    if (parsed.isSchedule) {
      const scheduleItem = {
        id: `sched-${Date.now()}`,
        title: parsed.title,
        amount: parsed.amount,
        dueDate: parsed.dueDate,
        status: 'Unpaid',
        category: parsed.category,
        notes: `Scheduled via command ("${input.trim()}")`
      };
      if (typeof onAddSchedule === 'function') {
        onAddSchedule(scheduleItem);
      }
      setFeedback({
        type: 'success',
        message: `Scheduled ${formatPHP(parsed.amount)} due on ${formatDatePHT(parsed.dueDate)} (Unpaid). View in Debts & Installments tab.`
      });
    } else if (parsed.isTransfer) {
      const outTx = {
        id: `tx-${Date.now()}-out`,
        datetime: now,
        date: today,
        title: `Transfer Out → ${parsed.to}`,
        category: 'Transfer Out',
        type: 'Expense',
        paymentMethod: parsed.from,
        amount: parsed.amount,
        status: 'Completed',
        notes: `Internal transfer: ${parsed.from} → ${parsed.to} (${formatPHP(parsed.amount)})`
      };
      const inTx = {
        id: `tx-${Date.now()}-in`,
        datetime: now,
        date: today,
        title: `Transfer In ← ${parsed.from}`,
        category: 'Transfer In',
        type: 'Income',
        paymentMethod: parsed.to,
        amount: parsed.amount,
        status: 'Completed',
        notes: `Internal transfer: ${parsed.from} → ${parsed.to} (${formatPHP(parsed.amount)})`
      };
      if (typeof onAddQuickTransaction === 'function') {
        onAddQuickTransaction([outTx, inTx]);
      }
      setFeedback({
        type: 'success',
        message: `Transferred ${formatPHP(parsed.amount)} from ${parsed.from} → ${parsed.to}. Wallet balances updated.`
      });
    } else {
      const newTx = {
        id: `tx-${Date.now()}`,
        datetime: now,
        date: today,
        title: parsed.title,
        category: parsed.category,
        type: parsed.type,
        paymentMethod: parsed.paymentMethod,
        amount: parsed.amount,
        status: 'Completed',
        notes: parsed.notes
      };
      if (typeof onAddQuickTransaction === 'function') {
        onAddQuickTransaction(newTx);
      }
      setFeedback({
        type: 'success',
        message: `Logged to ${newTx.paymentMethod}: ${parsed.type === 'Income' ? '+' : '-'}${formatPHP(parsed.amount)} (${parsed.title})`
      });
    }

    setInput('');
    setTimeout(() => setFeedback(null), 4000);
  };

  return (
    <div className="bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-3 relative overflow-hidden card-shine">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-primary-container/20 dark:bg-blue-950 flex items-center justify-center text-primary dark:text-blue-400">
            <span className="material-symbols-outlined text-[18px]">terminal</span>
          </div>
          <span className="font-headline-md text-[15px] font-bold text-on-surface dark:text-slate-100">
            Quick-Action Terminal
          </span>
        </div>
      </div>

      {/* Input Row */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='cash +100 From lola  |  gcash -85 Spotify Premium  |  transfer 500 gcash to cash'
            className="w-full bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 focus:border-primary rounded-lg pl-4 pr-4 py-2.5 font-label-md text-sm text-on-surface dark:text-slate-100 placeholder:text-outline/50 dark:placeholder:text-slate-500 outline-none transition-all"
          />

          {/* Live badge previews */}
          {parsed && parsed.valid && parsed.isSchedule && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                Due: {formatDatePHT(parsed.dueDate)} · {formatPHP(parsed.amount)}
              </span>
            </div>
          )}
          {parsed && parsed.valid && parsed.isTransfer && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
                {parsed.from} → {parsed.to} · {formatPHP(parsed.amount)}
              </span>
            </div>
          )}
          {parsed && parsed.valid && !parsed.isTransfer && !parsed.isSchedule && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none">
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 ${
                parsed.type === 'Income'
                  ? 'bg-secondary-fixed text-on-secondary-fixed-variant dark:bg-green-900 dark:text-green-300'
                  : 'bg-tertiary-fixed text-on-tertiary-fixed-variant dark:bg-red-900 dark:text-red-300'
              }`}>
                <span>{parsed.paymentMethod}:</span>
                <span>{parsed.type === 'Income' ? '+' : '-'}{formatPHP(parsed.amount)}</span>
              </span>
            </div>
          )}
        </div>
        <button
          type="submit"
          className="bg-primary dark:bg-blue-600 hover:bg-primary-container text-on-primary font-bold px-4 py-2.5 rounded-lg flex items-center gap-1 text-sm shadow-sm transition-all active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">send</span>
          <span>Send</span>
        </button>
      </form>

      {/* Shortcut Chips */}
      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        <span className="text-[11px] font-label-sm text-outline dark:text-slate-400">Try commands:</span>
        {[
          { label: 'cash +100 From lola', color: 'text-secondary dark:text-green-400 border-secondary-fixed dark:border-green-800' },
          { label: 'gcash -85 Spotify Premium', color: 'text-tertiary dark:text-red-400 border-tertiary-fixed dark:border-red-800' },
          { label: 'bank +15000 Monthly Salary', color: 'text-secondary dark:text-green-400 border-secondary-fixed dark:border-green-800' },
          { label: 'transfer 500 gcash to cash', color: 'text-blue-600 dark:text-blue-400 border-blue-300 dark:border-blue-800' },
          { label: 'schedule 1633.75 October15', color: 'text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-800' },
        ].map(chip => (
          <button
            key={chip.label}
            type="button"
            onClick={() => setInput(chip.label)}
            className={`text-xs bg-surface-container dark:bg-slate-800 font-medium px-2.5 py-1 rounded-full border transition-colors ${chip.color}`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div className={`p-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 ${
          feedback.type === 'success'
            ? 'bg-secondary-container dark:bg-green-950 text-on-secondary-container dark:text-green-300 border border-secondary/30'
            : 'bg-error-container dark:bg-red-950 text-on-error-container dark:text-red-300 border border-error/30'
        }`}>
          <span className="material-symbols-outlined text-[16px]">
            {feedback.type === 'success' ? 'check_circle' : 'error'}
          </span>
          <span>{feedback.message}</span>
        </div>
      )}
    </div>
  );
}
