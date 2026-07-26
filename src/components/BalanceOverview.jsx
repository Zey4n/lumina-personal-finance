import React, { useState } from 'react';
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip
} from 'recharts';
import QuickActionChatbox from './QuickActionChatbox';
import WalletBreakdownModal from './WalletBreakdownModal';
import { formatPHP, formatTimePHT, isTransferTx, computeWalletBalances } from '../services/storage';

export default function BalanceOverview({ transactions, debts = [], onAddQuickTransaction, onAddSchedule, setActiveTab }) {
  const [walletModalOpen, setWalletModalOpen] = useState(false);

  // ── Period filter state ────────────────────────────────────────────────────
  const PERIODS = ['Week', 'Month', 'Year', 'Date', 'All-Time'];
  const [period, setPeriod] = useState('Week');

  // Sub-selectors: year / month / date
  const nowPH = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Manila' }));
  const [selYear,  setSelYear]  = useState(nowPH.getFullYear());
  const [selMonth, setSelMonth] = useState(nowPH.getMonth()); // 0-indexed
  const [selDate,  setSelDate]  = useState(() => {
    const d = nowPH;
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  });

  // Build the year list from transactions or last 5 years
  const availableYears = (() => {
    const txYears = transactions.map(t => {
      const d = t.datetime ? new Date(t.datetime) : new Date(t.date);
      return d.getFullYear();
    });
    const thisYear = nowPH.getFullYear();
    const minYear = Math.min(...txYears, thisYear - 2);
    const years = [];
    for (let y = thisYear; y >= minYear; y--) years.push(y);
    return years;
  })();

  const MONTH_NAMES = ['January','February','March','April','May','June',
                       'July','August','September','October','November','December'];

  // ── Filter transactions by selected period ─────────────────────────────────
  function txDate(tx) {
    return tx.datetime ? new Date(tx.datetime) : new Date(tx.date + 'T00:00:00+08:00');
  }

  // Get Monday of the week containing a PHT date
  function weekStart(d) {
    const day = d.getDay(); // 0=Sun
    const diff = (day === 0 ? -6 : 1 - day);
    const mon = new Date(d);
    mon.setDate(d.getDate() + diff);
    mon.setHours(0,0,0,0);
    return mon;
  }

  const filterTxByPeriod = (txns) => {
    if (period === 'All-Time') return txns;
    return txns.filter(tx => {
      const d = txDate(tx);
      if (period === 'Year')  return d.getFullYear() === selYear;
      if (period === 'Month') return d.getFullYear() === selYear && d.getMonth() === selMonth;
      if (period === 'Date')  return tx.date === selDate;
      if (period === 'Week') {
        const ws = weekStart(nowPH);
        const we = new Date(ws); we.setDate(ws.getDate() + 6); we.setHours(23,59,59,999);
        return d >= ws && d <= we;
      }
      return true;
    });
  };

  // ── Timeframe label shown in card header ───────────────────────────────────
  const timeframeLabel = (() => {
    if (period === 'All-Time') return 'All Time';
    if (period === 'Year')  return `Year ${selYear}`;
    if (period === 'Month') return `${MONTH_NAMES[selMonth]} ${selYear}`;
    if (period === 'Date')  return selDate;
    if (period === 'Week') {
      const ws = weekStart(nowPH);
      const we = new Date(ws); we.setDate(ws.getDate() + 6);
      const fmt = (d) => `${MONTH_NAMES[d.getMonth()].slice(0,3)} ${d.getDate()}`;
      return `${fmt(ws)} – ${fmt(we)}, ${ws.getFullYear()}`;
    }
    return '';
  })();


  // Wallet balance computations for Cash & GCash
  const walletBalancesList = computeWalletBalances(transactions);
  const cashBalance  = walletBalancesList.find(w => w.method === 'Cash')?.balance  || 0;
  const gcashBalance = walletBalancesList.find(w => w.method === 'GCash')?.balance || 0;

  // Dynamic Current Period string (e.g. Jul 2026)
  const currentPeriodText = nowPH.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  // Exclude internal transfers from real income/expense totals
  const totalIncome   = transactions.filter(t => t.type === 'Income'  && !isTransferTx(t)).reduce((a, t) => a + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'Expense' && !isTransferTx(t)).reduce((a, t) => a + t.amount, 0);
  const netBalance = totalIncome - totalExpenses;

  const unpaidSchedules = debts.filter(d => d.status !== 'Paid');
  const totalUnpaidSchedules = unpaidSchedules.reduce((a, d) => a + d.amount, 0);

  const recentTransactions = [...transactions]
    .sort((a, b) => {
      const aT = a.datetime ? new Date(a.datetime) : new Date(a.date);
      const bT = b.datetime ? new Date(b.datetime) : new Date(b.date);
      return bT - aT;
    })
    .slice(0, 5);

  // ── Donut chart data derived from real transactions ──────────────────────────
  const EXPENSE_COLORS = ['#ef4444','#f97316','#eab308','#8b5cf6','#ec4899','#14b8a6','#6366f1'];
  const INCOME_COLORS  = ['#22c55e','#3b82f6','#06b6d4','#a855f7','#f59e0b','#10b981','#84cc16'];

  function groupByCategory(txns) {
    const map = {};
    txns.forEach(t => {
      const key = t.category && t.category.trim() ? t.category.trim() : (t.title || 'Uncategorized');
      map[key] = (map[key] || 0) + t.amount;
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name, value }));
  }

  const filteredForCharts = filterTxByPeriod(transactions);
  const expenseTxns  = filteredForCharts.filter(t => t.type === 'Expense' && !isTransferTx(t));
  const incomeTxns   = filteredForCharts.filter(t => t.type === 'Income'  && !isTransferTx(t));
  const expenseSlices = groupByCategory(expenseTxns);
  const incomeSlices  = groupByCategory(incomeTxns);
  const chartTotalExpenses = expenseTxns.reduce((a,t) => a + t.amount, 0);
  const chartTotalIncome   = incomeTxns.reduce((a,t)  => a + t.amount, 0);


  // Custom center-label renderer
  const DonutCenterLabel = ({ cx, cy, label, sub }) => (
    <>
      <text x={cx} y={cy - 8} textAnchor="middle" className="fill-current" style={{ fill: 'currentColor', fontSize: 15, fontWeight: 700 }}>{label}</text>
      <text x={cx} y={cy + 12} textAnchor="middle" style={{ fill: '#94a3b8', fontSize: 11 }}>{sub}</text>
    </>
  );

  const DonutTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: '#1e293b', border: '1px solid #475569', borderRadius: 8, padding: '8px 14px', fontSize: 12, color: '#f8fafc' }}>
        <p style={{ fontWeight: 700, marginBottom: 2 }}>{payload[0].name}</p>
        <p>{formatPHP(payload[0].value)}</p>
      </div>
    );
  };

  function DonutChart({ slices, colors, total, title, typeLabel, emptyMsg }) {
    const isEmpty = !slices.length;
    const displaySlices = isEmpty ? [{ name: 'No data', value: 1 }] : slices;
    return (
      <div className="flex flex-col h-full justify-between gap-4">
        {/* title */}
        <div>
          <h4 className="font-bold text-sm text-on-surface dark:text-slate-100">{title}</h4>
          <p className="text-[11px] text-outline dark:text-slate-400">{typeLabel}</p>
        </div>
        {/* chart */}
        <div className="relative" style={{ height: 200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={displaySlices}
                cx="50%" cy="50%"
                innerRadius={60} outerRadius={88}
                paddingAngle={isEmpty ? 0 : 2}
                dataKey="value"
                startAngle={90} endAngle={-270}
                stroke="none"
              >
                {displaySlices.map((_, i) => (
                  <Cell key={i} fill={isEmpty ? '#334155' : colors[i % colors.length]} opacity={isEmpty ? 0.25 : 1} />
                ))}
              </Pie>
              {!isEmpty && <Tooltip content={<DonutTooltip />} />}
            </PieChart>
          </ResponsiveContainer>
          {/* Center label overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="font-extrabold text-base text-on-surface dark:text-slate-100 leading-tight">
              {isEmpty ? '₱0.00' : formatPHP(total)}
            </span>
            <span className="text-[10px] text-outline dark:text-slate-500 mt-0.5">{isEmpty ? 'No Records' : 'Total'}</span>
          </div>
        </div>
        {/* legend container with symmetric padding & fixed height */}
        <div className="h-36 overflow-y-auto pr-1 space-y-1.5 flex flex-col justify-start">
          {isEmpty ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-3 rounded-lg bg-surface-container-low/40 dark:bg-slate-800/40 border border-dashed border-outline-variant/30 dark:border-slate-800">
              <span className="material-symbols-outlined text-[20px] text-outline dark:text-slate-500 mb-1">pie_chart_outline</span>
              <p className="text-[11px] text-outline dark:text-slate-400 font-medium">{emptyMsg}</p>
            </div>
          ) : slices.map((s, i) => {
            const pct = total > 0 ? ((s.value / total) * 100).toFixed(1) : '0';
            return (
              <div key={s.name} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: colors[i % colors.length] }} />
                  <span className="text-[11px] text-on-surface-variant dark:text-slate-300 truncate">{s.name}</span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[11px] text-outline dark:text-slate-400">{pct}%</span>
                  <span className="text-[11px] font-semibold text-on-surface dark:text-slate-200">{formatPHP(s.value)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const clickHint = (
    <span className="flex items-center gap-1 text-[10px] text-outline dark:text-slate-500 mt-1">
      <span className="material-symbols-outlined text-[12px]">touch_app</span>
      Click for wallet breakdown
    </span>
  );

  return (
    <div className="space-y-stack-lg max-w-[1200px] mx-auto">
      {/* HEADER */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-display text-display text-on-surface dark:text-slate-100">Dashboard</h2>
          <p className="font-body-lg text-on-surface-variant dark:text-slate-400">
            Your finances in Philippine Peso (₱) · Philippine Standard Time (PHT)
          </p>
        </div>
        <div className="flex items-center gap-2 text-label-md font-label-md text-on-surface-variant dark:text-slate-300 bg-surface-container dark:bg-slate-800 rounded-lg px-3 py-1.5 shadow-sm text-xs">
          <span className="material-symbols-outlined text-[14px]">schedule</span>
          <span>Current Period ({currentPeriodText})</span>
        </div>
      </div>

      {/* BENTO METRIC CARDS — all clickable for breakdown */}
      <div className="grid grid-cols-12 gap-6">
        {/* NET BALANCE CARD */}
        <button
          onClick={() => setWalletModalOpen(true)}
          className="col-span-12 lg:col-span-5 text-left bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-6 card-shine flex flex-col justify-between min-h-[220px] shadow-sm hover:shadow-md hover:border-primary/40 dark:hover:border-blue-700/50 transition-all group"
        >
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-sans font-semibold tracking-wider text-xs uppercase text-slate-500 dark:text-slate-400">Net Balance</span>
                <span className="text-[10px] bg-primary/10 dark:bg-blue-950 text-primary dark:text-blue-400 px-1.5 py-0.5 rounded font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                  Breakdown ↗
                </span>
              </div>
              <h3 className="font-display text-[38px] font-extrabold text-on-surface dark:text-slate-100 leading-tight mt-2">
                {formatPHP(netBalance)}
              </h3>
              {clickHint}
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary/10 dark:bg-blue-950 flex items-center justify-center text-primary dark:text-blue-400">
              <span className="material-symbols-outlined text-[24px]">account_balance_wallet</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-outline-variant/20 dark:border-slate-800 flex justify-between items-center text-xs">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[15px] text-green-600 dark:text-green-400">payments</span>
              <span className="text-outline dark:text-slate-400">Cash:</span>
              <span className="font-bold text-on-surface dark:text-slate-200">{formatPHP(cashBalance)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[15px] text-blue-600 dark:text-blue-400">phone_android</span>
              <span className="text-outline dark:text-slate-400">GCash:</span>
              <span className="font-bold text-on-surface dark:text-slate-200">{formatPHP(gcashBalance)}</span>
            </div>
          </div>
        </button>

        {/* TOTAL INCOME CARD */}
        <button
          onClick={() => setWalletModalOpen(true)}
          className="col-span-12 md:col-span-6 lg:col-span-3 text-left bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-6 card-shine shadow-sm hover:shadow-md hover:border-secondary/40 dark:hover:border-green-700/50 transition-all group"
        >
          <div className="flex flex-col h-full justify-between">
            <div>
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-sans font-semibold tracking-wider text-xs uppercase text-slate-500 dark:text-slate-400">Total Income</span>
                  <div className="text-[10px] bg-secondary/10 dark:bg-green-950 text-secondary dark:text-green-400 px-1.5 py-0.5 rounded font-bold inline-block mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    Wallet split ↗
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-secondary-container/40 dark:bg-green-950 flex items-center justify-center text-secondary dark:text-green-400">
                  <span className="material-symbols-outlined text-[20px]">trending_up</span>
                </div>
              </div>
              <h4 className="font-display text-[26px] font-bold text-secondary dark:text-green-400 mt-2">
                +{formatPHP(totalIncome)}
              </h4>
              {clickHint}
            </div>
            <div className="mt-4 pt-3 border-t border-outline-variant/20 dark:border-slate-800 flex justify-between items-center text-xs">
              <span className="text-outline dark:text-slate-400">Deposits:</span>
              <span className="font-bold text-on-surface dark:text-slate-200">
                {transactions.filter(t => t.type === 'Income').length} Records
              </span>
            </div>
          </div>
        </button>

        {/* TOTAL EXPENSES CARD */}
        <button
          onClick={() => setWalletModalOpen(true)}
          className="col-span-12 md:col-span-6 lg:col-span-4 text-left bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-6 card-shine shadow-sm hover:shadow-md hover:border-tertiary/40 dark:hover:border-red-700/50 transition-all group"
        >
          <div className="flex flex-col h-full justify-between">
            <div>
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-sans font-semibold tracking-wider text-xs uppercase text-slate-500 dark:text-slate-400">Total Expenses</span>
                  <div className="text-[10px] bg-tertiary/10 dark:bg-red-950 text-tertiary dark:text-red-400 px-1.5 py-0.5 rounded font-bold inline-block mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    Wallet split ↗
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-error-container/40 dark:bg-red-950 flex items-center justify-center text-tertiary dark:text-red-400">
                  <span className="material-symbols-outlined text-[20px]">trending_down</span>
                </div>
              </div>
              <h4 className="font-display text-[26px] font-bold text-tertiary dark:text-red-400 mt-2">
                -{formatPHP(totalExpenses)}
              </h4>
              {clickHint}
            </div>
            <div className="mt-4 pt-3 border-t border-outline-variant/20 dark:border-slate-800 flex justify-between items-center text-xs">
              <span className="text-outline dark:text-slate-400">Scheduled Dues:</span>
              <span className="font-bold text-tertiary dark:text-red-400 font-label-md">
                {formatPHP(totalUnpaidSchedules)}
              </span>
            </div>
          </div>
        </button>
      </div>

      {/* QUICK ACTION CHATBOX */}
      <QuickActionChatbox onAddQuickTransaction={onAddQuickTransaction} onAddSchedule={onAddSchedule} />

      {/* DEBT SUMMARY WIDGET */}
      {unpaidSchedules.length > 0 && (
        <div className="bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4 card-shine">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary-container/30 dark:bg-red-950 flex items-center justify-center text-tertiary dark:text-red-400">
              <span className="material-symbols-outlined text-[22px]">event_upcoming</span>
            </div>
            <div>
              <h4 className="font-bold text-sm text-on-surface dark:text-slate-100">Scheduled Installments & Dues</h4>
              <p className="text-xs text-on-surface-variant dark:text-slate-400">
                {unpaidSchedules.length} pending due{unpaidSchedules.length !== 1 ? 's' : ''} · Total: <strong className="text-tertiary dark:text-red-400">{formatPHP(totalUnpaidSchedules)}</strong>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setActiveTab('debts')}
              className="bg-primary dark:bg-blue-600 hover:bg-primary-container text-on-primary font-bold px-3.5 py-1.5 rounded-lg text-xs transition-all cursor-pointer">
              Manage Scheduled Dues
            </button>
          </div>
        </div>
      )}

      {/* DONUT CHARTS + RECENT TRANSACTIONS */}
      <div className="grid grid-cols-12 gap-6">
        {/* DONUT CHARTS — two side-by-side */}
        <div className="col-span-12 lg:col-span-7 bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-6 shadow-sm">

          {/* ── Header row: title + period pills ── */}
          <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
            <div>
              <h3 className="font-headline-md text-headline-md text-on-surface dark:text-slate-100">Spending &amp; Income Breakdown</h3>
              {/* Timeframe label */}
              <div className="flex items-center gap-1.5 mt-1">
                <span className="material-symbols-outlined text-[13px] text-primary dark:text-blue-400">calendar_month</span>
                <span className="text-[11px] font-semibold text-primary dark:text-blue-400">{timeframeLabel}</span>
              </div>
            </div>

            {/* Period pill selector */}
            <div className="flex items-center gap-1 bg-surface-container dark:bg-slate-800 p-1 rounded-xl flex-wrap">
              {PERIODS.map(p => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    period === p
                      ? 'bg-primary dark:bg-blue-600 text-on-primary shadow-sm'
                      : 'text-on-surface-variant dark:text-slate-400 hover:text-on-surface dark:hover:text-slate-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* ── Sub-selector row ── */}
          {period === 'Year' && (
            <div className="mb-4 flex items-center gap-2">
              <span className="text-[11px] text-outline dark:text-slate-400 font-semibold">Year:</span>
              <select
                value={selYear}
                onChange={e => setSelYear(Number(e.target.value))}
                className="bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 text-on-surface dark:text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-1.5 outline-none focus:ring-1 focus:ring-primary"
              >
                {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          )}
          {period === 'Month' && (
            <div className="mb-4 flex items-center gap-2 flex-wrap">
              <span className="text-[11px] text-outline dark:text-slate-400 font-semibold">Month:</span>
              <select
                value={selMonth}
                onChange={e => setSelMonth(Number(e.target.value))}
                className="bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 text-on-surface dark:text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-1.5 outline-none focus:ring-1 focus:ring-primary"
              >
                {MONTH_NAMES.map((m,i) => <option key={m} value={i}>{m}</option>)}
              </select>
              <select
                value={selYear}
                onChange={e => setSelYear(Number(e.target.value))}
                className="bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 text-on-surface dark:text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-1.5 outline-none focus:ring-1 focus:ring-primary"
              >
                {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          )}
          {period === 'Date' && (
            <div className="mb-4 flex items-center gap-2">
              <span className="text-[11px] text-outline dark:text-slate-400 font-semibold">Date:</span>
              <input
                type="date"
                value={selDate}
                onChange={e => setSelDate(e.target.value)}
                className="bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 text-on-surface dark:text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-1.5 outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          )}

          {/* ── Donut charts ── */}
          <div className="grid grid-cols-2 divide-x divide-outline-variant/20 dark:divide-slate-800 gap-0">
            {/* Expenses donut */}
            <div className="pr-5">
              <DonutChart
                slices={expenseSlices}
                colors={EXPENSE_COLORS}
                total={chartTotalExpenses}
                title="Total Expenses"
                typeLabel="Spending by category"
                emptyMsg="No expense records in this period"
              />
            </div>
            {/* Income donut */}
            <div className="pl-5">
              <DonutChart
                slices={incomeSlices}
                colors={INCOME_COLORS}
                total={chartTotalIncome}
                title="Total Income"
                typeLabel="Sources of funds"
                emptyMsg="No income records in this period"
              />
            </div>
          </div>
        </div>

        {/* RECENT TRANSACTIONS */}
        <div className="col-span-12 lg:col-span-5 bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-outline-variant/20 dark:border-slate-800 pb-3">
              <h3 className="font-headline-md text-headline-md text-on-surface dark:text-slate-100">Recent Activity</h3>
              <button onClick={() => setActiveTab('transactions')}
                className="text-primary dark:text-blue-400 font-bold text-xs hover:underline flex items-center gap-1 cursor-pointer">
                View All <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </button>
            </div>
            <div className="space-y-2">
              {recentTransactions.map(tx => {
                const isTransfer = tx.category === 'Transfer In' || tx.category === 'Transfer Out' || isTransferTx(tx);
                const iconMeta = isTransfer
                  ? { icon: 'swap_horiz', cls: 'bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400' }
                  : tx.type === 'Income'
                  ? { icon: 'south_west', cls: 'bg-secondary-container/40 dark:bg-green-950 text-secondary dark:text-green-400' }
                  : { icon: 'north_east', cls: 'bg-error-container/40 dark:bg-red-950 text-tertiary dark:text-red-400' };

                const METHOD_META = {
                  'Cash': { icon: 'payments', cls: 'text-green-600 dark:text-green-400' },
                  'GCash': { icon: 'phone_android', cls: 'text-blue-600 dark:text-blue-400' },
                  'Bank Transfer': { icon: 'account_balance', cls: 'text-indigo-600 dark:text-indigo-400' },
                  'Card': { icon: 'credit_card', cls: 'text-purple-600 dark:text-purple-400' },
                };
                const mm = METHOD_META[tx.paymentMethod || 'Cash'] || METHOD_META['Cash'];
                return (
                  <div key={tx.id} className="flex items-center justify-between p-2.5 hover:bg-surface-container-low dark:hover:bg-slate-800/60 rounded-lg transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold ${iconMeta.cls}`}>
                        <span className="material-symbols-outlined text-[18px]">{iconMeta.icon}</span>
                      </div>
                      <div>
                        <p className="font-bold text-sm text-on-surface dark:text-slate-100 line-clamp-1">{tx.title}</p>
                        <div className="flex items-center gap-1.5 text-[10px] text-outline dark:text-slate-400">
                          <span>{tx.date}</span>
                          {tx.datetime && <span>· {formatTimePHT(tx.datetime)}</span>}
                          <span>·</span>
                          <span className={`flex items-center gap-0.5 font-semibold ${mm.cls}`}>
                            <span className="material-symbols-outlined text-[11px]">{mm.icon}</span>
                            {tx.paymentMethod || 'Cash'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className={`font-label-md font-bold text-sm ${
                      isTransfer
                        ? 'text-blue-600 dark:text-blue-400'
                        : tx.type === 'Income'
                        ? 'text-secondary dark:text-green-400'
                        : 'text-on-surface dark:text-slate-100'
                    }`}>
                      {isTransfer ? '' : tx.type === 'Income' ? '+' : '-'}{formatPHP(tx.amount)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="pt-3 border-t border-outline-variant/20 dark:border-slate-800 text-center">
            <span className="text-[11px] text-outline dark:text-slate-400">
              {recentTransactions.length} of {transactions.length} records
            </span>
          </div>
        </div>
      </div>

      {/* WALLET BREAKDOWN MODAL */}
      <WalletBreakdownModal
        isOpen={walletModalOpen}
        onClose={() => setWalletModalOpen(false)}
        transactions={transactions}
      />
    </div>
  );
}
