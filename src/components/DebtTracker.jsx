import React, { useState } from 'react';
import { formatPHP, PAYMENT_METHODS, formatDatePHT } from '../services/storage';

const METHOD_ICONS = {
  'Cash':          { icon: 'payments',        color: 'text-green-600 dark:text-green-400', bg: 'bg-green-100/60 dark:bg-green-950', border: 'border-green-300 dark:border-green-800' },
  'GCash':         { icon: 'phone_android',   color: 'text-blue-600 dark:text-blue-400',   bg: 'bg-blue-100/60 dark:bg-blue-950',   border: 'border-blue-300 dark:border-blue-800' },
  'Bank Transfer': { icon: 'account_balance', color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-100/60 dark:bg-indigo-950', border: 'border-indigo-300 dark:border-indigo-800' },
  'Card':          { icon: 'credit_card',     color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-100/60 dark:bg-purple-950', border: 'border-purple-300 dark:border-purple-800' },
};

export default function DebtTracker({
  debts,
  onOpenAddDebtModal,
  onOpenEditDebtModal,
  onDeleteDebt,
  onPayInstallment
}) {
  const [payingDebt, setPayingDebt] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState('GCash');

  const unpaidDebts = debts.filter((d) => d.status !== 'Paid');
  const paidDebts = debts.filter((d) => d.status === 'Paid');

  // Sort unpaid debts: EARLIEST due date first -> FARTHEST due date last
  const sortedUnpaidDebts = [...unpaidDebts].sort((a, b) => {
    const timeA = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
    const timeB = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
    return timeA - timeB;
  });

  // Sort paid debts: newest paid date first
  const sortedPaidDebts = [...paidDebts].sort((a, b) => {
    const timeA = a.paidDate || a.dueDate ? new Date(a.paidDate || a.dueDate).getTime() : 0;
    const timeB = b.paidDate || b.dueDate ? new Date(b.paidDate || b.dueDate).getTime() : 0;
    return timeB - timeA;
  });

  const totalUnpaid = unpaidDebts.reduce((acc, d) => acc + d.amount, 0);
  const totalPaid = paidDebts.reduce((acc, d) => acc + d.amount, 0);

  const handleConfirmPay = () => {
    if (!payingDebt) return;
    onPayInstallment(payingDebt, selectedMethod);
    setPayingDebt(null);
  };

  return (
    <div className="space-y-stack-lg max-w-[1200px] mx-auto">
      {/* HEADER SECTION */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display text-display text-on-surface dark:text-slate-100">
            Debts & Scheduled Installments
          </h2>
          <p className="font-body-lg text-on-surface-variant dark:text-slate-400">
            Ordered from <strong>earliest due date to farthest due date</strong>. Pay via Cash or GCash to auto-deduct balance.
          </p>
        </div>
        <button
          onClick={onOpenAddDebtModal}
          className="flex items-center gap-2 bg-primary dark:bg-blue-600 text-on-primary px-4 py-2.5 rounded-lg font-bold text-label-md hover:shadow-md transition-all active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">event_upcoming</span>
          New Scheduled Due
        </button>
      </div>

      {/* METRICS SUMMARY CARDS */}
      <div className="grid grid-cols-12 gap-6">
        {/* TOTAL UNPAID DUES */}
        <div className="col-span-12 md:col-span-4 bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-6 shadow-sm card-shine">
          <div className="flex justify-between items-start">
            <div>
              <span className="font-label-md text-label-md text-outline dark:text-slate-400 uppercase tracking-widest">
                Total Unpaid Dues
              </span>
              <h3 className="font-display text-[32px] font-extrabold text-tertiary dark:text-red-400 mt-2">
                {formatPHP(totalUnpaid)}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-error-container/40 dark:bg-red-950 flex items-center justify-center text-tertiary dark:text-red-400">
              <span className="material-symbols-outlined text-[22px]">pending_actions</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-outline-variant/20 dark:border-slate-800 flex justify-between text-xs text-on-surface-variant dark:text-slate-400">
            <span>Pending Schedules:</span>
            <span className="font-bold text-on-surface dark:text-slate-200">{unpaidDebts.length} Items</span>
          </div>
        </div>

        {/* TOTAL PAID DUES */}
        <div className="col-span-12 md:col-span-4 bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-6 shadow-sm card-shine">
          <div className="flex justify-between items-start">
            <div>
              <span className="font-label-md text-label-md text-outline dark:text-slate-400 uppercase tracking-widest">
                Settled / Paid Dues
              </span>
              <h3 className="font-display text-[32px] font-extrabold text-secondary dark:text-green-400 mt-2">
                {formatPHP(totalPaid)}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-secondary-container/40 dark:bg-green-950 flex items-center justify-center text-secondary dark:text-green-400">
              <span className="material-symbols-outlined text-[22px]">task_alt</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-outline-variant/20 dark:border-slate-800 flex justify-between text-xs text-on-surface-variant dark:text-slate-400">
            <span>Completed Payments:</span>
            <span className="font-bold text-secondary dark:text-green-400">{paidDebts.length} Settled</span>
          </div>
        </div>

        {/* QUICK COMMAND INFO */}
        <div className="col-span-12 md:col-span-4 bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-6 shadow-sm card-shine flex flex-col justify-between">
          <div>
            <span className="font-label-md text-label-md text-outline dark:text-slate-400 uppercase tracking-widest">
              Quick Terminal Schedule
            </span>
            <div className="mt-2 bg-surface-container dark:bg-slate-800 p-2.5 rounded-lg border border-outline-variant/30 dark:border-slate-700">
              <code className="text-xs text-blue-600 dark:text-blue-400 font-bold block">
                schedule 1633.75 October15
              </code>
              <p className="text-[11px] text-outline dark:text-slate-400 mt-1">
                Type in dashboard terminal to instantly schedule a due date.
              </p>
            </div>
          </div>
          <p className="text-[11px] text-on-surface-variant dark:text-slate-400 mt-3 pt-2 border-t border-outline-variant/20 dark:border-slate-800">
            Sorted from earliest due date to farthest due date.
          </p>
        </div>
      </div>

      {/* UNPAID SCHEDULED DUES LIST VIEW */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-headline-md text-xl font-bold text-on-surface dark:text-slate-100 flex items-center gap-2">
            <span className="material-symbols-outlined text-tertiary dark:text-red-400">schedule</span>
            Upcoming / Unpaid Schedules ({sortedUnpaidDebts.length})
          </h3>
          <span className="text-xs text-outline dark:text-slate-400 font-semibold flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">swap_vert</span>
            Sorted: Earliest → Farthest Due Date
          </span>
        </div>

        {sortedUnpaidDebts.length === 0 ? (
          <div className="bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl p-8 text-center text-xs text-outline dark:text-slate-400">
            No pending scheduled dues! Use terminal command <code className="text-blue-600 dark:text-blue-400 font-bold">schedule 1633.75 October15</code> or click "New Scheduled Due" above.
          </div>
        ) : (
          <div className="bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/60 dark:bg-slate-800/80 border-b border-outline-variant/30 dark:border-slate-800 text-[11px] font-label-md text-outline dark:text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Due Date</th>
                    <th className="py-3 px-4">Schedule Title & Details</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Amount Due (₱)</th>
                    <th className="py-3 px-4 text-right">Action / Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20 dark:divide-slate-800 text-xs">
                  {sortedUnpaidDebts.map((debt, index) => (
                    <tr key={debt.id} className="hover:bg-surface-container-low/40 dark:hover:bg-slate-800/50 transition-colors group">
                      {/* Due Date Column */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center ${
                            index === 0
                              ? 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 ring-2 ring-red-400'
                              : 'bg-surface-container dark:bg-slate-800 text-outline dark:text-slate-400'
                          }`}>
                            #{index + 1}
                          </span>
                          <div>
                            <span className="font-bold text-sm text-on-surface dark:text-slate-100 block">
                              {formatDatePHT(debt.dueDate)}
                            </span>
                            {index === 0 && (
                              <span className="text-[10px] font-bold text-red-600 dark:text-red-400 flex items-center gap-0.5">
                                <span className="material-symbols-outlined text-[11px]">priority_high</span>
                                Next Due
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Title & Notes Column */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-sm text-on-surface dark:text-slate-100">
                          {debt.title}
                        </div>
                        {debt.notes && (
                          <div className="text-[11px] text-outline dark:text-slate-400 mt-0.5 line-clamp-1">
                            "{debt.notes}"
                          </div>
                        )}
                      </td>

                      {/* Category Column */}
                      <td className="py-3.5 px-4">
                        <span className="bg-surface-container dark:bg-slate-800 text-on-surface-variant dark:text-slate-300 px-2 py-0.5 rounded text-[11px] font-semibold">
                          {debt.category || 'Debt/Installment'}
                        </span>
                      </td>

                      {/* Amount Due Column */}
                      <td className="py-3.5 px-4">
                        <span className="font-display font-extrabold text-base text-tertiary dark:text-red-400">
                          {formatPHP(debt.amount)}
                        </span>
                      </td>

                      {/* Actions Column */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setPayingDebt(debt);
                              setSelectedMethod('GCash');
                            }}
                            className="bg-secondary dark:bg-green-600 hover:bg-secondary/90 text-on-secondary font-bold px-3 py-1.5 rounded-lg text-xs shadow-sm transition-all active:scale-95 flex items-center gap-1 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[14px]">payments</span>
                            Pay Now
                          </button>
                          <button
                            onClick={() => onOpenEditDebtModal(debt)}
                            title="Edit"
                            className="p-1.5 text-outline dark:text-slate-400 hover:text-primary dark:hover:text-blue-400 hover:bg-surface-container dark:hover:bg-slate-800 rounded transition-colors"
                          >
                            <span className="material-symbols-outlined text-[16px]">edit</span>
                          </button>
                          <button
                            onClick={() => onDeleteDebt(debt.id)}
                            title="Delete"
                            className="p-1.5 text-outline dark:text-slate-400 hover:text-error dark:hover:text-red-400 hover:bg-error-container/30 dark:hover:bg-red-950 rounded transition-colors"
                          >
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* SETTLED / PAID DEBTS ARCHIVE LIST VIEW */}
      {sortedPaidDebts.length > 0 && (
        <div className="space-y-3 pt-6 border-t border-outline-variant/20 dark:border-slate-800">
          <h3 className="font-headline-md text-base font-bold text-on-surface dark:text-slate-300 flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary dark:text-green-400">check_circle</span>
            Paid Dues & Settled History ({sortedPaidDebts.length})
          </h3>

          <div className="bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/60 dark:bg-slate-800/80 border-b border-outline-variant/30 dark:border-slate-800 text-[11px] font-label-md text-outline dark:text-slate-400 uppercase tracking-wider">
                    <th className="py-2.5 px-4">Title</th>
                    <th className="py-2.5 px-4">Due Date</th>
                    <th className="py-2.5 px-4">Paid Date</th>
                    <th className="py-2.5 px-4">Wallet Used</th>
                    <th className="py-2.5 px-4 text-right">Amount Settled</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20 dark:divide-slate-800 text-xs">
                  {sortedPaidDebts.map((debt) => {
                    const meta = METHOD_ICONS[debt.paymentMethod || 'GCash'] || METHOD_ICONS['GCash'];
                    return (
                      <tr key={debt.id} className="hover:bg-surface-container-low/40 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="py-2.5 px-4 font-bold text-on-surface dark:text-slate-100">{debt.title}</td>
                        <td className="py-2.5 px-4 text-outline dark:text-slate-400">{formatDatePHT(debt.dueDate)}</td>
                        <td className="py-2.5 px-4 text-secondary dark:text-green-400 font-semibold">
                          {debt.paidDate ? formatDatePHT(debt.paidDate) : 'Paid'}
                        </td>
                        <td className="py-2.5 px-4">
                          <span className={`inline-flex items-center gap-1 font-bold text-[11px] ${meta.color}`}>
                            <span className="material-symbols-outlined text-[13px]">{meta.icon}</span>
                            {debt.paymentMethod || 'GCash'}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-right font-bold text-secondary dark:text-green-400">
                          {formatPHP(debt.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT METHOD SELECTION MODAL */}
      {payingDebt && (
        <div className="fixed inset-0 z-50 bg-black/40 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-outline-variant/20 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary dark:text-green-400">account_balance_wallet</span>
                <h3 className="font-bold text-base text-on-surface dark:text-slate-100">Pay Scheduled Item</h3>
              </div>
              <button
                onClick={() => setPayingDebt(null)}
                className="p-1 text-outline hover:text-on-surface dark:hover:text-white rounded-full hover:bg-surface-container dark:hover:bg-slate-800 transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="bg-surface-container-low dark:bg-slate-800/60 p-4 rounded-xl space-y-1">
              <p className="text-xs text-outline dark:text-slate-400">Paying for:</p>
              <h4 className="font-bold text-base text-on-surface dark:text-slate-100">{payingDebt.title}</h4>
              <p className="font-display font-extrabold text-xl text-tertiary dark:text-red-400">{formatPHP(payingDebt.amount)}</p>
              <p className="text-[11px] text-outline dark:text-slate-400 pt-1">Due date: {formatDatePHT(payingDebt.dueDate)}</p>
            </div>

            {/* Wallet Selection Buttons */}
            <div>
              <label className="block text-xs font-bold text-on-surface dark:text-slate-200 uppercase tracking-wider mb-2">
                Select Wallet / Payment Mode to Deduct:
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {PAYMENT_METHODS.map((method) => {
                  const meta = METHOD_ICONS[method] || METHOD_ICONS['Cash'];
                  const isSelected = selectedMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setSelectedMethod(method)}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? `bg-primary/10 dark:bg-blue-950 ${meta.border} shadow-sm ring-2 ring-primary`
                          : 'bg-surface-container dark:bg-slate-800 border-outline-variant/30 dark:border-slate-700 hover:border-primary'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${meta.bg}`}>
                        <span className={`material-symbols-outlined text-[18px] ${meta.color}`}>{meta.icon}</span>
                      </div>
                      <div>
                        <p className="font-bold text-xs text-on-surface dark:text-slate-100">{method}</p>
                        <p className="text-[10px] text-outline dark:text-slate-400">{isSelected ? 'Selected' : 'Deduct balance'}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 rounded-xl text-[11px] text-amber-800 dark:text-amber-300 flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-amber-600 dark:text-amber-400">info</span>
              <span>
                Paying this will log an <strong>Expense ({formatPHP(payingDebt.amount)})</strong> under <strong>{selectedMethod}</strong>, automatically deducting it from your balance.
              </span>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-2 border-t border-outline-variant/20 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setPayingDebt(null)}
                className="px-4 py-2 bg-surface-container dark:bg-slate-800 text-on-surface dark:text-slate-300 rounded-lg font-bold text-xs hover:bg-surface-container-high transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPay}
                className="px-4 py-2 bg-secondary dark:bg-green-600 text-on-secondary font-bold text-xs rounded-lg shadow-md hover:bg-secondary/90 transition-all active:scale-95 flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[16px]">check</span>
                Confirm Payment & Deduct {selectedMethod}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
