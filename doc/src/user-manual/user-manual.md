# TurbineH User Manual

For staff using TurbineH to manage customers, invoices and payments. The numbered callouts in the figures match the approved wireframes. The **Help · Manual §UI-xx** label on each screen points to the chapter with the same ID.

## Roles and access

| Role | Main responsibilities |
|---|---|
| Operational User (OU) | Work on assigned customers and invoices. Creating, issuing, sending, reconciling and pausing follow-up require the applicable capabilities. |
| Administrator (AD) | Manage customer assignments and delegations, review annual rates, confirm cancellations, prepare corrections and approve requests within the delegated threshold. Staff-account changes require delegated authority. |
| Super Administrator (SA) | Handle privileged staff changes, higher-threshold approvals, system configuration, audit, backups and recovery. Period reopening requires `REOPEN_PERIODS`. Finance still requires `VIEW_FINANCIAL_REPORTS`. |

Use the role-filtered sidebar to open a section. On mobile, use **Home**, **Customers**, **Invoices**, **Approvals** and **More**. If an action is disabled, check the shown reason and contact the responsible administrator if your work requires additional access.

## UI-00 · Sign in and password recovery

**All staff · UC-01**

1. Enter your verified corporate email and password on **Sign in**. Select **Forgot password?** to request a recovery link if you cannot sign in.
2. Follow the one-time link in the recovery email and choose a new password before the link expires. Request a fresh link if it was used or expired.
3. Sign in again if your session expires. Sign out before leaving a shared device.

![UI-00. Sign-in form (②), recovery (③) and status messages (④).](../img/ui-00-sign-in.png)

## UI-01 · Daily workspace and notifications

**All staff · UC-09**

1. Review the work queue (④) for invoices due soon or overdue, payments to reconcile, delivery problems, approvals, annual reviews and assigned tasks. Open a card to go to the corresponding workflow.
2. Use **Mark read** or **Mark handled** in notifications (⑤). Reading an overdue alert leaves the invoice overdue. Resolve the underlying task on its own screen.
3. Add favourites or use recent items (⑥) and saved views to return to frequent work. Administrators with broader scope can use **Global inbox**. External cancellation requests appear as pending tasks.

![UI-01. Scope (②), quick actions (③), work queue (④) and notifications (⑤).](../img/ui-01-workspace.png)

## UI-02 · Find customers

**OU in assigned scope; AD and SA · UC-02, UC-09**

1. Open **Customers**. Search by trading name, legal name, tax ID or contact email (②).
2. Filter by status, country, business area, tags or responsible user (③). Choose **Save view** to reuse the search.
3. Open an existing result to view its record. Select **+ New customer** when creating one. For permitted bulk actions, review the selected count and check per-item results after confirmation.

![UI-02. Header actions (①), live search (②), filters (③) and customer list (④).](../img/ui-02-customer-directory.png)

## UI-03 · Create or edit a customer

**Staff with `MANAGE_CUSTOMERS` · UC-02**

1. From **+ New customer** or **Edit**, enter the company and fiscal details. Check the country, working currency and tax ID. Review any duplicate warning before continuing.
2. Add or link the billing contact. Check the preferred language and channel. Record explicit consent and a valid number for WhatsApp delivery.
3. Review **What will happen** (⑤) and choose **Save customer**. When deactivating an existing profile, review the effect. Past invoices, history and outstanding debt remain available to authorised staff.

![UI-03. Tax details (②), billing contact (③), preview (⑤) and Save customer (⑥).](../img/ui-03-customer-form.png)

## UI-04 · Review a customer record

**Staff in the customer scope · UC-02, UC-04, UC-10, UC-16**

Check the status, tags, assigned staff and any temporary delegation in the header. Use **Contacts**, **Subscription**, **Invoices**, **Timeline**, **Issues**, and **Notes & files** to find related records. Review balances separately by currency (③). Use **+ New invoice**, **Report issue**, or the authorised actions under **More** from this record. Notes are internal. Downloads require current access and expire.

![UI-04. Record header (①), contextual actions (②), balances (③) and tabs (④).](../img/ui-04-customer-record.png)

