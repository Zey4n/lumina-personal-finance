import React, { useState } from 'react';
import { formatPHP, formatFullDateTimePHT, formatTimePHT } from '../services/storage';

const METHOD_META = {
  'Cash':          { icon: 'payments',        cls: 'bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300' },
  'GCash':         { icon: 'phone_android',   cls: 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400' },
  'Bank Transfer': { icon: 'account_balance', cls: 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400' },
  'Card':          { icon: 'credit_card',     cls: 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-400' },
};

export default function TransactionLedger({
  transactions,
  searchQuery,
  setSearchQuery,
  onOpenAddModal,
  onOpenEditModal,
  onDeleteTransaction
}) {
  const [typeFilter, setTypeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');
  const [sortBy, setSortBy] = useState('datetime-desc');

  const categories = ['All', ...new Set(transactions.map(t => t.category))];
  const methods = ['All', ...new Set(transactions.map(t => t.paymentMethod || 'Cash'))];

  const filtered = transactions.filter(tx => {
    const matchesSearch =
      tx.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tx.notes && tx.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = typeFilter === 'All' || tx.type === typeFilter;
    const matchesCategory = categoryFilter === 'All' || tx.category === categoryFilter;
    const matchesMethod = methodFilter === 'All' || (tx.paymentMethod || 'Cash') === methodFilter;
    return matchesSearch && matchesType && matchesCategory && matchesMethod;
  });

  const sorted = [...filtered].sort((a, b) => {
    const aTime = a.datetime ? new Date(a.datetime) : new Date(a.date);
    const bTime = b.datetime ? new Date(b.datetime) : new Date(b.date);
    if (sortBy === 'datetime-desc') return bTime - aTime;
    if (sortBy === 'datetime-asc') return aTime - bTime;
    if (sortBy === 'amount-desc') return b.amount - a.amount;
    if (sortBy === 'amount-asc') return a.amount - b.amount;
    return 0;
  });

  return (
    <div className="space-y-stack-lg max-w-[1200px] mx-auto">
      {/* HEADER BAR */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display text-display text-on-surface dark:text-slate-100">Transaction Ledger</h2>
          <p className="font-body-lg text-on-surface-variant dark:text-slate-400">
            Full history of your transactions in Philippine Peso (₱) · Philippine Standard Time (PHT, UTC+8).
          </p>
        </div>
        <button onClick={onOpenAddModal}
          className="flex items-center gap-2 bg-primary dark:bg-blue-600 text-on-primary px-4 py-2.5 rounded-lg font-bold text-label-md hover:shadow-md transition-all active:scale-95 cursor-pointer">
          <span className="material-symbols-outlined text-[18px]">add</span>
          New Entry
        </button>
      </div>

      {/* FILTER & CONTROL BAR */}
      <div className="bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Type Filter */}
          <div className="flex items-center gap-1 bg-surface-container dark:bg-slate-800 p-1 rounded-lg">
            {['All', 'Income', 'Expense'].map(t => (
              <button key={t} onClick={() => setTypeFilter(t)}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                  typeFilter === t
                    ? 'bg-surface-container-lowest dark:bg-slate-700 text-primary dark:text-blue-400 shadow-sm'
                    : 'text-on-surface-variant dark:text-slate-300'
                }`}>
                {t === 'Income' ? 'Income/Savings' : t}
              </button>
            ))}
          </div>

          {/* Category Dropdown */}
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
            className="bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 text-on-surface dark:text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-2 outline-none focus:ring-1 focus:ring-primary">
            {categories.map(c => <option key={c} value={c}>Category: {c}</option>)}
          </select>

          {/* Payment Method Filter */}
          <select value={methodFilter} onChange={e => setMethodFilter(e.target.value)}
            className="bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 text-on-surface dark:text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-2 outline-none focus:ring-1 focus:ring-primary">
            {methods.map(m => <option key={m} value={m}>Wallet: {m}</option>)}
          </select>

          {/* Sort */}
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}
            className="bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 text-on-surface dark:text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-2 outline-none focus:ring-1 focus:ring-primary">
            <option value="datetime-desc">Sort: Newest First</option>
            <option value="datetime-asc">Sort: Oldest First</option>
            <option value="amount-desc">Sort: Highest Amount</option>
            <option value="amount-asc">Sort: Lowest Amount</option>
          </select>
        </div>

        <div className="text-xs text-outline dark:text-slate-400 font-semibold">
          Showing <span className="text-on-surface dark:text-slate-100 font-bold">{sorted.length}</span> of {transactions.length}
        </div>
      </div>

      {/* DATA TABLE */}
      <div className="bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
        {sorted.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-surface-container dark:bg-slate-800 text-outline dark:text-slate-400 mx-auto flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">search_off</span>
            </div>
            <h4 className="font-bold text-on-surface dark:text-slate-100 text-base">No transactions found</h4>
            <p className="text-xs text-on-surface-variant dark:text-slate-400 max-w-sm mx-auto">
              No records match your active filters. Try clearing filters or adding a new transaction.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low/60 dark:bg-slate-800/80 border-b border-outline-variant/30 dark:border-slate-800 text-[11px] font-label-md text-outline dark:text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Date · Time (PHT)</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Wallet</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-right">Amount (₱)</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20 dark:divide-slate-800 text-xs">
                {sorted.map(tx => {
                  const methodMeta = METHOD_META[tx.paymentMethod || 'Cash'] || METHOD_META['Cash'];
                  const isTransfer = tx.category === 'Transfer In' || tx.category === 'Transfer Out';
                  return (
                    <tr key={tx.id} className={`hover:bg-surface-container-low/40 dark:hover:bg-slate-800/50 transition-colors group ${isTransfer ? 'border-l-2 border-blue-400 dark:border-blue-600' : ''}`}>
                      {/* DateTime */}
                      <td className="py-3 px-4 font-label-md text-on-surface-variant dark:text-slate-300 whitespace-nowrap">
                        <div className="font-semibold">{tx.date}</div>
                        {tx.datetime && (
                          <div className="text-[10px] text-outline dark:text-slate-500 flex items-center gap-1 mt-0.5">
                            <span className="material-symbols-outlined text-[11px]">schedule</span>
                            {formatTimePHT(tx.datetime)} PHT
                          </div>
                        )}
                      </td>
                      {/* Description */}
                      <td className="py-3 px-4">
                        <div className={`font-bold text-on-surface dark:text-slate-100 flex items-center gap-1 ${isTransfer ? 'text-blue-700 dark:text-blue-300' : ''}`}>
                          {isTransfer && <span className="material-symbols-outlined text-[14px]">swap_horiz</span>}
                          {tx.title}
                        </div>
                        {tx.notes && <div className="text-[10px] text-outline dark:text-slate-500 line-clamp-1 mt-0.5">{tx.notes}</div>}
                      </td>
                      {/* Category */}
                      <td className="py-3 px-4">
                        <span className="inline-block bg-surface-container dark:bg-slate-800 text-on-surface-variant dark:text-slate-300 px-2 py-0.5 rounded-md text-[11px] font-semibold">
                          {tx.category}
                        </span>
                      </td>
                      {/* Payment Method */}
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${methodMeta.cls}`}>
                          <span className="material-symbols-outlined text-[13px]">{methodMeta.icon}</span>
                          {tx.paymentMethod || 'Cash'}
                        </span>
                      </td>
                      {/* Type */}
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1 font-bold text-[11px] ${
                          tx.type === 'Income' ? 'text-secondary dark:text-green-400' : 'text-tertiary dark:text-red-400'
                        }`}>
                          <span className="material-symbols-outlined text-[13px]">
                            {tx.type === 'Income' ? 'arrow_downward' : 'arrow_upward'}
                          </span>
                          {tx.type === 'Income' ? 'Income' : 'Expense'}
                        </span>
                      </td>
                      {/* Amount */}
                      <td className={`py-3 px-4 text-right font-label-md font-bold text-sm ${
                        tx.type === 'Income' ? 'text-secondary dark:text-green-400' : 'text-on-surface dark:text-slate-100'
                      }`}>
                        {tx.type === 'Income' ? '+' : '-'}{formatPHP(tx.amount)}
                      </td>
                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => onOpenEditModal(tx)} title="Edit"
                            className="p-1.5 text-on-surface-variant dark:text-slate-400 hover:text-primary dark:hover:text-blue-400 hover:bg-surface-container dark:hover:bg-slate-800 rounded transition-colors">
                            <span className="material-symbols-outlined text-[16px]">edit</span>
                          </button>
                          <button onClick={() => onDeleteTransaction(tx.id)} title="Delete"
                            className="p-1.5 text-on-surface-variant dark:text-slate-400 hover:text-error dark:hover:text-red-400 hover:bg-error-container/40 dark:hover:bg-red-950 rounded transition-colors">
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
