# Business software that preserves the work

Start with a transaction the owner recognizes. A useful opening question is “What do you have to check at closing time?” In Kiswahili, “Unapofunga biashara jioni, unahitaji kuhakiki nini?” Use an answer already provided. Follow one real workflow from entry to a decision the owner can trust.

## Build the requested product

Use Kiswahili by default and switch languages on request. For a calculation or spreadsheet, deliver that result. When the owner asks for software, build the complete system for their business. Keep an existing system and its records intact. If a generator covers only part of the work, extend it or build a custom solution that fits. Never substitute a quote widget or a sample sheet for a functioning service.

Connect the public site to customer registration, sign-in and sign-out, a private account and a staff workspace. For internal tools, give registration and approval to the authorized people. Enforce roles, organization and record ownership on the server. Public sign-up must never grant staff privileges. Preserve work on mobile and desktop through errors, refreshes and new sessions. On a request for another design, keep the original files and data and build a different navigation and operating flow with the same business rules.

## Follow three journeys end to end

1. **Customer.** View the offer, choose items, check prices and date, sign up and submit once. Confirm the saved reference and reopen it. A preferred time alone does not guarantee capacity.
2. **Staff.** Sign in, find that reference, record a deposit, start work and mark it ready. Under a payment-before-handover policy, block collection until the balance is zero. Record the remaining amount, hand over and print from the saved record. Check paper separately. Keep payment entries distinct from actual transfers.
3. **Return and recovery.** Interrupt a submission, retry safely, sign in again and compare both views. For a second unpaid new order, test cancellation. A different customer's account must not see either record.

Adapt these journeys to the actual product. Under 3 / 9 / 27, test nine decisions across first success, ordinary use with recovery and growth. For each applicable check, record expected and observed outcomes. Include all 27 if relevant. Never treat a sample run as proof of a live integration.

## Work from one sale

Use a fictional example with no discounts, taxes, fees or credit. The unit is one bag. Opening stock is 10 bags. A cashier sells 3 bags at TSh 2,000 each for cash. **Expected** sales and cash received are TSh 6,000. Remaining stock is 7 bags. Profit is unknown without costs.

| Event | Stock | Net sales | Cash received less refunds |
| --- | ---: | ---: | ---: |
| Opening | 10 | TSh 0 | TSh 0 |
| Sale accepted | 7 | TSh 6,000 | TSh 6,000 |
| Same sale retried after a lost reply | 7 | TSh 6,000 | TSh 6,000 |
| One bag returned to stock and refunded | 8 | TSh 4,000 | TSh 4,000 |

Treat these numbers as expected outcomes. Verify them independently against the implementation. A damaged return, credit sale or partial refund needs a separate rule.

## Design the complete path

1. **Define the record.** Identify who can create, inspect, correct and export it. Capture only the needed fields. For a sale, store a stable reference, date and time zone, item, unit, quantity, price at sale, currency, payment state and relevant actor. Preserve past prices. Use exact monetary arithmetic and an explicit rounding rule.
2. **Make entry fast.** Use familiar names, sensible defaults and visible units. Show quantity, total and payment method together before confirmation. Handle empty lists, unavailable items, invalid quantities, long names and cancellation. Preserve a recoverable draft safely.
3. **Save consistently.** Validate permissions and business rules at the trusted data source. Commit related stock and sale changes together. Use one request identifier per intended sale, reuse it on retry and reject conflicting reuse. Check available stock at commit time. Reconcile separate payment services against their authoritative status before showing “paid.”
4. **Handle interruption.** Distinguish drafts, pending sync, confirmed sales, failed attempts and corrections. If a reply is lost, look up the original reference first. Avoid a fresh charge. If offline sales are required, define what can be queued, how conflicts surface and who resolves them. Never silently discard or double-count a queued sale.
5. **Support correction.** Restrict refunds and exports to permitted roles. Preserve the original and record the correction with actor, time, amount and reason. Update related views and reports. A refund and a physical return may happen separately.
6. **Close the day.** Reconcile sales, returns, cash, other payment methods, costs and stock separately. Show discrepancies instead of adjusting records to hide them. Give the owner a readable report and a usable export.

## Verify with synthetic data

| Challenge | What to inspect |
| --- | --- |
| Save, refresh and reopen | Receipt, stock and summary agree with the saved record. A new session sees the same authorized state. |
| Double tap or lost response | Exactly one sale, stock movement and payment effect. Pending status remains visible until settled. |
| Two staff try to sell the last bag | If overselling is forbidden, only one sale succeeds. The other user sees current stock and a safe next action. |
| Unauthorized refund or another shop's data | The trusted service denies access. Nothing changes and no restricted fields appear. Use isolated test accounts. |
| Correct and refund | The original remains traceable. Reports, stock and payment balances reflect the approved correction once. |
| Back up and restore | Restore into a separate permitted test location. Compare row counts, latest references and totals. Leave live records untouched. |

For a sheet, change one quantity, inspect recalculation, add a row, check formula coverage and reopen the exported copy. State limitations on concurrency, access control and recovery. Never claim a simulation proves durability, security or compliance.

## Return control to the owner

Show how to record a sale, correct a mistake and retrieve the day's total. Provide editable source or export, role ownership, known costs, backup location and a tested recovery method when available. Keep secrets and real records out of examples. For a live change, preserve a recoverable version, confirm authority and verify the destination. Distinguish the tested path from any unverified integrations.
