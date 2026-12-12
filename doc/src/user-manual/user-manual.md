# TurbineH User Manual

For staff using TurbineH to manage customers, invoices and payments. The numbered callouts in the figures match the wireframes. The **Help · Manual §UI-xx** label on each screen points to the chapter with the same ID.

## Roles and access

| Role | Main responsibilities |
|---|---|
| Operational User (OU) | Work on assigned customers and invoices. Creating, issuing, sending, reconciling and pausing follow-up require the applicable capabilities. |
| Administrator (AD) | Manage customer assignments and delegations, review annual rates, confirm cancellations, prepare corrections and approve requests within the delegated threshold. Staff-account changes require delegated authority. |
| Super Administrator (SA) | Handle privileged staff changes, higher-threshold approvals, system configuration, audit, backups and recovery. Period reopening requires `REOPEN_PERIODS`. Finance still requires `VIEW_FINANCIAL_REPORTS`. |

Use the sidebar to open the sections available to your account. On mobile, use **Home**, **Customers**, **Invoices**, **Approvals** and **More**. If an action is disabled, check the reason shown. If a link opens **403 Access denied**, choose **Back to workspace** and ask the responsible administrator whether you need that access.

- **Operational User:** Start at [Daily workspace](#ui-01--daily-workspace-and-notifications), then see [Customers](#ui-02--find-customers), [Invoices](#ui-07--find-invoices), [Reconciliation](#ui-11--reconcile-or-reverse-a-payment) or [Billing issues](#ui-12--handle-billing-or-delivery-issues).
- **Administrator:** See [Subscriptions](#ui-06--manage-subscriptions-and-cancellation), [Approvals](#ui-13--decide-or-track-approvals), [Finance and periods](#ui-14--use-finance-and-manage-accounting-periods) and [Staff assignments](#ui-15--staff-assignments-and-delegations).
- **Super Administrator:** See [Finance and periods](#ui-14--use-finance-and-manage-accounting-periods), [Policies and templates](#ui-16--change-policies-and-templates), [Audit and automation](#ui-17--inspect-audit-and-automation-health) and [Backup and recovery](#ui-18--create-a-backup-and-restore-safely).

## UI-00 · Sign in and password recovery

**All staff · UC-01**

1. Enter your verified corporate email and password on **Sign in**. Select **Forgot password?** to request a recovery link if you cannot sign in.
2. Follow the one-time link in the recovery email and choose a new password before the link expires. Request a fresh link if it was used or expired.
3. If you see the idle warning, choose **Stay signed in** to return to the same screen. If the session has expired, sign in again. Sign out before leaving a shared device.

![UI-00. Sign-in form (②), recovery (③) and status messages (④).](../img/ui-00-sign-in.png)

## UI-01 · Daily workspace and notifications

**All staff · UC-09**

1. Review the work queue (④): **Due soon**, **Overdue**, **To reconcile**, **Delivery problems**, **Approvals**, **Annual reviews** and **My tasks**. Open the relevant card, or open a ready draft to review it for issuance. The available actions depend on your permissions.
2. Use **Mark read** or **Mark handled** in notifications (⑤). Reading an overdue alert leaves the invoice overdue. Resolve the underlying task on its own screen.
3. Add favourites or use recent items (⑥) and saved views to return to frequent work. Administrators with broader scope can use **Global inbox**. External cancellation requests appear as pending tasks.

![UI-01. Scope (②), quick actions (③), work queue (④) and notifications (⑤).](../img/ui-01-workspace.png)

## UI-02 · Find customers

**OU in assigned scope; AD and SA · UC-02, UC-09**

1. Open **Directory** in the sidebar, or **Customers** on mobile. Search by trading name, legal name, tax ID or contact email (②).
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

1. From the directory or workspace, choose **Import CSV** and upload a UTF-8 CSV. Use **Download CSV template** when starting a new file.
2. Map all required columns and choose **Next: Preview**. Check any changed fields and per-row errors before importing. Use **Back to mapping** to correct a mapping, or **Cancel import** to return to the directory without importing.
3. Fix and re-upload the source file, or confirm importing only the valid rows. Error rows and unresolved duplicates stay out of the import. Check the result and use **Download rejected rows CSV** to fix rejected rows. For more than 1,000 rows, check **Jobs** for the result.

![UI-05. Upload (①), mapping (②) and result (③).](../img/ui-05-csv-import.png)

![UI-05.c. Review the row validation and choose how to proceed.](../img/ui-05c-csv-preview.png)

## UI-06 · Manage subscriptions and cancellation

**OU within scope; AD or SA for protected decisions · UC-04, UC-10, UC-11, UC-17**

1. In the customer record, open **Subscription**. Check terms, start date and any prorated charge. Complete missing fiscal details before confirming.
2. Select **Pause subscription** to record a reason and dates. For an exception or annual review, verify the evidence and effective date. Keep the current rate until any required approval is applied.
3. With `CANCEL_SUBSCRIPTIONS`, choose **Record cancellation** or open the pending task in **My tasks**. Check the reason, date and **Current Obligations**. If unavailable, choose **Retry query** or **Keep pending**.
4. Choose **Confirm cancellation** after a successful check. Debt triggers a warning but does not stop confirmation. Future recurring billing stops from the effective date; past invoices remain collectible.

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
3. To correct an issued invoice, open its record and select **Create corrective invoice**. Review the original reference, enter the reason and preview the financial impact. The period used for the correction must be open or reopened. Obtain approval if required. The correction gets its own number in the corrective series; the original stays intact. A correction does not record a refund or payment.

![UI-08. Customer and terms (②–③), lines and totals (④–⑤) and save actions (⑧).](../img/ui-08-invoice-composer.png)

## UI-09 · Issue an invoice

**Staff with `ISSUE_INVOICES` · UC-19, UC-17**

1. Check the final preview and checklist for fiscal data, totals, access and an open or reopened period. Choose **Submit for approval** when required and wait for the current draft to be approved.
2. If the draft changed, choose **Reload preview** and check it again. If approval was rejected, return to the draft to make the necessary changes.
3. Choose **Issue invoice**. The system assigns the number and preserves the original PDF before dispatch. Check the number and document status on the resulting **Invoice record**.

![UI-09. Final preview (②), validation (③), consequences (④) and Issue invoice (⑤).](../img/ui-09-issue-gate.png)

## UI-10 · Download, resend and track an issued invoice

**Staff within invoice scope · UC-08, UC-19, UC-20**

1. Check **Lifecycle**, **PDF**, and **Last delivery** independently. Choose **Download original PDF** when available. If PDF creation failed after numbering, recover the document stage for the same invoice.
2. In the delivery log, check the recipient and last attempt. If you have permission to send invoices, choose **Resend** and verify the channel and recipient. Use WhatsApp only with consent and a valid number. After a bounce, use **Fix contact** and return to the invoice before resending, or **Report issue** if needed. Resending uses the same number and original PDF.
3. Review automatic reminders and verified payments separately. The reminder history shows scheduled, dispatched or suppressed follow-up; a reminder does not settle a balance.

![UI-10. Document and delivery status, actions (②), attempts (④) and reminders (⑤).](../img/ui-10-invoice-record.png)

## UI-11 · Reconcile or reverse a payment

**Staff with `RECONCILE_PAYMENTS`; reversal requires `REVERSE_RECONCILIATIONS` · UC-07**

1. Open **Reconciliation** in the sidebar or the **To reconcile** shortcut in the workspace. Choose **Needs review** or **Discrepancies**. Compare the provider reference, amount and currency with the eligible invoices before selecting a candidate.
2. Enter the allocation reason, check the balance effect and select **Allocate payment**. An underpayment leaves a balance outstanding. An overpayment leaves evidence of excess and does not create an automatic refund.
3. If an allocation was incorrect, choose **Reverse allocation**, record the reason and check the new balance. The reversal preserves the original evidence and its history.

![UI-11. Review queue (②–③), immutable evidence and candidates (④–⑤), allocation and reversal (⑥–⑦).](../img/ui-11-reconciliation.png)

## UI-12 · Handle billing or delivery issues

**Staff with `MANAGE_ISSUES`; pause requires `PAUSE_FOLLOW_UP` · UC-16, UC-08**

1. To inspect an existing issue, open **Issues** in the sidebar or follow the issue from an **Overdue** or **Delivery problems** card. To log a new issue, choose **+ New issue**, **Report issue** on a customer or invoice, or **Open issue** in reconciliation. Check the linked record, owner, priority and review date.
2. Add internal comments or permitted files. Use restricted notes only when authorised. Request a fresh link when an attachment link has expired and you still have access.
3. If follow-up must pause, record a reason and review date. The balance remains unpaid. Select **Resume reminders** when appropriate. Use **Close issue** after recording the resolution.

![UI-12. Issue detail (①–②), follow-up state (③), internal thread (④–⑤) and resolution (⑥–⑦).](../img/ui-12-billing-issues.png)

## UI-13 · Decide or track approvals

**Requesters see My requests; AD and SA decide within their authority · UC-17**

1. Open **Approvals** from the workspace, then **To decide**. Check **Why pending**, the proposal version, financial impact and evidence. Above-threshold proposals go to the authorised Super Administrator.
2. When eligible, enter a comment and choose **Approve** or **Reject**. If you submitted the proposal, a different eligible person must decide. Reload a changed proposal before deciding.
3. Track requests in **My requests**. Open an approved invoice draft to return to the issue preview (UI-09). For a rejected invoice draft, choose **Revise** to return to the invoice editor (UI-08). Use reassignment if you have permission and an eligible substitute is needed.

![UI-13. Pending queue (①–②), proposal diff (③), separation of duties and decision (④–⑤).](../img/ui-13-approvals.png)

## UI-14 · Use Finance and manage accounting periods

**Dashboard and reports: `VIEW_FINANCIAL_REPORTS` · Period management: `CLOSE_PERIODS` or `REOPEN_PERIODS` · UC-12, UC-18**

1. Open **Finance**. Choose the date range and filters. Read totals per currency. Open a figure to inspect its underlying records or switch the chart to **Data table**.
2. In **Reports & exports**, request the CSV, PDF report or accounting package. For exports of more than 1,000 items, check **Jobs**. Download the file while the link is valid and you still have access.
3. Open **Accounting periods** in Finance. If you only have period permissions, choose **Periods** in the sidebar or under **More** on mobile. Select **Close** for an open or reopened period, or **Reopen** for a closed period if authorised. Review the checklist and enter a reason. Confirm with **Close period** or **Reopen period**. Issued invoices stay unchanged.

![UI-14. Filters and currency totals (①–②), metrics, exports and periods (③–⑤).](../img/ui-14-finance.png)

![UI-14.e. Review the period checklist and record a reason before confirming.](../img/ui-14e-period-close-gate.png)

## UI-15 · Staff, assignments and delegations

**AD for assignments and delegated account actions; SA for privileged accounts · UC-03**

1. Open **Staff & access**. In **Users**, choose **+ Invite user** or **Edit** with account management permission. Verify the corporate email and status, and choose only roles your account can grant.
2. Use **Portfolio assignments** or **Delegations** with assignment permission. Check the active assignee, scope and dates. Preview which open tasks will move and who will remain responsible.
3. Before deactivating an account, review which sessions will end and which items need reassignment. If an invitation failed, check its status and choose **Resend invite**.

![UI-15. Staff directory (①), account controls (②) and assignments and delegations (③–④).](../img/ui-15-staff-access.png)

## UI-16 · Change policies and templates

**Policies: SA with `CONFIGURE_SYSTEM` · Templates: staff with `EDIT_TEMPLATES` · UC-13**

1. In **Configuration**, select the permitted section and compare current and proposed policy. Preview its scope, verify the effective date and give a reason before applying a version.
2. Open **Communication & templates** in Configuration. If you can edit templates but cannot change system policies, choose **Templates** in the sidebar or under **More** on mobile. Choose the language, check the required tokens and use **Send test to myself**. Review the test and save the version for future work.

![UI-16. Policy sections (①), schedule preview (②) and version controls (③–⑥).](../img/ui-16-configuration.png)

## UI-17 · Inspect audit and automation health

**SA with `INSPECT_AUDIT` · UC-14**

1. Open **Audit & health** from the sidebar, or use a run or health link in **Configuration** if you have both permissions. Check recurring invoice runs, pending dispatch, integration errors and the last verified backup. For a run marked **Completed with errors**, inspect the counts and affected stages.
2. Filter the audit trail and open an event to see the action, result and correlation ID. The audit trail is read-only. Use **Go to Backup & recovery** to manage backups when you have the required access.

![UI-17. Health cards (①), run history (②) and append-only audit records (③–④).](../img/ui-17-audit-health.png)

## UI-18 · Create a backup and restore safely

**SA with `CREATE_BACKUPS` or `RESTORE_BACKUPS` as applicable · UC-21, UC-22**

1. Open **Backup & recovery**. To create a manual copy, choose **Create manual backup**, review the scope and confirm. Check that the copy is verified. A failed or invalid copy leaves the last valid recovery point available.
2. To restore, choose **Restore** on a **Valid** backup and select the approved target. Review the scope and effects. You can cancel before confirming without changing the target. Enter a reason and type the exact target name to enable **Restore backup**.
3. Wait for the validation checks. If a check fails, the status is **Recovery incomplete** and billing stays blocked. Choose **Close** to return to **Backup & recovery**, or **Inspect audit** if you have permission.

![UI-18. Backup status, verified inventory and manual backup gate (①–③).](../img/ui-18-backup-recovery.png)

![UI-18.b. Verify the backup and target, confirm the restore and wait for validation.](../img/ui-18b-restore-wizard.png)

## Troubleshooting

| Situation | What to check or do |
|---|---|
| Sign-in fails or is temporarily locked (UI-00) | Check the corporate address, wait for the configured lockout or use authorised password recovery. A generic message protects account privacy. |
| Overdue alert stays visible (UI-01) | Open and resolve the underlying invoice task. Reading an alert does not change the invoice. |
| Possible duplicate tax ID (UI-03) | Check the existing record. Use **Open record**, **Reactivate** or the permitted **Continue as new** action after review. TurbineH does not merge records automatically. |
| CSV rows show errors (UI-05.c) | Check the affected cells. Fix the file, or import valid rows only and use the rejected-row report to repair the rest. |
| Current obligations unavailable (UI-06.d) | Choose **Retry query** or **Keep pending**. Confirmation remains blocked until there is a successful current snapshot. |
| Issuance blocked (UI-09) | Review missing fiscal data, a stale draft, a pending approval or a closed period. The blocked draft remains unnumbered. |
| PDF pending or delivery bounced (UI-10) | Check the document stage and eligible contact. Resume document generation or resend the existing issued document. |
| Payment has no verified match (UI-11) | Leave it for review. Check amount, currency and reference before allocating. |
| Self-approval blocked (UI-13) | Ask a different eligible approver to review the current proposal. |
| `403 Access denied` on Finance (UI-14) | Reports require `VIEW_FINANCIAL_REPORTS`, even for a Super Administrator. If you only manage periods, choose **Back to workspace** and open **Periods** in the sidebar or under **More** on mobile. |
| **Recovery incomplete** (UI-18.b) | Keep billing blocked. Choose **Close**, or **Inspect audit** if permitted, and contact the authorised recovery operator. |
