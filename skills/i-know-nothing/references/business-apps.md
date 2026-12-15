# Business software that preserves the work

Start with a transaction the owner recognizes. A useful opening question is “What do you have to check at closing time?” In Kiswahili, “Unapofunga biashara jioni, unahitaji kuhakiki nini?” Use an answer already provided. Follow one real workflow from entry to a decision the owner can trust.

## Choose the smallest workable tool

| Need | Starting point | Limit to disclose |
| --- | --- | --- |
| Check a process once | A worked example with synthetic entries | No saved record |
| One person keeping simple daily records | An editable sheet with labeled inputs, protected formulas where practical and a backup | Copies can diverge. Confirm where the working copy lives. |
| Several staff sharing stock, approvals or payments | Existing supported software or an app with shared persistence and appropriate access controls | Accounts, hosting, maintenance, backups and training need owners. |

Honor the requested format. If an app is requested, deliver a working path in the app when feasible. A sample sheet can explain the rules while the app is built.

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
