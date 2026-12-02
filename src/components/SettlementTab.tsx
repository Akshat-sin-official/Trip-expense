import React, { useState } from 'react';
import {
  ArrowRight,
  Copy,
  Check,
  MessageCircle,
  Info,
  ExternalLink,
} from 'lucide-react';
import { PersonName } from '../types';
import {
  FRIENDS,
  TripCalculationResult,
  buildUpiPayLink,
  formatINR,
  formatINRCompact,
} from '../utils/calculations';
import { TRIP_META } from '../data/tripData';

interface SettlementTabProps {
  calc: TripCalculationResult;
}

export const SettlementTab: React.FC<SettlementTabProps> = ({ calc }) => {
  const [netted, setNetted] = useState(false);
  const [upiId, setUpiId] = useState(TRIP_META.upiPlaceholder);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const transfers = netted ? calc.transfersNetted : calc.transfersStandard;

  const buildWhatsAppMessage = (friend: Exclude<PersonName, 'Akshat'>) => {
    const s = calc.summaries[friend];
    const base = `Hi ${friend}, your Vrindavan trip share is ${formatINR(s.totalShare)}. You've paid ${formatINRCompact(s.paidToAkshat)}. Pending: ${formatINR(s.owesAkshat)}. UPI: ${upiId}`;
    if (friend === 'Shubham' && calc.bikeReimbursementToShubham > 0) {
      if (netted) {
        const net = calc.bikeReimbursementToShubham - s.owesAkshat;
        return `Hi Shubham, your trip share is ${formatINR(s.totalShare)} (paid ${formatINRCompact(s.paidToAkshat)}, pending ${formatINR(s.owesAkshat)}). Since you paid ₹550 for the bike, after netting I'll send you ${formatINR(net)}!`;
      }
      return `${base} (Note: I will separately reimburse you ${formatINRCompact(calc.bikeReimbursementToShubham)} for the Mrityunjay+Abhijit bike.)`;
    }
    return base;
  };

  const copyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Transfer Plan Table */}
      <section className="border border-zinc-300 bg-white">
        <div className="flex flex-col gap-2 border-b border-zinc-300 bg-[#F4F4F5] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-700">
            Settlement Plan · {transfers.length} Transfers
          </span>

          <div className="inline-flex border border-zinc-300 bg-white">
            <button
              onClick={() => setNetted(false)}
              className={`px-3 py-1 text-xs font-semibold transition-colors ${
                !netted
                  ? 'bg-[#115E59] text-white'
                  : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              Standard (₹550 separate)
            </button>
            <button
              onClick={() => setNetted(true)}
              className={`border-l border-zinc-300 px-3 py-1 text-xs font-semibold transition-colors ${
                netted
                  ? 'bg-[#115E59] text-white'
                  : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              Netted (5 transfers)
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="excel-table min-w-[620px] text-left text-xs sm:text-sm">
            <thead>
              <tr>
                <th className="px-3 py-2">From</th>
                <th className="px-3 py-2">To</th>
                <th className="px-3 py-2">Reason</th>
                <th className="px-3 py-2 text-right">Amount</th>
                <th className="px-3 py-2 text-right">UPI Action</th>
              </tr>
            </thead>
            <tbody>
              {transfers.map((t) => {
                const isReimb =
                  t.kind === 'akshat_to_shubham' || t.kind === 'netted';
                return (
                  <tr
                    key={t.id}
                    className={isReimb ? 'bg-teal-50/50' : 'hover:bg-zinc-50'}
                  >
                    <td className="px-3 py-2.5 font-semibold text-zinc-900">
                      {t.from}
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-zinc-900">
                      <span className="inline-flex items-center gap-1.5">
                        <ArrowRight className="h-3.5 w-3.5 text-[#C2592B]" />
                        {t.to}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-zinc-600">
                      {t.reason}
                    </td>
                    <td className="font-mono-num px-3 py-2.5 text-right font-bold text-zinc-950">
                      {formatINR(t.amount)}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      {t.to === 'Akshat' ? (
                        <a
                          href={buildUpiPayLink(
                            upiId,
                            'Akshat Singh',
                            t.amount,
                            `Vrindavan Trip - ${t.from}`
                          )}
                          className="inline-flex items-center gap-1 bg-[#115E59] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#0F4C48]"
                        >
                          Pay via UPI
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-[11px] font-medium text-teal-800">
                          Akshat → Shubham
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-start gap-2 border-t border-zinc-200 bg-[#FAFAFA] px-4 py-2.5 text-xs text-zinc-600">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C2592B]" />
          <span>
            All amounts are rounded to 2 decimal places. A ₹0.01 rounding
            difference across ÷6 splits is normal.
          </span>
        </div>
      </section>

      {/* WhatsApp Message Generator */}
      <section className="border border-zinc-300 bg-white">
        <div className="flex flex-col gap-2 border-b border-zinc-300 bg-[#F4F4F5] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-700">
            WhatsApp Payment Reminders
          </span>

          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-zinc-600">
              UPI ID:
            </label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-900 focus:border-[#115E59] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-zinc-200 md:grid-cols-2 md:divide-x md:divide-y-0">
          {FRIENDS.map((friend) => {
            const msg = buildWhatsAppMessage(friend);
            const isCopied = copiedId === friend;
            return (
              <div
                key={friend}
                className="flex flex-col justify-between border-b border-zinc-200 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-800">
                    <MessageCircle className="h-3.5 w-3.5 text-emerald-700" />
                    {friend}
                  </span>
                  <button
                    onClick={() => copyMessage(friend, msg)}
                    className="inline-flex items-center gap-1 border border-zinc-300 bg-zinc-50 px-2.5 py-1 text-xs font-semibold text-zinc-800 hover:bg-zinc-100"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#115E59]" />
                        Copy text
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-2 border border-zinc-200 bg-[#FAFAFA] p-2.5 text-xs leading-relaxed text-zinc-700">
                  {msg}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
