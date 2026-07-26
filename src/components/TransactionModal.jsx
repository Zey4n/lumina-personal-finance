import React, { useState, useEffect } from 'react';
import { CATEGORIES, PAYMENT_METHODS, nowPHT, todayPHT } from '../services/storage';
import { learnMapping } from '../utils/categoryClassifier';

const METHOD_ICONS = {
  'Cash':          'payments',
  'GCash':         'phone_android',
  'Bank Transfer': 'account_balance',
  'Card':          'credit_card',
};

export default function TransactionModal({ isOpen, onClose, onSave, editingTransaction }) {
  const [type, setType] = useState('Expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES.Expense[0]);
  const [date, setDate] = useState(todayPHT());
  const [time, setTime] = useState(() => {
    const now = new Date();
    return now.toLocaleTimeString('en-PH', {
      timeZone: 'Asia/Manila',
      hour: '2-digit', minute: '2-digit', hour12: false
    });
  });
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type || 'Expense');
      setTitle(editingTransaction.title || '');
      setAmount(editingTransaction.amount ? editingTransaction.amount.toString() : '');
      setCategory(editingTransaction.category || CATEGORIES.Expense[0]);
      setDate(editingTransaction.date || todayPHT());
      setPaymentMethod(editingTransaction.paymentMethod || 'Cash');
      setNotes(editingTransaction.notes || '');
      // Extract time from datetime if available
      if (editingTransaction.datetime) {
        try {
          const d = new Date(editingTransaction.datetime);
          if (!isNaN(d)) {
            setTime(d.toLocaleTimeString('en-PH', {
              timeZone: 'Asia/Manila',
              hour: '2-digit', minute: '2-digit', hour12: false
            }));
          }
        } catch {}
      }
    } else {
      setType('Expense');
      setTitle('');
      setAmount('');
      setCategory(CATEGORIES.Expense[0]);
      setDate(todayPHT());
      setPaymentMethod('Cash');
      setNotes('');
      const now = new Date();
      setTime(now.toLocaleTimeString('en-PH', {
        timeZone: 'Asia/Manila',
        hour: '2-digit', minute: '2-digit', hour12: false
      }));
    }
    setError('');
  }, [editingTransaction, isOpen]);

  const handleTypeChange = (newType) => {
    setType(newType);
    if (!CATEGORIES[newType].includes(category)) {
      setCategory(CATEGORIES[newType][0]);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!title.trim()) { setError('Please enter a transaction title.'); return; }
    if (isNaN(numAmount) || numAmount <= 0) { setError('Please enter a valid amount greater than ₱0.'); return; }

    // Build PHT ISO datetime from date + time
    let datetime;
    try {
      // Combine date and time into a PH datetime string
      datetime = `${date}T${time || '00:00'}:00+08:00`;
    } catch {
      datetime = nowPHT();
    }

    const txData = {
      id: editingTransaction ? editingTransaction.id : `tx-${Date.now()}`,
      datetime,
      date,
      title: title.trim(),
      category,
      type,
      paymentMethod,
      amount: numAmount,
      status: 'Completed',
      notes: notes.trim()
    };

    onSave(txData);
    // Teach the classifier: remember this title → category mapping for future inputs
    learnMapping(title.trim(), category);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/40 dark:bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest dark:bg-slate-900 border border-outline-variant/40 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 relative card-shine dark:text-slate-100 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-outline-variant/20 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary dark:text-blue-400">
              {editingTransaction ? 'edit_note' : 'add_circle'}
            </span>
            <h3 className="font-headline-md text-base font-bold text-on-surface dark:text-slate-100">
              {editingTransaction ? 'Edit Transaction' : 'New Transaction (PHT)'}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 text-outline hover:text-on-surface dark:hover:text-white rounded-full hover:bg-surface-container dark:hover:bg-slate-800 transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {error && (
          <div className="p-2.5 bg-error-container dark:bg-red-950 text-on-error-container dark:text-red-300 rounded-lg text-xs font-semibold flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">error</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Type Toggle */}
          <div>
            <label className="block text-outline dark:text-slate-400 font-label-md uppercase tracking-wider mb-1.5">Transaction Type</label>
            <div className="grid grid-cols-2 gap-2 bg-surface-container dark:bg-slate-800 p-1 rounded-lg">
              <button type="button" onClick={() => handleTypeChange('Income')}
                className={`py-2 rounded-md font-bold transition-all text-center ${type === 'Income' ? 'bg-secondary text-on-secondary shadow-sm' : 'text-on-surface-variant dark:text-slate-300'}`}>
                + Savings / Income
              </button>
              <button type="button" onClick={() => handleTypeChange('Expense')}
                className={`py-2 rounded-md font-bold transition-all text-center ${type === 'Expense' ? 'bg-tertiary text-on-tertiary shadow-sm' : 'text-on-surface-variant dark:text-slate-300'}`}>
                - Expense
              </button>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-outline dark:text-slate-400 font-label-md uppercase tracking-wider mb-1">Title / Description *</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. SM Supermarket Groceries"
              className="w-full bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 focus:border-primary rounded-lg px-3 py-2 text-sm text-on-surface dark:text-slate-100 outline-none" required />
          </div>

          {/* Amount + Category */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-outline dark:text-slate-400 font-label-md uppercase tracking-wider mb-1">Amount (₱) *</label>
              <input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 focus:border-primary rounded-lg px-3 py-2 text-sm font-label-md text-on-surface dark:text-slate-100 outline-none" required />
            </div>
            <div>
              <label className="block text-outline dark:text-slate-400 font-label-md uppercase tracking-wider mb-1">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-semibold text-on-surface dark:text-slate-100 outline-none">
                {CATEGORIES[type].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-outline dark:text-slate-400 font-label-md uppercase tracking-wider mb-1.5">Payment Method / Wallet</label>
            <div className="grid grid-cols-4 gap-2">
              {PAYMENT_METHODS.map(m => (
                <button key={m} type="button" onClick={() => setPaymentMethod(m)}
                  className={`flex flex-col items-center gap-1 py-2.5 rounded-lg border font-bold text-[11px] transition-all ${
                    paymentMethod === m
                      ? 'bg-primary dark:bg-blue-600 text-on-primary border-primary dark:border-blue-600'
                      : 'border-outline-variant/40 dark:border-slate-700 text-on-surface-variant dark:text-slate-300 hover:border-primary bg-surface-container dark:bg-slate-800'
                  }`}>
                  <span className="material-symbols-outlined text-[18px]">{METHOD_ICONS[m]}</span>
                  <span>{m}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Date + Time (PHT) */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-outline dark:text-slate-400 font-label-md uppercase tracking-wider mb-1">Date (PHT)</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
                className="w-full bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 focus:border-primary rounded-lg px-3 py-2 text-xs text-on-surface dark:text-slate-100 outline-none" />
            </div>
            <div>
              <label className="block text-outline dark:text-slate-400 font-label-md uppercase tracking-wider mb-1">Time (PHT, 24h)</label>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)}
                className="w-full bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 focus:border-primary rounded-lg px-3 py-2 text-xs text-on-surface dark:text-slate-100 outline-none" />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-outline dark:text-slate-400 font-label-md uppercase tracking-wider mb-1">Additional Notes</label>
            <textarea rows="2" value={notes} onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes..."
              className="w-full bg-surface-container-low dark:bg-slate-800 border border-outline-variant/30 dark:border-slate-700 focus:border-primary rounded-lg px-3 py-2 text-xs text-on-surface dark:text-slate-100 outline-none resize-none"></textarea>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-2 pt-2 border-t border-outline-variant/20 dark:border-slate-800">
            <button type="button" onClick={onClose}
              className="px-4 py-2 bg-surface-container dark:bg-slate-800 text-on-surface dark:text-slate-300 hover:bg-surface-container-high rounded-lg font-bold transition-all">
              Cancel
            </button>
            <button type="submit"
              className="px-4 py-2 bg-primary text-on-primary hover:bg-primary-container rounded-lg font-bold transition-all shadow-md active:scale-95">
              {editingTransaction ? 'Save Changes' : 'Add Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
