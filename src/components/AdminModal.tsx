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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E6DFD3] bg-[#FFFDF9] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E6DFD3] pb-4">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#1C1917]">
              Admin Controls & Export
            </h3>
            <p className="text-xs text-[#6B6257]">
              Add expenses or payments, export JSON/CSV, or reset to Excel
              defaults
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-[#6B6257] hover:bg-[#F3EDE2]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Add Expense */}
          <form
            onSubmit={handleAddExp}
            className="space-y-3 rounded-2xl border border-[#E6DFD3] bg-[#FAF7F2] p-4"
          >
            <h4 className="text-sm font-bold text-[#1C1917]">
              Add New Expense
            </h4>
            <input
              type="text"
              placeholder="Item name (e.g. Lassi)"
              value={item}
              onChange={(e) => setItem(e.target.value)}
              className="w-full rounded-xl border border-[#E6DFD3] bg-white px-3 py-2 text-sm"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.01"
                placeholder="Amount ₹"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl border border-[#E6DFD3] bg-white px-3 py-2 text-sm"
                required
              />
              <input
                type="text"
                placeholder="Date (e.g. 30 Nov)"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-[#E6DFD3] bg-white px-3 py-2 text-sm"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="w-full rounded-xl border border-[#E6DFD3] bg-white px-3 py-2 text-sm"
            >
              <option value="Group">Group (÷6)</option>
              <option value="Akshat+Abhiraj only">Akshat+Abhiraj only</option>
              <option value="Shubham+Aryan only">Shubham+Aryan only</option>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ExpenseType)}
                className="w-full rounded-xl border border-[#E6DFD3] bg-white px-3 py-2 text-sm"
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
                className="w-full rounded-xl border border-[#E6DFD3] bg-white px-3 py-2 text-sm"
              >
                <option value="Bank">Bank</option>
                <option value="CC">CC</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#1C1917] py-2 text-xs font-semibold text-white hover:bg-[#332E2A]"
            >
              <Plus className="h-4 w-4" /> Add Expense
            </button>
          </form>

          {/* Add Payment */}
          <form
            onSubmit={handleAddPay}
            className="space-y-3 rounded-2xl border border-[#E6DFD3] bg-[#FAF7F2] p-4"
          >
            <h4 className="text-sm font-bold text-[#1C1917]">
              Record Friend Payment
            </h4>
            <select
              value={payFrom}
              onChange={(e) =>
                setPayFrom(e.target.value as Exclude<PersonName, 'Akshat'>)
              }
              className="w-full rounded-xl border border-[#E6DFD3] bg-white px-3 py-2 text-sm"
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
                className="w-full rounded-xl border border-[#E6DFD3] bg-white px-3 py-2 text-sm"
                required
              />
              <input
                type="text"
                placeholder="Date (e.g. 02 Dec)"
                value={payDate}
                onChange={(e) => setPayDate(e.target.value)}
                className="w-full rounded-xl border border-[#E6DFD3] bg-white px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              placeholder="Mode (e.g. UPI (Slice))"
              value={payMode}
              onChange={(e) => setPayMode(e.target.value)}
              className="w-full rounded-xl border border-[#E6DFD3] bg-white px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#115E59] py-2 text-xs font-semibold text-white hover:bg-[#0F4C48]"
            >
              <Plus className="h-4 w-4" /> Add Payment
            </button>
          </form>
        </div>

        {/* Export & Reset */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6DFD3] pt-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={exportJSON}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD3] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#F3EDE2]"
            >
              <FileJson className="h-4 w-4 text-[#C2592B]" />
              Export JSON
            </button>
            <button
              onClick={exportCSV}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD3] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#F3EDE2]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#115E59]" />
              Export CSV (Excel)
            </button>
          </div>

          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Original Excel
          </button>
        </div>
      </div>
    </div>
  );
};
