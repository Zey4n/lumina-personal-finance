import React, { useState } from 'react';
import { exportToCSV, exportToPDF } from '../services/exporter';
import { formatPHP, isTransferTx } from '../services/storage';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';

export default function ReportGenerator({ transactions }) {
  const [selectedMonth, setSelectedMonth] = useState('All');

  const filtered = selectedMonth === 'All'
    ? transactions
    : transactions.filter((t) => t.date.startsWith(selectedMonth));

  // Exclude transfer transactions so they don't inflate income/expense totals
  const realFiltered = filtered.filter(t => !isTransferTx(t));

  const totalIncome   = realFiltered.filter(t => t.type === 'Income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense  = realFiltered.filter(t => t.type === 'Expense').reduce((acc, t) => acc + t.amount, 0);

  const netSavings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? ((netSavings / totalIncome) * 100).toFixed(1) : '0.0';

  const categoryMap = {};
  realFiltered
    .filter((t) => t.type === 'Expense')
    .forEach((t) => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
    });

  const pieColors = ['#0067c0', '#a30014', '#006e06', '#cc1723', '#717783', '#005eb1', '#ba1a1a'];

  const categoryData = Object.keys(categoryMap).map((cat, idx) => ({
    name: cat,
    value: categoryMap[cat],
    color: pieColors[idx % pieColors.length]
  }));

  const availableMonths = [
    'All',
    ...new Set(transactions.map((t) => t.date.substring(0, 7)))
  ].sort().reverse();

  return (
    <div className="space-y-stack-lg max-w-[1200px] mx-auto">
      {/* HEADER SECTION */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display text-display text-on-surface dark:text-slate-100">Financial Reports (₱)</h2>
          <p className="font-body-lg text-on-surface-variant dark:text-slate-400">
            Export Philippine Peso monthly statements, analyze savings efficiency, and download CSV/PDF reports.
          </p>
        </div>

        {/* EXPORT ACTION BUTTONS */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => exportToCSV(transactions, selectedMonth)}
            className="flex items-center gap-2 bg-surface-container dark:bg-slate-800 hover:bg-surface-container-high dark:hover:bg-slate-700 text-on-surface dark:text-slate-200 border border-outline-variant/40 dark:border-slate-700 px-4 py-2.5 rounded-lg font-bold text-label-md transition-all active:scale-95 cursor-pointer shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">csv</span>
            Export CSV
          </button>
          <button
            onClick={() => exportToPDF(transactions, selectedMonth)}
            className="flex items-center gap-2 bg-primary dark:bg-blue-600 hover:bg-primary-container text-on-primary px-4 py-2.5 rounded-lg font-bold text-label-md transition-all active:scale-95 cursor-pointer shadow-md"
          >
            <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
            Export PDF Report
          </button>
        </div>
      </div>

      {/* FILTER & STATS BANNER */}
      <div className="bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-6">
        <div className="flex justify-between items-center border-b border-outline-variant/20 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary dark:text-blue-400 text-[20px]">filter_alt</span>
            <span className="font-bold text-sm text-on-surface dark:text-slate-100">Report Period:</span>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-surface-container-low dark:bg-slate-800 border border-outline-variant/40 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs font-bold text-primary dark:text-blue-400 outline-none focus:ring-1 focus:ring-primary"
            >
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {m === 'All' ? 'All Time (Full History)' : `Month: ${m}`}
                </option>
              ))}
            </select>
          </div>
          <span className="text-xs text-outline dark:text-slate-400">
            Found <strong className="text-on-surface dark:text-slate-100">{filtered.length}</strong> transactions for this period
          </span>
        </div>

        {/* 4 SUMMARY METRIC CARDS */}
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 sm:col-span-6 lg:col-span-3 bg-surface-container-low/60 dark:bg-slate-800/60 rounded-lg p-4 border border-outline-variant/30 dark:border-slate-700/50">
            <span className="text-[11px] font-label-md text-outline dark:text-slate-400 uppercase tracking-wider">Total Income</span>
            <p className="font-display text-2xl font-bold text-secondary dark:text-green-400 mt-1">
              +{formatPHP(totalIncome)}
            </p>
          </div>

          <div className="col-span-12 sm:col-span-6 lg:col-span-3 bg-surface-container-low/60 dark:bg-slate-800/60 rounded-lg p-4 border border-outline-variant/30 dark:border-slate-700/50">
            <span className="text-[11px] font-label-md text-outline dark:text-slate-400 uppercase tracking-wider">Total Expenses</span>
            <p className="font-display text-2xl font-bold text-tertiary dark:text-red-400 mt-1">
              -{formatPHP(totalExpense)}
            </p>
          </div>

          <div className="col-span-12 sm:col-span-6 lg:col-span-3 bg-surface-container-low/60 dark:bg-slate-800/60 rounded-lg p-4 border border-outline-variant/30 dark:border-slate-700/50">
            <span className="text-[11px] font-label-md text-outline dark:text-slate-400 uppercase tracking-wider">Net Savings</span>
            <p className={`font-display text-2xl font-bold mt-1 ${netSavings >= 0 ? 'text-primary dark:text-blue-400' : 'text-error dark:text-red-400'}`}>
              {netSavings >= 0 ? '+' : ''}{formatPHP(netSavings)}
            </p>
          </div>

          <div className="col-span-12 sm:col-span-6 lg:col-span-3 bg-surface-container-low/60 dark:bg-slate-800/60 rounded-lg p-4 border border-outline-variant/30 dark:border-slate-700/50">
            <span className="text-[11px] font-label-md text-outline dark:text-slate-400 uppercase tracking-wider">Savings Rate</span>
            <p className="font-display text-2xl font-bold text-on-surface dark:text-slate-100 mt-1">
              {savingsRate}%
            </p>
          </div>
        </div>
      </div>

      {/* CHARTS SECTION */}
      <div className="grid grid-cols-12 gap-6">
        {/* EXPENSE CATEGORY DISTRIBUTION PIE CHART */}
        <div className="col-span-12 lg:col-span-6 bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
          <h3 className="font-headline-md text-headline-md text-on-surface dark:text-slate-100">Expense Allocation</h3>
          <p className="text-xs text-on-surface-variant dark:text-slate-400">Breakdown of expenses by category</p>

          {categoryData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-xs text-outline dark:text-slate-400">
              No expense data recorded for selected period.
            </div>
          ) : (
            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatPHP(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* CATEGORY BREAKDOWN PROGRESS LIST */}
        <div className="col-span-12 lg:col-span-6 bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
          <h3 className="font-headline-md text-headline-md text-on-surface dark:text-slate-100">Category Details</h3>
          <p className="text-xs text-on-surface-variant dark:text-slate-400">Expense contribution to monthly spend</p>

          <div className="space-y-3 pt-2">
            {categoryData.map((cat) => {
              const pct = totalExpense > 0 ? ((cat.value / totalExpense) * 100).toFixed(1) : 0;
              return (
                <div key={cat.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-on-surface dark:text-slate-200 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }}></span>
                      {cat.name}
                    </span>
                    <span className="font-label-md text-on-surface-variant dark:text-slate-300">
                      {formatPHP(cat.value)} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-surface-container dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: cat.color }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
