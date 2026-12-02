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
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-600/20">
          <CheckCircle2 className="h-3 w-3 text-emerald-600" />
          Verified
        </span>
      );
    case 'cc':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700 ring-1 ring-inset ring-stone-500/20">
          <CreditCard className="h-3 w-3 text-stone-500" />
          Credit Card
        </span>
      );
    case 'cash':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20">
          <Banknote className="h-3 w-3 text-amber-600" />
          Cash
        </span>
      );
    case 'reimbursement':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800 ring-1 ring-inset ring-teal-600/20">
          <ArrowLeftRight className="h-3 w-3 text-teal-600" />
          Shubham Paid
        </span>
      );
    case 'unverified':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-800 ring-1 ring-inset ring-rose-600/20">
          <AlertTriangle className="h-3 w-3 text-rose-600" />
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
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-600/20">
        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
        Verified in Statement
      </span>
    );
  }
  if (status === 'not_found') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20">
        <Banknote className="h-3 w-3 text-amber-600" />
        {isCash ? 'Cash (No Statement)' : 'Not Found'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-800 ring-1 ring-inset ring-rose-600/20">
      <HelpCircle className="h-3 w-3 text-rose-600" />
      Needs Review
    </span>
  );
};
