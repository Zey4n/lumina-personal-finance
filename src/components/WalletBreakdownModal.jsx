import React from 'react';
import { formatPHP, computeWalletBalances, PAYMENT_METHODS } from '../services/storage';

const METHOD_META = {
  'Cash':          { icon: 'payments',        color: '#16a34a', bg: 'bg-green-50 dark:bg-green-950',   text: 'text-green-700 dark:text-green-300',   border: 'border-green-200 dark:border-green-800' },
  'GCash':         { icon: 'phone_android',   color: '#2563eb', bg: 'bg-blue-50 dark:bg-blue-950',     text: 'text-blue-700 dark:text-blue-400',     border: 'border-blue-200 dark:border-blue-800' },
  'Bank Transfer': { icon: 'account_balance', color: '#4338ca', bg: 'bg-indigo-50 dark:bg-indigo-950', text: 'text-indigo-700 dark:text-indigo-400', border: 'border-indigo-200 dark:border-indigo-800' },
  'Card':          { icon: 'credit_card',     color: '#7c3aed', bg: 'bg-purple-50 dark:bg-purple-950', text: 'text-purple-700 dark:text-purple-400', border: 'border-purple-200 dark:border-purple-800' },
};

export default function WalletBreakdownModal({ isOpen, onClose, transactions }) {
  if (!isOpen) return null;

  const walletBalances = computeWalletBalances(transactions);

  // Grand totals (transfers excluded)
  const grandRealIncome   = walletBalances.reduce((a, w) => a + w.income, 0);
  const grandRealExpense  = walletBalances.reduce((a, w) => a + w.expense, 0);
  const grandNetBalance   = walletBalances.reduce((a, w) => a + w.balance, 0);
  const totalTransferVol  = walletBalances.reduce((a, w) => a + w.transferOut, 0); // in = out globally

  return (
    <div className="fixed inset-0 z-50 bg-black/40 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-outline-variant/20 dark:border-slate-800 sticky top-0 bg-surface-container-lowest dark:bg-slate-900 z-10">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary dark:text-blue-400 text-[22px]">account_balance_wallet</span>
            <div>
              <h3 className="font-bold text-base text-on-surface dark:text-slate-100">Wallet Balances Breakdown</h3>
              <p className="text-[11px] text-outline dark:text-slate-400">Per-wallet net balances · Transfers are neutral</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-outline hover:text-on-surface dark:hover:text-white rounded-full hover:bg-surface-container dark:hover:bg-slate-800 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Summary Banner */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-secondary-fixed/30 dark:bg-green-950/60 rounded-lg p-3 text-center">
              <p className="text-[10px] font-label-md text-outline dark:text-slate-400 uppercase tracking-wider">Real Income</p>
              <p className="font-bold text-base text-secondary dark:text-green-400 mt-0.5">+{formatPHP(grandRealIncome)}</p>
              <p className="text-[10px] text-outline dark:text-slate-500">excl. transfers</p>
            </div>
            <div className="bg-error-container/30 dark:bg-red-950/60 rounded-lg p-3 text-center">
              <p className="text-[10px] font-label-md text-outline dark:text-slate-400 uppercase tracking-wider">Real Expenses</p>
              <p className="font-bold text-base text-tertiary dark:text-red-400 mt-0.5">-{formatPHP(grandRealExpense)}</p>
              <p className="text-[10px] text-outline dark:text-slate-500">excl. transfers</p>
            </div>
            <div className="bg-primary/10 dark:bg-blue-950/60 rounded-lg p-3 text-center">
              <p className="text-[10px] font-label-md text-outline dark:text-slate-400 uppercase tracking-wider">Net Balance</p>
              <p className={`font-bold text-base mt-0.5 ${grandNetBalance >= 0 ? 'text-primary dark:text-blue-400' : 'text-error dark:text-red-400'}`}>
                {grandNetBalance >= 0 ? '+' : ''}{formatPHP(grandNetBalance)}
              </p>
              <p className="text-[10px] text-outline dark:text-slate-500">all wallets</p>
            </div>
          </div>

          {/* Transfer Volume Note */}
          {totalTransferVol > 0 && (
            <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/50 rounded-lg px-3 py-2 text-xs">
              <span className="material-symbols-outlined text-blue-600 dark:text-blue-400 text-[16px]">swap_horiz</span>
              <span className="text-blue-700 dark:text-blue-300">
                <strong>{formatPHP(totalTransferVol)}</strong> total transferred between wallets — this moves money but does <strong>not</strong> change your net balance.
              </span>
            </div>
          )}

          {/* Per-Wallet Breakdowns */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-on-surface-variant dark:text-slate-300 uppercase tracking-wide">Wallet Details</h4>

            {walletBalances.length === 0 && (
              <p className="text-xs text-outline dark:text-slate-400 text-center py-4">No transactions recorded yet.</p>
            )}

            {walletBalances.map(w => {
              const meta = METHOD_META[w.method] || METHOD_META['Cash'];
              const hasTransfers = w.transferIn > 0 || w.transferOut > 0;
              return (
                <div key={w.method} className={`rounded-xl border ${meta.border} overflow-hidden`}>
                  {/* Wallet Header */}
                  <div className={`flex items-center justify-between px-4 py-3 ${meta.bg}`}>
                    <div className="flex items-center gap-2.5">
                      <span className={`material-symbols-outlined text-[20px] ${meta.text}`}>{meta.icon}</span>
                      <div>
                        <p className={`font-bold text-sm ${meta.text}`}>{w.method}</p>
                        <p className="text-[10px] text-outline dark:text-slate-500">{w.txCount} transaction{w.txCount !== 1 ? 's' : ''}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-label-md font-bold text-base ${w.balance >= 0 ? meta.text : 'text-error dark:text-red-400'}`}>
                        {w.balance >= 0 ? '+' : ''}{formatPHP(w.balance)}
                      </p>
                      <p className="text-[10px] text-outline dark:text-slate-500">net balance</p>
                    </div>
                  </div>

                  {/* Wallet Breakdown Rows */}
                  <div className="px-4 py-2.5 bg-white/60 dark:bg-slate-900/60 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-secondary dark:text-green-400 font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[13px]">add_circle</span>
                        Income (real)
                      </span>
                      <span className="font-label-md font-semibold text-secondary dark:text-green-400">+{formatPHP(w.income)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-tertiary dark:text-red-400 font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[13px]">remove_circle</span>
                        Expenses (real)
                      </span>
                      <span className="font-label-md font-semibold text-tertiary dark:text-red-400">-{formatPHP(w.expense)}</span>
                    </div>
                    {hasTransfers && (
                      <>
                        {w.transferIn > 0 && (
                          <div className="flex justify-between text-xs">
                            <span className="text-blue-600 dark:text-blue-400 font-semibold flex items-center gap-1">
                              <span className="material-symbols-outlined text-[13px]">call_received</span>
                              Received transfers
                            </span>
                            <span className="font-label-md font-semibold text-blue-600 dark:text-blue-400">+{formatPHP(w.transferIn)}</span>
                          </div>
                        )}
                        {w.transferOut > 0 && (
                          <div className="flex justify-between text-xs">
                            <span className="text-orange-600 dark:text-orange-400 font-semibold flex items-center gap-1">
                              <span className="material-symbols-outlined text-[13px]">call_made</span>
                              Sent transfers
                            </span>
                            <span className="font-label-md font-semibold text-orange-600 dark:text-orange-400">-{formatPHP(w.transferOut)}</span>
                          </div>
                        )}
                      </>
                    )}
                    <div className="border-t border-outline-variant/20 dark:border-slate-700 pt-1.5 flex justify-between text-xs font-bold">
                      <span className="text-on-surface dark:text-slate-100">Net Wallet Balance</span>
                      <span className={`font-label-md ${w.balance >= 0 ? meta.text : 'text-error dark:text-red-400'}`}>
                        {w.balance >= 0 ? '+' : ''}{formatPHP(w.balance)}
                      </span>
                    </div>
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
