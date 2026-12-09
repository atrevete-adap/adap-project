# Component allocation

The [component diagram](component-diagram.pu) separates runtime responsibilities. The same application controller may be the entry façade for several logical modules; this is a modular server, not a set of independently deployed services. Only the interfaces shown as consumed are exposed at those edges.

| Component | Application class | Responsibilities | Ports |
|---|---|---|---|
| Authentication | AccessController | Staff sessions and recovery; resolve API client identity | UserRepository, PasswordHasher |
| Staff Administration | AccessController | Accounts, assignments and delegation | UserRepository |
| Customer Registry | CustomerSubscriptionController | Customer/contact records, imports and timelines | CustomerRepository, AuditRepository |
| Subscription Lifecycle | CustomerSubscriptionController | Terms, pauses and cancellations | CustomerRepository, SubscriptionRepository, WorkRepository, AuditRepository |
| Annual Rate Review | CustomerSubscriptionController | Review tasks, revenue evidence and approved rate changes | SubscriptionRepository, AnnualRevenueProvider, WorkRepository |
| Invoice Issuance | InvoicingController | Drafts, issue, documents, monthly generation and corrections | InvoiceRepository, SubscriptionRepository, AutomationRunRepository, ConfigurationRepository, PdfRenderer, DocumentStorage, AccountingPeriodRepository, AuditRepository |
| Invoice Delivery | InvoicingController | Send, resend and track the original issue | InvoiceRepository, ConfigurationRepository, DocumentStorage, CommunicationService |
| Payment Reconciliation | CollectionsController | Payment evidence, matching, manual allocations and reversals | PaymentGateway, PaymentRepository, InvoiceRepository, AuditRepository, WorkRepository |
| Reminder Processing | CollectionsController | Determine and dispatch due reminders | InvoiceRepository, CommunicationService |
| Billing Support | CollectionsController | Issues, comments, attachments and follow-up suspensions | IssueRepository, InvoiceRepository, DocumentStorage, AuditRepository, WorkRepository |
| Financial Approval | ApprovalController | Decide an exact proposal within delegated authority | ApprovalRepository |
| Daily Workspace | ReportingOperationsController | Work queue, search, alerts and notification preferences | WorkRepository, InvoiceRepository |
| Debt Inquiry | ReportingOperationsController | Calculate scoped obligations without mutating billing | InvoiceRepository |
| Financial Reporting | ReportingOperationsController | Indicators, output generation and recurring summaries | ReportRepository, AccountingPeriodRepository, PdfRenderer, InvoiceRepository |
| Period Closing | ReportingOperationsController | Fiscal period closure or exceptional reopening | AccountingPeriodRepository |
| Billing Configuration | ConfigurationController | Global policy and authorised templates | ConfigurationRepository |
| Audit Monitoring | AuditBackupController | Audit search and automation health | AuditRepository, AutomationRunRepository, BackupRepository |
| Backup Management | AuditBackupController | Validate backups and coordinate confirmed restoration | BackupRepository, BackupEngine, AutomationRunRepository |

The Ports column allocates the dependencies declared for the existing façades and the logical calls shown in the component views. It is not a new list of controller methods. Scheduled jobs keep the same callable controller operations and system context; see the [architecture](architecture.md#3-scheduler-and-collaboration).
