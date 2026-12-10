# Submission 3 design audit · first pass

Baseline `7086329` on `main` includes the revised UML notation (#99), physical ER constraints (#100) and wireframes (#101). This pass covers the design in PR #102, including the follow-up to the draft review.

| Scenario | Cross-check and result |
|---|---|
| Staff and provider entry points | The Web UI calls the staff endpoint in issuance and cancellation. Payment providers enter through the integration endpoint, and the payment adapter verifies evidence before creating or reusing a payment. |
| External cancellation | REST API uses External Access for credential, scope, call-limit and customer checks. The intake leaves a pending request and sends no debt details to the caller. Staff confirmation checks `CANCEL_SUBSCRIPTIONS`. Current obligations must be available before confirmation. |
| Draft, issuance and delivery | UC-05, UC-19 and UC-20 agree on when numbering and the immutable PDF are created. The class and sequence operations use the series, document and delivery ports. The ER enforces one original document per invoice. A delivery retry uses the issued number and original PDF. |
| Numbering and corrections | The revised ER defines `UNIQUE(series_id, invoice_number)` for issued invoices, allows unnumbered drafts, and leaves `corrected_invoice_id` non-unique. This supports a single original with multiple corrective invoices. |
| Scheduler and recurrence | System Timer signals JobTrigger. Scheduler uses the workflow façades; InvoicingController records the monthly run. The ER's partial unique subscription/period key supports the sequence's duplicate check. Replay still needs the application to resume at the failed document or delivery stage. |
| Payments and allocations | Provider transaction IDs are namespaced and unique. Reconciliations retain reversal history; active allocations drive the invoice balance. The ER and class model both represent disputed follow-up independently from settlement. |
| Permissions and annotation targets | The revised models carry `substitute_user_id` and a single annotation target. Confirm target exclusivity and access guards against customer, invoice and issue records in the second pass. |
| Application port dependencies | Added the declared consumers for assignment audit, reminder templates, external request verification and audit, report export/storage and summary delivery, configuration audit and test sends, and period audit. The component views, allocation table and class dependencies now cross-check these links. |
| Backup and recovery | The Scheduler can request backup creation. Recovery remains an explicit protected action requiring a valid backup, an approved target and a separate confirmation. The UI manual describes the backup and restore stages with the approved captures. |

## Checklist for the independent reviewer

1. Compare the four sequences with the current classes: sender and receiver layer, message signature, guards and activation boxes. Coordinate the remaining sequence-wide notation review with #83.
2. Trace the ER keys, nullability and cardinalities for a draft, an issued invoice, two corrections to one original, a duplicate payment event and a cancellation with debt. Check annotation target exclusivity and visibility.
3. Compare the application contracts and consumers with the component views and allocation table. Inspect the PDF and SVG renders alongside the sources.
4. Re-run `python3 scripts/check-design-consistency.py`, `node scripts/validate-class-diagram.cjs` and `node scripts/validate-use-cases.cjs`. Record the reviewer, exact commit and outcome.

The first-pass findings are recorded above. The second reviewer and integration of #83, #95 and #96 remain pending.
