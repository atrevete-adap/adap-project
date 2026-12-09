# TurbineH User Manual

**Submission 3 · Team Atrévete · Draft for #97**

This draft follows the approved workflows. Headings describe tasks, not actual menu or button names. Final labels, navigation paths and annotated captures will be checked against the wireframes (#94) and navigation model (#95) before this manual is approved.

## 1. Getting started and daily work

**Operational User** (UC-01, UC-09). Sign in with an active, verified corporate account. If you have forgotten your password, request account recovery and follow the single-use link before it expires. Sign out when leaving a shared device.

In the daily workspace, review the work currently assigned to you: upcoming or overdue invoices, payments to reconcile, issues and approvals. Search within the customers and invoices you can access. Open the related item to act on it. Reading or marking a notification does not resolve the underlying work.

| Role | Working scope |
|---|---|
| Operational User | Customers within current assignment and capabilities. |
| Administrator | Permitted customer and account assignments, reviews, corrections, cancellations, approvals and financial reports. |
| Super Administrator | Protected global policies, audit, backup and recovery. Protected actions still require the appropriate capability. |

## 2. Customers and subscriptions

**Operational User** (UC-02, UC-04). Find the customer by name or tax reference before creating a record. Check for possible duplicates, enter fiscal data and verify the active billing contact, language and channel permissions. Use tags and the timeline to understand existing history. Preview and confirm changes. Deactivation retains issued documents and outstanding debt.

For a subscription, check the selected terms and the effective date before confirming. Preview any prorated initial charge. For a pause, record a reason and its effective dates; earlier invoices remain due. A pause is not a cancellation.

**Administrator.** For CSV import, check the preview and resolve row errors before committing; read the per-row outcome afterward. In an annual review, record the revenue evidence and review the proposed tier and effective date. Do not apply a rate without the required approval.

For cancellation (UC-10), verify the subscription, reason and effective date. Review existing obligations before confirming. An external request stays pending until an authorised Administrator confirms it. Future recurring billing stops from the effective date, and existing invoices remain in collection.

## 3. Invoicing

**Operational User with invoice capability** (UC-05, UC-19, UC-20).

1. Select the customer and invoice type. Enter lines, quantities, prices, taxes and payment terms. Review the totals and due date before saving. A draft can be corrected; it has no definitive number.
2. Before issuing, check fiscal data, the period and any required approval. Confirm issuance only once. Check the issued number and download the original PDF when available.
3. Check the delivery attempt and recipients. Send or resend only the existing issued document. Use WhatsApp only for eligible contacts who have consented. If sending fails, correct the eligible contact or retry delivery using the same number and original PDF.

Monthly recurring issuance is automatic (UC-06); staff review exceptions rather than create another invoice for the same subscription and period. If issuance has succeeded but its PDF is unavailable, recover the document stage rather than issuing again.

**Administrator with correction capability** (UC-15). Open the issued original, record the reason, preview the proposed correction and obtain any required approval. Issue a linked corrective document. The original remains intact. A correction does not itself send money or record a payment.

## 4. Payments, reminders and billing issues

**Operational User with reconciliation capability** (UC-07). Inspect the provider evidence and invoice reference, amount and currency. An exact match to one eligible invoice may be allocated automatically. If ambiguous, review manually; record a reason and verify the updated balance. With reversal authority, reverse with a reason so the original evidence is retained.

**Reminders** (UC-08). The system checks balances, due dates, recipient eligibility and the configured calendar before sending. Check failed or suppressed attempts instead of assuming they reached the customer. A reminder never marks an invoice paid.

**Billing issues** (UC-16). Open an issue with its customer, optional invoice, reason, priority and owner. Keep notes internal; use restricted notes only with the relevant capability. Attach documents to the appropriate authorised record. If follow-up must pause, use a reason and review date with the separate authorisation. Close the issue only after checking the outcome; closure changes neither a balance nor payment status.

## 5. Financial administration

**Approvals (UC-17).** Open the pending request, verify the exact proposal, evidence and delegated limit, and record your decision and reason. A changed proposal needs a fresh review; follow the separation-of-duties rules.

**Reports (UC-12).** With financial-report permission, select the period and filters. Check totals separately by currency and drill down before producing a CSV, PDF or accounting package as appropriate. Confirm generation has completed and the download still falls within your permission.

**Periods (UC-18).** Review exceptions before closing the selected period. Reopen only when specifically authorised and with a recorded reason. Reopening does not rewrite issued invoices.

## 6. Staff, configuration and recovery

- **Accounts and assignments (UC-03):** verify the intended person, role and scope, and preview assignment changes. Deactivation ends active sessions. Privileged account changes require the appropriate higher or delegated authority.
- **Policies and templates (UC-13):** preview scope and effective date. Change only settings that your capabilities permit. Record the reason; new settings do not rewrite issued data or original PDFs.
- **Audit and health (UC-14):** inspect the event or failed job and its affected records. The audit trail is read-only. Report failures through the responsible operational channel.
- **Backups (UC-21):** review the selected scope and validity of the resulting copy. A failed or invalid copy must not replace the last valid recovery point.
- **Recovery (UC-22):** select a validated copy and an approved target, preview scope and explicitly confirm. Wait for invoice/document links, balances and permissions to be validated. If a check fails, normal billing remains blocked.

## 7. Troubleshooting

| Situation | What to check or do |
|---|---|
| Sign-in rejected or account temporarily locked | Check the corporate address, account verification and configured lockout. Use authorised recovery or contact the account administrator. |
| Draft cannot be issued | Correct missing fiscal data; check the period, current draft version and pending approvals. A rejected draft consumes no number. |
| PDF or delivery failed after issuance | Check which stage failed. Recover the document or retry delivery with the existing invoice. |
| Payment has no clear match | Keep it pending for manual review. Verify reference, amount and currency; do not mark it paid based on an estimate. |
| Cancellation still shows debt | Expected: cancellation ends future recurrence; existing obligations remain. |
| A download or attachment is unavailable | Check that your scope and link are still valid, and request a new authorised link if needed. |
| Recovery did not validate | Do not resume billing. Check the failed stage in the audit/health view and escalate to the authorised recovery operator. |

## 8. Before publishing

Use the final #94 and #95 artifacts to add annotated captures for account access, workspace, customer/subscription, invoice stages, payment/issues, approvals/reports and administration/recovery. Match exact wording and routes by role, verify guarded and failed states, and obtain a second team member's review. UC-11 is an external API flow, so its debt snapshot is explained through the staff cancellation context rather than depicted as a staff screen.
