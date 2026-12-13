# Component allocation

The component views show logical responsibilities inside one server process. A class façade can provide operations for several modules. The operation list below maps the interfaces to those classes. Views 3 and 4 show the requiring module and providing adapter for each port.

## Module and port ownership

| Component | Application class | Responsibilities | Ports |
|---|---|---|---|
| Authentication | AccessController | Staff sessions and recovery | UserRepository, PasswordHasher, CommunicationService |
| Staff Administration | AccessController | Accounts, assignments and delegation | UserRepository, CustomerRepository, WorkRepository, AuditRepository, CommunicationService |
| Customer Registry | CustomerSubscriptionController | Customer records, imports and timelines | CustomerRepository, AuditRepository |
| Subscription Lifecycle | CustomerSubscriptionController | Terms, pauses and cancellations | CustomerRepository, SubscriptionRepository, WorkRepository, AuditRepository |
| Annual Rate Review | CustomerSubscriptionController | Review tasks, revenue evidence and approved rate changes | SubscriptionRepository, AnnualRevenueProvider, WorkRepository |
| Invoice Issuance | InvoicingController | Drafts, period checks, issuance, original PDFs and corrections | InvoiceRepository, SubscriptionRepository, AutomationRunRepository, ConfigurationRepository, PdfRenderer, DocumentStorage, AccountingPeriodRepository, AuditRepository |
| Invoice Delivery | InvoicingController | Dispatch, retry and delivery evidence for the original invoice | InvoiceRepository, ConfigurationRepository, DocumentStorage, CommunicationService |
| Financial Approval | ApprovalController | Decisions on specific proposals within delegated authority | ApprovalRepository, ConfigurationRepository, AuditRepository |
| Payment Reconciliation | CollectionsController | Evidence, matching, allocations and reversals | PaymentGateway, PaymentRepository, InvoiceRepository, AuditRepository |
| Reminder Processing | CollectionsController | Due reminders, eligible recipients and suspension checks | InvoiceRepository, ConfigurationRepository, CommunicationService |
| Billing Support | CollectionsController | Issues, comments, attachments and follow-up suspensions | IssueRepository, InvoiceRepository, DocumentStorage, AuditRepository |
| Daily Workspace | ReportingOperationsController | Work queue, search, alerts and notification preferences | WorkRepository, InvoiceRepository, CommunicationService |
| Debt Inquiry | ReportingOperationsController | Read-only scoped obligations and audit of external queries | InvoiceRepository, AuditRepository |
| External Access | ReportingOperationsController | Authenticate API clients and establish scoped customer context | UserRepository, CustomerRepository, PasswordHasher |
| Financial Reporting | ReportingOperationsController | Indicators, exports and recurring summaries | ReportRepository, AccountingPeriodRepository, PdfRenderer, InvoiceRepository, DocumentStorage, CommunicationService |
| Period Closing | ReportingOperationsController | Fiscal period closure or exceptional reopening | AccountingPeriodRepository, AuditRepository |
| Billing Configuration | ConfigurationController | Global policy and authorised templates | ConfigurationRepository, AuditRepository, CommunicationService |
| Audit Monitoring | AuditBackupController | Audit search and automation health | AuditRepository, AutomationRunRepository, BackupRepository |
| Backup Management | AuditBackupController | Backup verification and explicitly confirmed restoration | BackupRepository, BackupEngine, AutomationRunRepository |
| Scheduler | Scheduler | Time dispatch and recovery coordination | — |

## Application contracts

| Interface | Providing module | Class operations |
|---|---|---|
| StaffSessionService | Authentication | `login`, `logout`, `requestPasswordRecovery` |
| StaffAdministrationService | Staff Administration | `previewAssignment`, `confirmAssignment`, `createUser`, `changeRole`, `deactivateUser`, `delegateCustomers` |
| CustomerRegistryService | Customer Registry | `searchCustomers`, `previewCustomerChange`, `saveCustomer`, `getCustomerTimeline`, `previewImport`, `confirmImport` |
| SubscriptionLifecycleService | Subscription Lifecycle | `previewSubscription`, `confirmSubscription`, `pauseSubscription`, `reactivateSubscription`, `requestCommercialException`, `requestCancellation`, `confirmCancellation` |
| AnnualRateReviewService | Annual Rate Review | `createDueReviews`, `recordAnnualRevenue`, `applyApprovedReview` |
| InvoiceIssuanceService | Invoice Issuance | `offerDraftDefaults`, `prepareDraft`, `previewDraft`, `saveDraft`, `deleteDraft`, `previewIssuance`, `issueInvoice`, `resumeDocumentStage`, `downloadOriginalPdf`, `generateMonthlyInvoices`, `previewCorrection`, `correctInvoice` |
| InvoiceDeliveryService | Invoice Delivery | `sendInvoice`, `resendInvoice`, `receiveDeliveryReport`, `refreshDeliveryStatus` |
| FinancialApprovalService | Financial Approval | `requestApproval`, `listPending`, `openRequest`, `decide`, `reassign` |
| PaymentReconciliationService | Payment Reconciliation | `synchronizePayments`, `receivePaymentNotification`, `reconcileAutomatically`, `allocateManually`, `reverseReconciliation` |
| ReminderService | Reminder Processing | `runReminders` |
| BillingSupportService | Billing Support | `openIssue`, `addComment`, `addAttachment`, `createAttachmentLink`, `openAttachmentLink`, `pauseFollowUp`, `resolveIssue` |
| DailyWorkspaceService | Daily Workspace | `loadWorkQueue`, `searchWork`, `saveNamedView`, `setFavourite`, `listQuickAccess`, `setNotificationPreference`, `sendDailyDigests`, `saveAlertRule`, `evaluateAlertRules`, `openWorkItem`, `markNotification` |
| DebtSnapshotService | Debt Inquiry | `queryObligations`, `queryObligationsViaApi` |
| ExternalAccessService | External Access | `authorizeExternalRequest` |
| FinancialReportingService | Financial Reporting | `getFinancialIndicators`, `drillDown`, `generateExport`, `generateAccountingPackage`, `downloadOutput`, `scheduleSummary`, `runScheduledSummaries` |
| PeriodClosingService | Period Closing | `previewPeriodClose`, `closePeriod`, `reopenPeriod` |
| BillingConfigurationService | Billing Configuration | `getPolicy`, `previewPolicyChange`, `confirmPolicyChange`, `previewTemplate`, `sendTemplateTest`, `saveTemplateVersion` |
| AuditMonitoringService | Audit Monitoring | `searchAudit`, `openAuditEntry`, `getAutomationHealth` |
| BackupService | Backup Management | `createBackup`, `previewRestore`, `confirmRestore` |
| JobTrigger | Scheduler | `onTick`, `resumeInterruptedJobs` |

