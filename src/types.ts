export type PersonName =
  | 'Akshat'
  | 'Shubham'
  | 'Aryan'
  | 'Abhijit'
  | 'Mrityunjay'
  | 'Abhiraj';

export type ExpenseCategory =
  | 'Group'
  | 'Akshat+Abhiraj only'
  | 'Shubham+Aryan only';

export type ExpenseType =
  | 'Food & Chai'
  | 'Fuel & Tolls'
  | 'Bikes & Transport'
  | 'Stay & Room'
  | 'Tickets & Prashad';

export type VerificationStatus =
  | 'verified'
  | 'cc'
  | 'cash'
  | 'unverified'
  | 'reimbursement';

export interface StatementMatch {
  bank: 'Slice' | 'Kotak';
  date: string;
  orderNote: string; // Chronological order on statement (statements omit HH:MM for UPI)
  merchantName: string;
  maskedVpa?: string;
  maskedRef: string;
  note?: string;
  direction: 'Debit' | 'Credit';
}

export interface ExpenseItem {
  id: string;
  date: string; // e.g., '29 Nov', '30 Nov', '28 Nov', '-'
  item: string;
  amount: number;
  category: ExpenseCategory;
  type: ExpenseType;
  include: boolean;
  paidViaLabel: string;
  paidBy: PersonName;
  actualPayer?: PersonName; // For Bike ₹550: paidBy='Akshat' in accounting, actualPayer='Shubham'
  verificationStatus: VerificationStatus;
  statementMatch?: StatementMatch;
  isOptionalPlaceholder?: boolean;
  notes?: string;
}

export type PaymentVerificationStatus = 'verified' | 'not_found' | 'needs_review';

export interface FriendPayment {
  id: string;
  from: Exclude<PersonName, 'Akshat'>;
  to: 'Akshat';
  amount: number;
  date: string;
  mode: string;
  status: PaymentVerificationStatus;
  statementMatch?: StatementMatch;
}

export interface PersonSummary {
  name: PersonName;
  groupShare: number;
  sharedOnlyShare: number;
  totalShare: number;
  paidToAkshat: number;
  paidDirectly: number;
  owesAkshat: number; // positive = owes Akshat, negative = Akshat owes them
  bikeReimbursementNote?: string;
}

export interface SettlementTransfer {
  id: string;
  from: PersonName;
  to: PersonName;
  amount: number;
  reason: string;
  kind: 'friend_to_akshat' | 'akshat_to_shubham' | 'netted';
}

export interface LedgerEntry {
  expense: ExpenseItem;
  splitBetween: number;
  personShare: number;
  explanation?: string;
}
