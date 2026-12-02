You are an expert full-stack developer and UI designer. Build an interactive, mobile-first web app that lets a group of friends visualize and verify the expenses of a trip. I will attach an Excel file (trip_settlement.xlsx) and my bank statements.

## Context
Six friends went on a trip (Vrindavan / Barsana / Mathura, 29 Nov to 1 Dec 2026): Akshat (me, the organiser who paid for almost everything), Shubham, Aryan, Abhijit, Mrityunjay and Abhiraj. Friends sent me money (UPI, and cash for Abhiraj). The app lets each friend see exactly where their money went and how much they still owe, and lets them confirm their payments against the bank statements.

## Input data (read from the attached Excel, do not hardcode if you can parse it)
Sheets:
1. Expenses: Date, Item, Amount, Category, Include (1/0), Paid via / Verified, Paid by. Categories:
   - "Group": split equally among all 6
   - "Akshat+Abhiraj only": split between Akshat and Abhiraj (petrol and tolls)
   - "Shubham+Aryan only": split between Shubham and Aryan
2. Settlement: the summary table and the settlement logic. Abhiraj's item-wise ledger is at the bottom of this sheet.
3. Abhijit and Mrityunjay: payments each made, plus their item-wise ledgers.

Recalculate everything in the app from the Expenses rows plus a payments list. Do not just display cached cell values, because the Include flag, amounts and payments can be edited.

Payments received by me (inputs):
- Shubham: 500 (29 Nov, Slice) and 500 (30 Nov, Slice)
- Aryan: 500 and 500 (29 Nov, Kotak)
- Abhijit: 500 (29 Nov) and 307 (30 Nov), both Slice
- Mrityunjay: 500 (29 Nov) and 315 (30 Nov), both Slice
- Abhiraj: 1500 cash (no statement entry)

Special rule: the bike expense of 550 (Mrityunjay+Abhijit) was paid by Shubham. It is counted as a Group expense paid by me, and I will reimburse Shubham 550 separately. Show this clearly as its own line ("Akshat pays Shubham ₹550").

## Expected results (use these to test your logic)
- Total trip expense: 8,389.65. Group expense: 7,079.65. Per head: 1,179.94
- Akshat+Abhiraj shared (petrol and tolls): 1,160, so 580 each
- Shubham+Aryan petrol: 150, so 75 each
- Each person owes me: Shubham 254.94, Aryan 254.94, Abhijit 372.94, Mrityunjay 364.94, Abhiraj 259.94. Total 1,507.71
- My own share: 1,759.94. After paying Shubham 550, my net cash back is 957.71
- Optional simplification: net Shubham's 254.94 against my 550, so I pay Shubham 295.06

## Features
1. Home / overview
   - Total trip cost, per-head cost, a "who owes what" summary for all 6 people, and a status of paid vs pending.
   - Charts: spending by day, by category (food, fuel/toll, stay, transport, tickets/prashad, etc. Infer a friendly "type" from the item name), split of Group vs shared-only items, and each person's share vs paid.
2. "Check my share" (the main feature)
   - A name selector, or a link like ?person=Abhijit, that shows only that person's view.
   - Total share, amount paid, amount left in a big highlighted card.
   - An item-wise ledger: item, date, total amount, split (÷6 or ÷2), their share. Searchable and sortable, with totals that match.
   - A clear explanation line for anything non-obvious, for example "Petrol and toll are shared only between Akshat and Abhiraj" or "Shubham paid for the bike; it is counted in the group".
   - A list of their payments, with a verified badge.
3. Payment verification
   - Match each friend's payment to a transaction in my statements (match by amount and date, show the reference/UTR, and the name on the entry).
   - Show a status per payment: Verified, Not found (for example cash), or Needs review.
   - Show which expenses are verified against the bank/CC statement, and which are cash, CC or unverified. Surface these as filters.
4. Expense explorer
   - A table of all expenses with filters (day, category, paid via, verified or not) and a search box.
   - A toggle to include or exclude any expense, which recalculates everything live (admin mode only).
5. Settlement view
   - A simple "who pays whom" plan with the minimum number of transfers, including the 550 reimbursement to Shubham.
   - A "Copy payment message" button per person that gives a WhatsApp-ready text, for example: "Hi Abhijit, your trip share is ₹1,179.94. You've paid ₹807. Pending: ₹372.94. UPI: <my UPI id placeholder>".
   - Round to 2 decimals and mention that a ₹0.01 rounding difference is normal.
6. Admin mode (password or ?admin=1 is enough, no real auth needed)
   - Add or edit expenses and payments, and a Gangajali ₹50 pending-item placeholder I can toggle later.
   - Export the updated data as JSON and as Excel/CSV.

## Statements and privacy (important)
- My statements contain private details (full account numbers, address, CKYC, phone, email, nominee). Do NOT put any of these in the app or in the shared page.
- Parse the statements only to extract trip-relevant transactions (27 Nov to 1 Dec 2026): date, amount, merchant/payee name, UPI ref, and the debit/credit direction. Embed only those, and exclude my unrelated spending.
- Mask or omit everything else. Show only a masked reference, for example the last 4 digits.
- The friend-facing view must never show my full balances, my other transactions, or account details.
- Self-transfers between my Slice and Kotak accounts must be ignored, and not counted as trip expenses.
- If a statement cannot be parsed reliably, tell me exactly what you could not read instead of guessing.

## Tech and design
- A single self-contained HTML file (HTML + CSS + vanilla JS or a light framework from a CDN) that runs offline once data is embedded. No backend. Data is embedded as JSON inside the file, and I should be able to host it on GitHub Pages or send it as a file.
- Mobile-first and fast, since friends will open it from a WhatsApp link. Light and dark mode.
- Currency format ₹ with Indian digit grouping. UI language: simple English with a bit of Hinglish labels is fine (for example "Aapka hissa", "Baaki").
- Clean, friendly design: big numbers, color-coded status (green paid, amber pending, red unverified), accessible contrast.
- Use a charting library from a CDN (Chart.js or similar).

## Process
1. First read the Excel and the statements, then list what you found: the sheets, the number of expense rows, the payments, and any mismatches or anything unclear. Ask me before building if something important is ambiguous.
2. Build the app and verify it against the "Expected results" section above. Show me a short test table with expected vs actual.
3. Tell me clearly if anything doesn't reconcile (for example an expense with no statement match, or Gangajali ₹50 that is not in the sheet).
4. Give me deployment steps (how to open it, share it on WhatsApp, or host it).