import React from 'react';
import {
  CheckCircle2,
  CreditCard,
  Banknote,
  AlertTriangle,
  ArrowLeftRight,
  HelpCircle,
} from 'lucide-react';
import { PaymentVerificationStatus, VerificationStatus } from '../types';

export const ExpenseStatusBadge: React.FC<{ status: VerificationStatus }> = ({
  status,
}) => {
  switch (status) {
    case 'verified':
      return (
        <span className="inline-flex items-center gap-1 border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
          <CheckCircle2 className="h-3 w-3 text-emerald-700" />
          Verified
        </span>
      );
    case 'cc':
      return (
        <span className="inline-flex items-center gap-1 border border-zinc-300 bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-700">
          <CreditCard className="h-3 w-3 text-zinc-500" />
          CC
        </span>
      );
    case 'cash':
      return (
        <span className="inline-flex items-center gap-1 border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
          <Banknote className="h-3 w-3 text-amber-700" />
          Cash
        </span>
      );
    case 'reimbursement':
      return (
        <span className="inline-flex items-center gap-1 border border-teal-300 bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800">
          <ArrowLeftRight className="h-3 w-3 text-teal-700" />
          Shubham Paid
        </span>
      );
    case 'unverified':
      return (
        <span className="inline-flex items-center gap-1 border border-rose-300 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-800">
          <AlertTriangle className="h-3 w-3 text-rose-700" />
          Unverified
        </span>
      );
  }
};

export const PaymentStatusBadge: React.FC<{
  status: PaymentVerificationStatus;
  isCash?: boolean;
}> = ({ status, isCash }) => {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
        <CheckCircle2 className="h-3 w-3 text-emerald-700" />
        Verified
      </span>
    );
  }
  if (status === 'not_found') {
    return (
      <span className="inline-flex items-center gap-1 border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
        <Banknote className="h-3 w-3 text-amber-700" />
        {isCash ? 'Cash (No Proof)' : 'Not Found'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 border border-rose-300 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-800">
      <HelpCircle className="h-3 w-3 text-rose-700" />
      Needs Review
    </span>
  );
};