## Entry contracts

| Interface | Provider | Operation routing |
|---|---|---|
| StaffWorkspaceAPI | Staff Web Endpoint | Routes authenticated staff actions to the application contracts connected to the endpoint in view 2. For example, draft, issue and retry actions call `offerDraftDefaults`, `issueInvoice` and `resendInvoice` through their respective contracts. The endpoint builds the staff execution context. |
| ExternalBillingAPI | REST API | Debt requests route to `queryObligationsViaApi`, which calls `authorizeExternalRequest`. Cancellation intake calls `authorizeExternalRequest` with intake scope before `requestCancellation`; staff confirmation stays in StaffWorkspaceAPI. |
| ProviderEventIngress | Integration Endpoint | Routes payment events to `receivePaymentNotification` and delivery reports to `receiveDeliveryReport`. The corresponding adapters verify the source evidence. |
| ApplicationOperations | Workflow Services | Overview alias for the application interfaces in view 2. |
| ProviderOperations | External Providers | Overview alias for the external evidence and dispatch interfaces in view 3. |
| PaymentEvidenceAPI | Payment Provider | Supplies queryable payment evidence through PaymentGateway (adapted from V8 adaptee `PaymentProviderApi` by `PaymentProviderAdapter`). |
| EmailDispatchAPI | Email Provider | Accepts email delivery and exposes delivery status (adapted from V8 adaptee `SmtpClient` by `EmailAdapter`). |
| WhatsAppDispatchAPI | WhatsApp Provider | Accepts eligible WhatsApp dispatch and exposes delivery status (adapted from V8 adaptee `WhatsAppCloudApi` by `WhatsAppAdapter`). |
| RelationalStore | Database Server | Serves the relational operations used by PersistenceAdapter. |

## Domain Events & Design Pattern Allocation (V8)

Inside `Workflow Services`, internal domain events are dispatched synchronously through the V8 Observer classes (see [design-patterns.md](../structure-diagrams/design-patterns.md)):

| Architectural component | V8 pattern classes | Role & port dependencies |
|---|---|---|
| Workflow Services | `DomainEventPublisher`, `DomainEventListener`, `DomainEvent` | In-process event publisher invoked by `CollectionsController`, `InvoicingController`, `CustomerSubscriptionController`, `ApprovalController` and `AuditBackupController`. |
| Workflow Services | `StaffNotifier` | Listener resolving staff recipients and channels; uses `WorkRepository` (`saveNotification`) and `UserRepository` (`findAdministrators`). |
| Workflow Services | `AlertRuleEvaluator` | Listener evaluating event-driven FR7.2 rules (`SENDING_FAILED_TIMES`, `OUTSTANDING_BALANCE_ABOVE`); uses `WorkRepository` (`findActiveAlertRules`, `saveNotification`) and `InvoiceRepository` (`findOutstanding`, View 4a). Time-based `INVOICE_OVERDUE_DAYS` stays on `Scheduler` → `Daily Workspace`. |
| Business Model (Domain) | `InvoiceState` hierarchy, `PricingStrategy` hierarchy | Pure domain State (invoice lifecycle) and Strategy (commercial-exception pricing) objects; no infrastructure port dependencies. |
| Provider Adapters (Infrastructure) | `PaymentProviderApi`, `SmtpClient`, `WhatsAppCloudApi` | Simulated external provider adaptees wrapped by `PaymentProviderAdapter` (`PaymentEvidenceAPI`), `EmailAdapter` (`EmailDispatchAPI`) and `WhatsAppAdapter` (`WhatsAppDispatchAPI`). |

Billing Support and Reminder Processing coordinate through invoice follow-up state. Period Closing and Invoice Issuance share the accounting-period contract. Audit Monitoring reads the run history written by application workflows. These state dependencies use the ports in views 3 and 4.