## UI-05 · Import customers from CSV

**AD or SA with `IMPORT_CUSTOMERS` · UC-02**

1. Choose **Import CSV** and upload a UTF-8 CSV. Use **Download CSV template** when starting a new file.
2. Map the columns and select **Next** after required fields are mapped. Review the per-row preview. Check the changed fields before accepting an update.
3. Choose **Fix file** or **Import valid rows only**. Error rows remain uncommitted and duplicates stay unprocessed until reviewed. Check the created, updated, rejected and unprocessed totals. Use **Download rejected rows CSV** to correct those rows. For more than 1,000 rows, check the jobs tray for the result.

![UI-05. Upload (①), mapping (②) and result (③).](../img/ui-05-csv-import.png)

![UI-05.c. Review the row validation and choose how to proceed.](../img/ui-05c-csv-preview.png)

## UI-06 · Manage subscriptions and cancellation

**OU in scope for terms, pauses and exception requests; AD or SA for protected decisions · UC-04, UC-10, UC-11, UC-17**

1. From the customer record's **Subscription** tab, review the terms, recurring concepts, payment terms and effective start date. Check the proration amount before confirming if billing starts in the current month.
2. Use the pause action to record its reason and dates. For an exception or an annual rate review, check the evidence and proposed effective date. Continue using the current rate until the required approval is applied.
3. With cancellation authority, select **Record cancellation** or open the pending task from **Home**. Check the reason, effective date and **Current Obligations** timestamp and currencies. If obligations are unavailable, select **Retry query** or **Keep pending**.
4. Review the consequences and select **Confirm cancellation** only with a current obligations snapshot. External API intake remains pending until staff confirmation. Confirmation stops future recurring billing from the effective date. Existing invoices remain collectible.

![UI-06. Terms (①–②), proration (③–④), pause and annual review controls (⑤–⑦).](../img/ui-06-subscription.png)

![UI-06.d. Verify the origin, effective date, obligations and billing consequences.](../img/ui-06d-cancellation-drawer.png)

## UI-07 · Find invoices

**Staff within invoice scope · UC-05, UC-06, UC-09, UC-19, UC-20**

Choose **Invoices** and use the **Drafts**, **Pending approval**, **Issued**, **Overdue**, or **All** tab. Filter the list or open an invoice. Read lifecycle status and delivery status separately. Monthly recurring work runs on its configured schedule. Check any reported exceptions before creating a document for a subscription and period that could already have been invoiced.

![UI-07. Search and workflow tabs (②–④), lifecycle and delivery status (⑤).](../img/ui-07-invoices.png)

## UI-08 · Prepare a draft or correction

**Staff with `CREATE_INVOICES`; AD or SA with `CORRECT_INVOICES` for corrections · UC-05, UC-15**

1. Select **+ New invoice**. Choose the customer and invoice type, check payment terms, and enter lines, quantities, prices and tax. Review the live totals, currency and draft preview.
2. Fix any blocking readiness errors. Choose **Save draft** to leave it unnumbered or **Save & continue to issue** to open the issue gate.
3. To correct an issued invoice, open its record and select **Create corrective invoice**. Review the original reference, enter the reason, preview the financial impact and obtain required approval. The correction gets its own number in the corrective series. The original remains intact. Issuing a corrective document records neither a refund nor a payment.

![UI-08. Customer and terms (②–③), lines and totals (④–⑤) and save actions (⑧).](../img/ui-08-invoice-composer.png)

## UI-09 · Issue an invoice

**Staff with `ISSUE_INVOICES` · UC-19, UC-17**

1. Check the final preview and checklist for fiscal data, totals, access and an open accounting period. Choose **Submit for approval** when the amount or exception requires it.
2. If the draft changed, choose **Reload preview** and check it again. Wait until required approvals are recorded before continuing.
3. Choose **Issue invoice**. The system assigns the number, preserves the original PDF and queues initial delivery. Open the resulting **Invoice record** to check the number and document status.

![UI-09. Final preview (②), validation (③), consequences (④) and Issue invoice (⑤).](../img/ui-09-issue-gate.png)

