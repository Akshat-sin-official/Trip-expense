import React, { useState } from 'react';
import {
  X,
  Plus,
  RotateCcw,
  FileJson,
  FileSpreadsheet,
} from 'lucide-react';
import {
  ExpenseCategory,
  ExpenseItem,
  ExpenseType,
  FriendPayment,
  PersonName,
} from '../types';
import { FRIENDS } from '../utils/calculations';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: ExpenseItem[];
  payments: FriendPayment[];
  onAddExpense: (exp: ExpenseItem) => void;
  onAddPayment: (pay: FriendPayment) => void;
  onReset: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  expenses,
  payments,
  onAddExpense,
  onAddPayment,
  onReset,
}) => {
  const [item, setItem] = useState('');
  const [date, setDate] = useState('30 Nov');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Group');
  const [type, setType] = useState<ExpenseType>('Food & Chai');
  const [paidVia, setPaidVia] = useState('Bank');

  const [payFrom, setPayFrom] =
    useState<Exclude<PersonName, 'Akshat'>>('Abhijit');
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState('02 Dec');
  const [payMode, setPayMode] = useState('UPI (Slice)');

  if (!isOpen) return null;

  const handleAddExp = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (!item.trim() || isNaN(num) || num <= 0) return;
    onAddExpense({
      id: `exp-custom-${Date.now()}`,
      date: date.trim() || '-',
      item: item.trim(),
      amount: num,
      category,
      type,
      include: true,
      paidViaLabel: paidVia,
      paidBy: 'Akshat',
      verificationStatus:
        paidVia === 'Cash'
          ? 'cash'
          : paidVia === 'CC'
            ? 'cc'
            : 'unverified',
    });
    setItem('');
    setAmount('');
  };

  const handleAddPay = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(payAmount);
    if (isNaN(num) || num <= 0) return;
    onAddPayment({
      id: `pay-custom-${Date.now()}`,
      from: payFrom,
      to: 'Akshat',
      amount: num,
      date: payDate.trim() || '02 Dec',
      mode: payMode,
      status: 'needs_review',
    });
    setPayAmount('');
  };

  const exportJSON = () => {
    const blob = new Blob(
      [JSON.stringify({ expenses, payments }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'trip_settlement_export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCSV = () => {
    const header = [
      'Date',
      'Item',
      'Amount',
      'Category',
      'Type',
      'Include',
      'Paid Via',
      'Paid By',
      'Status',
    ];
    const rows = expenses.map((e) => [
      e.date,
      `"${e.item.replace(/"/g, '""')}"`,
      e.amount.toString(),
      `"${e.category}"`,
      `"${e.type}"`,
      e.include ? '1' : '0',
      `"${e.paidViaLabel.replace(/"/g, '""')}"`,
      e.paidBy,
      e.verificationStatus,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'trip_settlement_expenses.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-zinc-400 bg-white p-5">
        <div className="flex items-center justify-between border-b border-zinc-300 pb-3">
          <div>
            <h3 className="text-base font-bold text-zinc-900">
              Admin Controls & Export
            </h3>
            <p className="text-xs text-zinc-500">
              Add expenses or payments, export JSON/CSV, or reset to Excel
              defaults
            </p>
          </div>
          <button
            onClick={onClose}
            className="border border-zinc-300 p-1.5 text-zinc-600 hover:bg-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <form
            onSubmit={handleAddExp}
            className="space-y-2.5 border border-zinc-300 bg-[#FAFAFA] p-4"
          >
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
              Add New Expense
            </h4>
            <input
              type="text"
              placeholder="Item name (e.g. Lassi)"
              value={item}
              onChange={(e) => setItem(e.target.value)}
              className="w-full border border-zinc-300 bg-white px-2.5 py-1.5 text-sm"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.01"
                placeholder="Amount ₹"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full border border-zinc-300 bg-white px-2.5 py-1.5 text-sm"
                required
              />
              <input
                type="text"
                placeholder="Date (e.g. 30 Nov)"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full border border-zinc-300 bg-white px-2.5 py-1.5 text-sm"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="w-full border border-zinc-300 bg-white px-2.5 py-1.5 text-sm"
            >
              <option value="Group">Group (÷6)</option>
              <option value="Akshat+Abhiraj only">Akshat+Abhiraj only</option>
              <option value="Shubham+Aryan only">Shubham+Aryan only</option>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ExpenseType)}
                className="w-full border border-zinc-300 bg-white px-2.5 py-1.5 text-sm"
              >
                <option value="Food & Chai">Food & Chai</option>
                <option value="Fuel & Tolls">Fuel & Tolls</option>
                <option value="Bikes & Transport">Bikes & Transport</option>
                <option value="Stay & Room">Stay & Room</option>
                <option value="Tickets & Prashad">Tickets & Prashad</option>
              </select>
              <select
                value={paidVia}
                onChange={(e) => setPaidVia(e.target.value)}
                className="w-full border border-zinc-300 bg-white px-2.5 py-1.5 text-sm"
              >
                <option value="Bank">Bank</option>
                <option value="CC">CC</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 bg-zinc-900 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              <Plus className="h-4 w-4" /> Add Expense
            </button>
          </form>

          <form
            onSubmit={handleAddPay}
            className="space-y-2.5 border border-zinc-300 bg-[#FAFAFA] p-4"
          >
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
              Record Friend Payment
            </h4>
            <select
              value={payFrom}
              onChange={(e) =>
                setPayFrom(e.target.value as Exclude<PersonName, 'Akshat'>)
              }
              className="w-full border border-zinc-300 bg-white px-2.5 py-1.5 text-sm"
            >
              {FRIENDS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.01"
                placeholder="Amount ₹"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className="w-full border border-zinc-300 bg-white px-2.5 py-1.5 text-sm"
                required
              />
              <input
                type="text"
                placeholder="Date (e.g. 02 Dec)"
                value={payDate}
                onChange={(e) => setPayDate(e.target.value)}
                className="w-full border border-zinc-300 bg-white px-2.5 py-1.5 text-sm"
              />
            </div>
            <input
              type="text"
              placeholder="Mode (e.g. UPI (Slice))"
              value={payMode}
              onChange={(e) => setPayMode(e.target.value)}
              className="w-full border border-zinc-300 bg-white px-2.5 py-1.5 text-sm"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 bg-[#115E59] py-2 text-xs font-semibold text-white hover:bg-[#0F4C48]"
            >
              <Plus className="h-4 w-4" /> Add Payment
            </button>
          </form>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-300 pt-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={exportJSON}
              className="inline-flex items-center gap-1.5 border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-100"
            >
              <FileJson className="h-3.5 w-3.5 text-[#C2592B]" />
              Export JSON
            </button>
            <button
              onClick={exportCSV}
              className="inline-flex items-center gap-1.5 border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-100"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#115E59]" />
              Export CSV (Excel)
            </button>
          </div>

          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Original Excel
          </button>
        </div>
      </div>
    </div>
  );
};
