import React, { useState } from 'react';
import {
  ArrowRight,
  Copy,
  Check,
  MessageCircle,
  Info,
  Sparkles,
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
    <div className="space-y-6">
      {/* Transfer Plan Card */}
      <section className="rounded-3xl border border-[#E6DFD3] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#1C1917]">
              Who Pays Whom ({transfers.length} transfers)
            </h3>
            <p className="text-xs text-[#6B6257]">
              Minimum transfers to settle the entire trip cleanly
            </p>
          </div>

          <div className="inline-flex rounded-full border border-[#E6DFD3] bg-[#FAF7F2] p-1">
            <button
              onClick={() => setNetted(false)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                !netted
                  ? 'bg-[#1C1917] text-[#FAF7F2]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              Standard (₹550 separate)
            </button>
            <button
              onClick={() => setNetted(true)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                netted
                  ? 'bg-[#115E59] text-white'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              Netted (5 transfers)
            </button>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {transfers.map((t) => {
            const isReimb =
              t.kind === 'akshat_to_shubham' || t.kind === 'netted';
            return (
              <div
                key={t.id}
                className={`flex flex-col gap-2 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                  isReimb
                    ? 'border-teal-200 bg-teal-50/60'
                    : 'border-[#EAE3D5] bg-[#FAF7F2]'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-base font-bold text-[#1C1917]">
                    <span>{t.from}</span>
                    <ArrowRight className="h-4 w-4 text-[#C2592B]" />
                    <span>{t.to}</span>
                    {isReimb && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-semibold text-teal-800">
                        <Sparkles className="h-3 w-3" /> Bike Reimbursement
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#6B6257]">{t.reason}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="font-mono-num text-xl font-bold text-[#1C1917]">
                    {formatINR(t.amount)}
                  </div>
                  {t.to === 'Akshat' && (
                    <a
                      href={buildUpiPayLink(
                        upiId,
                        'Akshat Singh',
                        t.amount,
                        `Vrindavan Trip - ${t.from}`
                      )}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#115E59] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-[#0F4C48]"
                    >
                      Pay via UPI
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs text-[#6B6257]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C2592B]" />
          <span>
            All amounts are rounded to 2 decimal places. A ₹0.01 rounding
            difference across ÷6 splits is normal.
          </span>
        </div>
      </section>

      {/* WhatsApp Message Generator */}
      <section className="rounded-3xl border border-[#E6DFD3] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#1C1917]">
              WhatsApp Payment Reminders
            </h3>
            <p className="text-xs text-[#6B6257]">
              Copy a ready-to-send breakdown for each friend
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-[#6B6257]">
              Your UPI ID:
            </label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#1C1917] focus:border-[#C2592B] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {FRIENDS.map((friend) => {
            const msg = buildWhatsAppMessage(friend);
            const isCopied = copiedId === friend;
            return (
              <div
                key={friend}
                className="flex flex-col justify-between rounded-2xl border border-[#EAE3D5] bg-[#FAF7F2] p-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-sm font-bold text-[#1C1917]">
                      <MessageCircle className="h-4 w-4 text-emerald-600" />
                      {friend}
                    </span>
                    <button
                      onClick={() => copyMessage(friend, msg)}
                      className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#1C1917] ring-1 ring-[#E6DFD3] hover:bg-[#F3EDE2]"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#C2592B]" />
                          Copy text
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-2.5 rounded-xl bg-white p-3 text-xs leading-relaxed text-[#44403C] ring-1 ring-[#EAE3D5]">
                    {msg}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