## UI-10 · Download, resend and track an issued invoice

**Staff within invoice scope · UC-08, UC-19, UC-20**

1. Check **Lifecycle**, **PDF**, and **Last delivery** independently. Choose **Download original PDF** when available. If PDF creation failed after numbering, recover the document stage for the same invoice.
2. In the delivery log, check the recipient and last attempt. Choose **Resend** and verify the permitted channel and recipient. Use WhatsApp only with consent and a valid number. If delivery bounced, use **Fix contact**, **Resend**, or **Report issue** as appropriate. Resending uses the same number and original PDF.
3. Review automatic reminders and verified payments separately. The reminder history shows scheduled, dispatched or suppressed follow-up; a reminder does not settle a balance.

![UI-10. Document and delivery status, actions (②), attempts (④) and reminders (⑤).](../img/ui-10-invoice-record.png)

## UI-11 · Reconcile or reverse a payment

**Staff with `RECONCILE_PAYMENTS`; reversal requires `REVERSE_RECONCILIATIONS` · UC-07**

1. In reconciliation, select **Needs review** or **Discrepancies**. Review the provider reference, amount, currency and eligible invoices. Compare the evidence before choosing a candidate.
2. Enter the allocation reason, check the balance effect and select **Allocate payment**. An underpayment leaves a balance outstanding. An overpayment leaves evidence of excess and does not create an automatic refund.
3. If an allocation was incorrect, choose **Reverse allocation**, record the reason and check the new balance. The reversal preserves the original evidence and its history.

![UI-11. Review queue (②–③), immutable evidence and candidates (④–⑤), allocation and reversal (⑥–⑦).](../img/ui-11-reconciliation.png)

## UI-12 · Handle billing or delivery issues

**Staff with `MANAGE_ISSUES`; pause requires `PAUSE_FOLLOW_UP` · UC-16, UC-08**

1. Use **Report issue** or **Open issue** from the related customer, invoice or reconciliation. Verify the linked record, owner, priority and review date.
2. Add internal comments or permitted files. Use restricted notes only when authorised. Request a fresh link when an attachment link has expired and you still have access.
3. If follow-up must pause, record a reason and review date. The balance remains unpaid. Select **Resume reminders** when appropriate. Use **Close issue** after recording the resolution.

![UI-12. Issue detail (①–②), follow-up state (③), internal thread (④–⑤) and resolution (⑥–⑦).](../img/ui-12-billing-issues.png)

## UI-13 · Decide or track approvals

**Requesters see My requests; AD and SA decide within their authority · UC-17**

1. Open **To decide** and check **Why pending**, the proposal version, financial impact and evidence. Above-threshold proposals go to the authorised Super Administrator.
2. When eligible, enter a comment and choose **Approve** or **Reject**. If you submitted the proposal, a different eligible person must decide. Review the current version again if the proposal changed.
3. Track requests in **My requests**. Use permitted reassignment when an eligible substitute is needed.

![UI-13. Pending queue (①–②), proposal diff (③), separation of duties and decision (④–⑤).](../img/ui-13-approvals.png)

## UI-14 · Use Finance and manage accounting periods

**AD or SA with `VIEW_FINANCIAL_REPORTS`; close or reopen with the separate capability · UC-12, UC-18**

1. Open **Finance**. Choose the date range and filters. Read totals per currency. Open a figure to inspect its underlying records or switch the chart to **Data table**.
2. Request the required CSV, PDF or accounting package in exports. For large exports, check the jobs tray. Use the download while it remains valid and you retain access.
3. In **Periods**, select a period and review the checklist and restrictions. Give an audit reason and choose **Close period** once blockers are cleared. To reopen, use **Reopen period** only if you have `REOPEN_PERIODS`, and record the reason. Issued invoices stay unchanged.

![UI-14. Filters and currency totals (①–②), metrics, exports and periods (③–⑤).](../img/ui-14-finance.png)

![UI-14.e. Review the period checklist and record a reason before confirming.](../img/ui-14e-period-close-gate.png)

## UI-15 · Staff, assignments and delegations

**AD for assignments and delegated account actions; SA for privileged accounts · UC-03**

1. Open **Staff & access**. Verify the corporate email and status before inviting or editing a staff member. Choose only roles your account can grant.
2. Preview assignments and delegations. Check the active assignee, scope and dates. Confirm which open tasks will move and who will remain responsible.
3. Before deactivating an account, review ended sessions and items that need reassignment. If an invitation failed, check the status and retry delivery through the staff directory.

![UI-15. Staff directory (①), account controls (②) and assignments and delegations (③–④).](../img/ui-15-staff-access.png)

## UI-16 · Change policies and templates

**SA with `CONFIGURE_SYSTEM`; authorised OU or AD for templates · UC-13**

1. In **Configuration**, select the permitted section and compare current and proposed policy. Preview its scope, verify the effective date and give a reason before applying a version.
2. In **Communication & templates**, choose the language, check required tokens, and use **Send test to myself** if you have template permission. Confirm the effective date after reviewing the test. Changes apply prospectively to future work.

![UI-16. Policy sections (①), schedule preview (②) and version controls (③–⑥).](../img/ui-16-configuration.png)

## UI-17 · Inspect audit and automation health

**SA with `INSPECT_AUDIT` · UC-14**

1. Open **Audit & automation health**. Check recurring invoice runs, pending dispatch, integration errors and last verified backup. A run with failed items may show **Completed with errors**; inspect counts and affected stages.
2. Filter the audit trail and open an event to see the action, result and correlation ID. The audit trail is read-only. Use **Go to Backup & recovery** to manage backups when you have the required access.

![UI-17. Health cards (①), run history (②) and append-only audit records (③–④).](../img/ui-17-audit-health.png)

## UI-18 · Create a backup and restore safely

**SA with `CREATE_BACKUPS` or `RESTORE_BACKUPS` as applicable · UC-21, UC-22**

1. Open **Backup & recovery**. To create a manual copy, choose **Create manual backup**, review the scope and confirm. Check that the copy is verified. A failed or invalid copy leaves the last valid recovery point available.
2. To restore, select a **Valid** backup and approved target. Open its restore wizard and review scope and effects. Enter a reason and type the exact target name to enable **Restore backup**.
3. Wait for snapshot, invoice/PDF links, balances, permissions and audit validation. If validation fails, keep billing blocked and escalate to the authorised recovery operator.

![UI-18. Backup status, verified inventory and manual backup gate (①–③).](../img/ui-18-backup-recovery.png)

![UI-18.b. Verify the backup and target, confirm the restore and wait for validation.](../img/ui-18b-restore-wizard.png)

## Troubleshooting

| Situation | What to check or do |
|---|---|
| Sign-in fails or is temporarily locked (UI-00) | Check the corporate address, wait for the configured lockout or use authorised password recovery. A generic message protects account privacy. |
| Overdue alert stays visible (UI-01) | Open and resolve the underlying invoice task. Reading an alert does not change the invoice. |
| Possible duplicate tax ID (UI-03) | Check the existing record. Use **Open**, **Reactivate** or the permitted **Continue as new** action after review. TurbineH does not merge records automatically. |
| CSV rows show errors (UI-05.c) | Check the affected cells. Fix the file, or import valid rows only and use the rejected-row report to repair the rest. |
| Current obligations unavailable (UI-06.d) | Choose **Retry query** or **Keep pending**. Confirmation remains blocked until there is a successful current snapshot. |
| Issuance blocked (UI-09) | Review missing fiscal data, a stale draft, a pending approval or a closed period. The blocked draft remains unnumbered. |
| PDF pending or delivery bounced (UI-10) | Check the document stage and eligible contact. Resume document generation or resend the existing issued document. |
| Payment has no verified match (UI-11) | Leave it for review. Check amount, currency and reference before allocating. |
| Self-approval blocked (UI-13) | Ask a different eligible approver to review the current proposal. |
| `403 Access denied` on Finance (UI-14) | Check that `VIEW_FINANCIAL_REPORTS` is granted to your account, including when you are a Super Administrator. |
| Restore validation failed (UI-18.b) | Leave billing blocked, inspect the failed stage and escalate to the authorised recovery operator. |
