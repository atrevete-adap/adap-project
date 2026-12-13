# Class Diagram — Reading Guide and Traceability

Companion to [class-diagram.pu](class-diagram.pu) and [class-diagram-view-map.pu](class-diagram-view-map.pu) (`#45`, `#81`). This guide explains how the UML class diagram is organized into readable views, how those views interconnect, why associations are unidirectional by default (with only four justified bidirectional links), and how the 22 [use case contracts](../behavioral-diagrams/use-cases/README.md) trace to operations in the model.

> **Verification:** `node scripts/validate-class-diagram.cjs` checks declared types, domain-model parity, unidirectional/bidirectional rules, non-empty classes, view images and use-case operation traceability. `python3 scripts/check-design-consistency.py` checks cross-diagram consistency with the domain model, component diagram and sequence diagrams.

---

## 1. How to Read the Diagram

- **Single source of truth.** Every class, interface and enumeration is defined **once** in [class-diagram.pu](class-diagram.pu). The `$VIEW` variable at the top selects `all` (Overview) or one of the 8 modular views (`customers`, `invoicing`, `collections`, `access`, `operations`, `application`, `ports`, `patterns`). Nothing is redefined across views.
- **Ten self-contained pages in `doc/structure-diagrams/class-diagram.pdf`:** Page 1 is the **View Map**, Page 2 is the **Complete Overview (`all`)**, Pages 3–9 are the **7 modular views (V1–V7)** and Page 10 is **V8 Design Patterns**. Every page carries a title, a caption stating its responsibility and cross-view anchors, and a notation legend so it can be read on its own.
- **Home view vs. anchor rule.** Every class has **one home view**, where it is drawn with **all its attributes and operations** (and again in full in the Overview). When a class from another view appears as a cross-view connection (**anchor**), its **attributes stay visible** while its methods are omitted (`hide <Anchor> methods`) to keep pages readable; the page caption names each anchor and its home view (e.g., *`Invoice -> V2 Invoicing`*). **No class box is ever empty**, and **interfaces always show their full operation contract**.
- **Base domain model preserved.** All 15 business concepts from [domain-model.pu](domain-model.pu) keep their names, attributes and association multiplicities (with `Invoice`–`Payment` refined through `Reconciliation`). While the domain model is conceptual and undirected with verb labels, this technical class diagram refines it with **navigability arrows** and **role names** (following Session 2.0).
- **Layers and `ExecutionContext`.** Layer boundaries follow [architecture.md](../architectural-view/architecture.md). Every protected controller operation receives `ctx: ExecutionContext`, identifying a staff user, an API client or the system identity used by `Scheduler`.

### Notation Quick Reference

| Notation | Meaning |
| --- | --- |
| `A --> B` | **Unidirectional association** (default, Rule R1): `A` holds a reference to `B` named by the target role (e.g., `responsible`, `customer`). |
| `A *--> B` | **Composition** (Rule R2): strong whole-to-part lifecycle ownership (`A` owns and manages `B`; parts never point back). |
| `A -- B` | **Bidirectional association** (Rule R3): restricted exclusively to **B1–B4**, each carrying an explicit `note on link` rationale. |
| `A ..> B` | **Dependency** (Rule R4): transient usage during an operation without storing a permanent reference (e.g., `CustomerImport ..> Customer`, controller → port). |
| `A ..\|> B` | **Interface realisation**: class `A` implements interface `B`. |
| `A --\|> B` | **Generalisation** (V8 only): concrete invoice states inherit the shared behaviour of an abstract state. |
| `A o--> B` | **Aggregation** (V8 only): a shared part that the whole does not own, e.g. an invoice's current `InvoiceState` or the publisher's listeners. |
| **Stereotypes** | Domain classes carry none: a class holds data and behaviour, while "entity" belongs to the data design (ER diagram). Only the stereotypes used in the course are kept: `<<control>>` (the 8 use-case controllers and `Scheduler`, BCE), `<<interface>>` (all 26 interfaces, because `hide circle` hides the interface icon) and `<<enumeration>>`. Adapters are shown by colour, name and realization (`..\|>`), not by a stereotype. |
| **Colours** | Yellow: main domain classes. White: supporting classes and interfaces. Blue: application controllers. Green: domain ports (interfaces). Grey: value objects/DTOs and infrastructure adapters. |

---

## 2. View Map and Interconnections

![Class Diagram View Map](../img/class-diagram-view-map.png)

### 2.1 View Responsibilities (Pages 1–10)

| Page | View (`$VIEW`) | Image | Core question / responsibility | Home classes & contracts (shown in full) | Cross-view anchors (attributes only; interfaces in full) |
| --- | --- | --- | --- | --- | --- |
| **1** | View Map | [class-diagram-view-map.png](../img/class-diagram-view-map.png) | How are the 8 views organized and connected? | Package-level architecture map (no empty class boxes) | — |
| **2** | Overview (`all`) | [class-diagram.png](../img/class-diagram.png) | Is the complete system design consistent as one model? | All 174 types grouped into packages named `V1`–`V8`, including all controller-to-port dependencies | — |
| **3 (V1)** | `customers` | [class-diagram-customers.png](../img/class-diagram-customers.png) | What has each customer contracted? | `Customer`, `Contact`, `CustomerContact`, `CustomerImport`, `Subscription`, `SubscriptionPause`, `CommercialException`, `RateTier`, `AnnualReview`, `Cancellation`, `CustomerData`, `SubscriptionTerms` + related enums | `User` (V4), `Concept` (V2) |
| **4 (V2)** | `invoicing` | [class-diagram-invoicing.png](../img/class-diagram-invoicing.png) | How is a legally compliant invoice drafted, issued and corrected? | `Invoice`, `InvoiceLine`, `Concept`, `Tax`, `InvoiceSeries`, `IssuedSnapshot`, `InvoiceDocument`, `AccountingPeriod`, `InvoiceProposal`, `Money` + related enums | `Customer` (V1), `Subscription` (V1), `User` (V4), `AutomationRun` (V5) |
| **5 (V3)** | `collections` | [class-diagram-collections.png](../img/class-diagram-collections.png) | How does an invoice reach the customer, get paid and handle issues? | `DeliveryAttempt`, `MessageTemplate`, `Reminder`, `Payment`, `Reconciliation`, `BillingIssue`, `AnnotationTarget`, `Comment`, `Attachment`, `DownloadLink`, `DebtSnapshot` + related enums | `Invoice` (V2), `Customer` (V1), `Contact` (V1), `User` (V4), `AutomationRun` (V5) |
| **6 (V4)** | `access` | [class-diagram-access.png](../img/class-diagram-access.png) | Who may access what, and who decides sensitive approvals? | `User`, `Session`, `Delegation`, `ApiClient`, `ApprovalSubject`, `ApprovalRequest`, `ProposalSnapshot`, `WorkTask`, `Notification`, `AlertRule`, `SavedView`, `NotificationPreference`, `SearchFilters`, `WorkItem` + related enums | `Customer` (V1), `CommercialException` (V1), `AnnualReview` (V1), `Invoice` (V2) |
| **7 (V5)** | `operations` | [class-diagram-operations.png](../img/class-diagram-operations.png) | What runs automatically, and what is audited, reported and backed up? | `BillingPolicy`, `AutomationRun`, `AutomationItem`, `AuditEntry`, `ReportOutput`, `SummarySchedule`, `Backup`, `RecoveryExecution`, `ReportFilters`, `FinancialIndicators`, `HealthSummary` + related enums | `User` (V4), `ApiClient` (V4), `AccountingPeriod` (V2) |
| **8 (V6)** | `application` | [class-diagram-application.png](../img/class-diagram-application.png) | Who coordinates each use case and calls the domain ports? | 8 controllers, `Scheduler`, `ExecutionContext`, `SystemTimer`, `ValidationResult`, `Preview` | All 7 service ports & 14 repositories (V7); `DomainEventPublisher` → V8 (Observer) |
| **9 (V7)** | `ports` | [class-diagram-ports.png](../img/class-diagram-ports.png) | How is the outside world plugged in via dependency inversion? | 7 service ports, 14 repositories, 9 infrastructure adapters, 6 boundary DTOs (`TransactionEvidence`, `DeliveryEvidence`, `DispatchReceipt`, `OutboundMessage`, `DocumentContent`, `DocumentRef`) | Adaptees `PaymentProviderApi`, `SmtpClient`, `WhatsAppCloudApi` → V8 (Adapter) |
| **10 (V8)** | `patterns` | [class-diagram-patterns.png](../img/class-diagram-patterns.png) | Which GoF patterns shape the design, and how do they work? | **State** (`InvoiceState`, `IssuedInvoiceState`, `OpenInvoiceState` and 8 concrete states), **Observer** (`DomainEventPublisher`, `DomainEventListener`, `StaffNotifier`, `AlertRuleEvaluator`, `DomainEvent`), **Strategy** (`PricingStrategy` and 4 pricing classes), **Adapter** adaptees (`PaymentProviderApi`, `SmtpClient`, `WhatsAppCloudApi`); code notes for each | `Invoice` → V2 and `Subscription` → V1 (attributes only), `Notification` → V4 (no methods); `InvoiceStatus` (V2), `CommercialException` (V1), `AlertRule` (V4), ports `PaymentGateway`, `CommunicationService`, `WorkRepository`, `UserRepository`, `InvoiceRepository` and the 3 adapters (V7) in full. Full rationale: [design-patterns.md](design-patterns.md) |

### 2.2 Cross-View Interconnection Matrix

Four **hub classes** carry almost every domain link between views: **`Customer` (V1)**, **`Invoice` (V2)**, **`User` (V4)** and **`AutomationRun` (V5)**. Rows represent the view holding the reference; columns represent the anchor's home view.

| From ↓ / To → | V1 Customers | V2 Invoicing | V4 Access | V5 Operations |
| --- | --- | --- | --- | --- |
| **V1 Customers** | — | `Concept` | `User` (`responsible`, `runBy`) | — |
| **V2 Invoicing** | `Customer`, `Subscription` | — | `User` (`closedBy`) | `AutomationRun` (`generatedBy`) |
| **V3 Collections** | `Customer`, `Contact` | `Invoice` (`deliveries`, `allocations` [B2], `invoice`) | `User` (`owner`, `author`, `mentioned`, `uploadedBy`, `allocatedBy`, `reversedBy`) | `AutomationRun` (`sentBy`) |
| **V4 Access** | `Customer`, `CommercialException`, `AnnualReview` | `Invoice` (`approvals` [B4]) | — | — |
| **V5 Operations** | — | `AccountingPeriod` | `User`, `ApiClient` | — |

- **V6 → V7:** Application controllers depend on V7 ports and repositories through 49 `..>` dependencies.
- **V8 Design Patterns:** `Invoice` (V2) holds its `InvoiceState`; `CommercialException` (V1) chooses a `PricingStrategy`; the V7 adapters hold their adaptees; five V6 controllers publish to `DomainEventPublisher`; the V8 listeners create `Notification`s and read `AlertRule`s (V4) and use `WorkRepository`, `UserRepository` and `InvoiceRepository` (V7).
- **V7 internal:** Concrete infrastructure adapters (`*Adapter`, `PersistenceAdapter`) realise every service port and all 14 repositories via `..|>`.
- **Layering rule:** Domain classes (V1–V5) never depend on the Application layer (V6); this is enforced automatically by `validate-class-diagram.cjs`.

---

## 3. Navigability Rules and Bidirectional Rationale

Out of **74 associations** in the class diagram, **70 are unidirectional** (60 plain `-->`, 8 compositions `*-->` and 2 shared aggregations `o-->`) and **only 4 are bidirectional (`--`)**.

### 3.1 Navigability Rules (R1–R4)

- **R1 — Unidirectional by default.** The arrow starts at the class whose operations need the target reference in memory. Reverse lookups (especially unbounded collections such as *"all invoices of a customer"*) are resolved by repository queries rather than keeping bidirectional lists in memory — e.g., `Customer.calculateObligations` receives invoices fetched by `InvoiceRepository.findOutstanding`.
- **R1b — Records point to their creator/origin.** Operational records point once to whoever created or triggered them (`requestedBy`, `generatedBy`, `author`, `sentBy`, `reversedBy`); the producer never holds a growing list of historical records.
- **R2 — Composition (`*-->`) points whole → part only.** Used in 8 ownership relationships (`Invoice *--> InvoiceLine`, `Invoice *--> IssuedSnapshot`, `Invoice *--> InvoiceDocument`, `Subscription *--> SubscriptionPause`, `Subscription *--> CommercialException`, `User *--> Session`, `ApprovalRequest *--> ProposalSnapshot`, `AutomationRun *--> AutomationItem`). Parts never hold a back-reference.
- **R3 — Bidirectional (`--`) only under strict justification.** Permitted only when (a) real operations on **both** ends need the link in memory, and (b) a single controlled operation maintains consistency so the two ends cannot drift apart. Every bidirectional link carries a `note on link` directly on the diagram and is enforced by an allowlist in `validate-class-diagram.cjs`.
- **R4 — Association vs. dependency.** Stored references use solid associations (`-->`); transient creation/usage without storing a reference uses dashed dependencies (`..>`). Example: `CustomerImport ..> Customer` because an import creates customers without keeping references to them (matching the ER diagram, which has no foreign key between `customer_imports` and `customers`).

> **Note on OOP navigability vs. SQL foreign keys:** An arrow like `Invoice --> InvoiceLine` reflects in-memory object traversal (`Invoice.recalculateTotal` iterates its lines). In a relational database, foreign keys must sit on the "many" table (`invoice_lines.invoice_id`), so SQL FK direction and OOP navigability intentionally differ where appropriate.

### 3.2 The Four Justified Bidirectional Associations (B1–B4)

| ID | View | Association | Rationale (both directions + invariant control) |
| --- | --- | --- | --- |
| **B1** | V2 | `Invoice "0..1 original" -- "0..* corrections" Invoice` | The original sums its issued corrections in `Invoice.adjustedTotal`, while each corrective invoice must reference its original's number in `IssuedSnapshot`. Both ends are the same class and only `Invoice.linkCorrection` writes the link. |
| **B2** | V3 | `Invoice "1 invoice" -- "0..* allocations" Reconciliation` | `Invoice.allocatedAmount` and `Invoice.outstandingBalance` sum active allocations; `CollectionsController.reverseReconciliation` starts from a `Reconciliation` and must refresh its owning `Invoice` (`Invoice.refreshPaymentStatus`). |
| **B3** | V3 | `Reconciliation "0..* allocations" -- "1 payment" Payment` | `Payment.unallocatedAmount` sums its allocations, and `Reconciliation.reverse` frees allocated amount on its `Payment`. Only `Payment.allocateTo` creates the link and only `Reconciliation.reverse` deactivates it. |
| **B4** | V4 | `ApprovalRequest "0..* approvals" -- "0..1 invoice" Invoice` | `Invoice.hasCurrentApproval` guards issuance without external lookup; `ApprovalController.decide` enters from an `ApprovalRequest` and must reach the `Invoice` whose `ProposalSnapshot` it froze. |

**Why `Invoice --> DeliveryAttempt` is unidirectional (not B5):** `Invoice.isNotified` reads its delivery attempts in memory. When an external email/WhatsApp provider sends a webhook report identifying only `providerMessageRef`, `InvoiceRepository.findByDeliveryProviderRef` joins `delivery_attempts.invoice_id` in the database and returns the owning `Invoice` directly; `Invoice.findDeliveryAttempt` locates the attempt to record the verified evidence, and on bounce `Invoice --> Customer --> User` reaches the responsible staff member without needing a reverse pointer from `DeliveryAttempt` to `Invoice`.

---

## 4. Design Decisions

These decisions document both core architectural constraints and open client questions resolved for the design (`#51`, `#81`). Points marked *to validate* will be confirmed with TurbineH or its accounting firm before implementation.

| # | Topic | Decision | Rationale / Source |
| --- | --- | --- | --- |
| 1 | Corrective invoices (signed difference vs. replacement) | **Signed difference**, always linked to the original invoice. A correction is never corrected: any further adjustment is a new correction of the same original. | Keeps one flat chain per original so `Invoice.adjustedTotal` and `Invoice.outstandingBalance` stay unambiguous (`FR2.8`, `FR2.8.2`, `FR2.3.4`). Fiscal format *to validate* with the accounting firm. |
| 2 | Draft, issuance and sending separation | `InvoicingController.prepareDraft`/`InvoicingController.saveDraft`, `InvoicingController.issueInvoice` and `InvoicingController.sendInvoice` are distinct stages. Only `Invoice.issue` assigns a definitive number and freezes `IssuedSnapshot`. Retries and resends (`InvoicingController.resumeDocumentStage`, `InvoicingController.resendInvoice`) never re-issue; each resend adds a new `DeliveryAttempt`. | Prevents numbering gaps or altered fiscal documents (`UC-05`, `UC-19`, `UC-20`, `FR2.4.1`, `FR2.4.2`, `FR2.7.5`). |
| 3 | Excess payment handling | **Visible on the invoice** via `Invoice.excessAmount` and recorded as a discrepancy. Never netted automatically across invoices and never creates a refund. Reassignment uses `CollectionsController.reverseReconciliation` + `CollectionsController.allocateManually`; cash refunds follow `UC-15` ext. 8a. | `FR3.1.2`, `FR3.1.3`, `FR3.1.4`, Out of Scope. |
| 4 | Amounts and immutable records | `Money` pairs `Decimal` with an explicit `CurrencyCode` and never converts currencies. `IssuedSnapshot`, `InvoiceDocument`, `ProposalSnapshot` and `AuditEntry` are read-only; each carries its own verification/matching behaviour (`IssuedSnapshot.verifyTotals`, `InvoiceDocument.verifies`, `ProposalSnapshot.matches`). Pure data-carrier value objects (`Preview`, `ValidationResult`, `DebtSnapshot`, DTOs) intentionally hold no lifecycle methods. | `FR2.11`, `FR2.6`, `BR-06`, Session 2.0 (anti-anemic rule applies to domain classes with lifecycle rules, not immutable DTOs). |
| 5 | Payments and reconciliations | `Reconciliation` refines the domain model's many-to-many `Invoice`–`Payment` link, recording allocated amount, immutable evidence, `allocatedBy`, `reversedBy` and reversal reason. Paid status derives solely from active allocations. | `UC-07`, `FR3.1`. |
| 6 | Approvals and stale proposals | `ApprovalRequest` owns a read-only `ProposalSnapshot`, tracks optional `substitute` for `ApprovalRequest.reassign`, and `ApprovalRequest.isProposalCurrent` delegates to `ProposalSnapshot.matches` to reject decisions on modified proposals. `ApprovalRequest.canBeDecidedBy` enforces thresholds and separation of duties. | `UC-17`, `FR11`, `FR11.1`. |
| 7 | Cancellation and debt separation | `Cancellation` has no association with `Invoice`. `Subscription.stopBillingFrom` stops future recurring billing while open invoices remain in collection. | `UC-10`, `FR4.1`, decision `C4`. |
| 8 | Audit, policies and backups | `AuditRepository` exposes only `AuditRepository.append` and `AuditRepository.search` (append-only). `BillingPolicy` is versioned and read by `Scheduler` via `BillingPolicy.dueJobs`. `Backup` and `RecoveryExecution` are separate; restoration runs only through explicit `AuditBackupController.confirmRestore`. | `UC-13`, `UC-14`, `UC-21`, `UC-22`, `FR9.1.1`, `FR13.3`. |
| 9 | Comments and scoped attachments | `Comment` and `Attachment` each point one-way to one `AnnotationTarget` (`Customer`, `Invoice` or `BillingIssue`), enforcing scope via `AnnotationTarget.scopeCustomer` and `AnnotationTarget.scopeInvoice`. `BillingIssue.open` enforces that an issue's invoice belongs to its customer. `CommunicationService` never accepts `Comment` or `Attachment`. | `FR12`, `FR12.1`, `FR12.2`, `UC-16`. |
| 10 | Delivery evidence (one-way ownership) | No controller operation accepts a caller-supplied `DeliveryStatus`. `InvoicingController.receiveDeliveryReport` verifies origin via `CommunicationService.verifyDeliveryReport`, loads the owning `Invoice` via `InvoiceRepository.findByDeliveryProviderRef`, selects the attempt via `Invoice.findDeliveryAttempt`, checks `DeliveryAttempt.matches`, and records verified evidence via `DeliveryAttempt.recordObservedResult`. Each adapter verifies provider authenticity internally (shared secret for simulated providers). | `UC-20` steps 6–8, `FR2.7.3`, `FR2.7.4`, `FR14.4`, `NFR-07`. |
| 11 | Could requirements retained (`FR7.2`, `FR12.2`) | Alert rules (`AlertRule`, `AlertCondition`) and attachments (`Attachment`, `DownloadLink`) remain in the design because their use-case extensions exist (`UC-09` 1c, `UC-16` 4d–4g); nothing in the core depends on them. `OUTSTANDING_BALANCE_ABOVE` is evaluated per customer and currency via `AlertRule.matchesCustomer`; `INVOICE_OVERDUE_DAYS` and `SENDING_FAILED_TIMES` run per invoice via `AlertRule.matches`. | Keeps design and contracts consistent (`#51` decisions 3 & 4). |
| 12 | Default attachment policy limits | Configurable in `BillingPolicy`; initial defaults (*to validate* with TurbineH): formats `PDF, PNG, JPG, XLSX, CSV, DOCX`, max `10 MB`, download links valid `15 minutes`. | `FR12.2` (`#51` decision 7). |
| 13 | Invoice status after partial vs. full correction | When outstanding balance reaches 0 after a correction, status becomes `RECTIFIED`. When an amount remains due (e.g., 1000 original, -200 correction, 0 paid → 800 due), the original keeps its active collection status (`SENT` or `OVERDUE`) so reminders continue. Balances always come from balance operations, never from status alone. | `FR2.3`, `FR3.2` (`#51` decision 5). |
| 14 | Invoice lifecycle vs. collection conditions | `InvoiceStatus` keeps only lifecycle states: `DRAFT`, `PENDING_APPROVAL`, `ISSUED`, `SENT`, `OVERDUE`, `PAID`, `UNCOLLECTIBLE`, `RECTIFIED`. FR2.3's "with discrepancy" is `Invoice.hasDiscrepancy()`, derived from the balances: some amount allocated and either a balance outstanding or an excess paid (FR3.1.3). A payment not yet allocated keeps its discrepancy on `Payment` (`PENDING_REVIEW`, `Payment.recordDiscrepancy`) until manual allocation (UC-07 5a); `PaymentStatus` therefore has no `WITH_DISCREPANCY`. "Disputed" is the `disputed` attribute of `Invoice`, set by `pauseFollowUp(..., disputed = true)` with reason and review date (FR3.4.1); `resumeFollowUp` clears `followUpPaused` and `disputed`. `SearchFilters` and `ReportFilters` filter on both (FR8.3.2, FR8.6). | FR2.3 lists them in an "e.g." list. Both can hold while an invoice is `SENT` or `OVERDUE`: FR3.4.2 requires a disputed invoice to still show as unpaid, and FR2.3.1 sets `OVERDUE`/`PAID` automatically, which would overwrite a `DISPUTED` state. Gives the State pattern (`#96`) clean states. |
| 15 | State for the invoice lifecycle (`#96`) | `Invoice` keeps `status` (persisted, ER `invoices.status`) and delegates every state-dependent operation to `- state: InvoiceState`. Interface defaults refuse what a state does not allow (BR-06). `IssuedInvoiceState` holds the one balance rule: `PAID`/`OVERDUE` and back (FR2.3.1, B2), `RECTIFIED` only at balance 0 after an issued correction (decision 13), and no correction of a corrective invoice (decision 1). `DRAFT → PENDING_APPROVAL` comes from UC-17 (`submitForApproval`), `ISSUED → SENT` from `sendInvoice` (`markSent`). | Removes the per-method `if status` checks; each rule lives in one place. Session 3.4, slides 26–34. |
| 16 | Observer for business events (`#96`) | Controllers publish a `DomainEvent` to `DomainEventPublisher`; `StaffNotifier` (FR7, FR7.1, FR7.1.2: explicit recipient, else the customer's responsible user, else administrators, on each user's chosen channel) and `AlertRuleEvaluator` (FR7.2, event-driven conditions only; `INVOICE_OVERDUE_DAYS` stays on the daily `evaluateAlertRules` job) are listeners. The audit trail (FR9.1) is **not** a listener. `NotificationEvent` gains `PAYMENT_NEEDS_REVIEW`, for UC-07 step 8 (notify the result when a payment is kept for manual review). | A new event or recipient no longer touches every controller. NFR-05 requires an audit record for 100% of FR9.1 operations, so entries are written in the same transaction as the change and stay explicit. Session 3.4, slides 4–15. |
| 17 | Strategy for commercial-exception pricing (`#96`) | `CommercialException.pricingStrategy(currency)` returns one `PricingStrategy` per `ExceptionType`; `Subscription` uses `StandardPricing` when no exception is active. | FR5.2: discounts, free periods and extra services price the same recurring invoice differently; a new exception type is a new class. Session 3.4, slides 16–25. |
| 18 | Adapter for simulated providers (`#96`) | Each adapter wraps an adaptee with an incompatible API: `PaymentProviderApi` (JSON movements), `SmtpClient` (mail), `WhatsAppCloudApi` (template messages). | The ports were already the targets; the adaptees make the translation explicit. Providers are simulated (FR3, FR2.7.1) and must be replaceable (NFR-07). Session 3.3, slides 4–12. |

---

## 5. Use Case Traceability, Balances and Coverage

### 5.1 Main Scenario Traceability (UC-01 to UC-22)

| Use case | Controller operations | Domain and port operations |
| --- | --- | --- |
| UC-01 | `AccessController.login` | `UserRepository.findByEmail`, `BillingPolicy.isAuthorisedDomain`, `User.canLogin`, `User.verifyPassword`, `PasswordHasher.matches`, `User.openSession`, `ReportingOperationsController.loadWorkQueue` |
| UC-02 | `CustomerSubscriptionController.searchCustomers`, `CustomerSubscriptionController.previewCustomerChange`, `CustomerSubscriptionController.saveCustomer`, `CustomerSubscriptionController.getCustomerTimeline` | `CustomerRepository.search`, `Customer.validateData`, `CustomerRepository.findByTaxId`, `Customer.applyChange`, `CustomerRepository.save`, `AuditEntry.record`, `AuditRepository.append` |
| UC-03 | `AccessController.previewAssignment`, `AccessController.confirmAssignment` | `ExecutionContext.authorize`, `User.canAccess`, `Customer.assignResponsible`, `WorkTask.reassignTo`, `AuditEntry.record`, `AuditRepository.append` |
| UC-04 | `CustomerSubscriptionController.previewSubscription`, `CustomerSubscriptionController.confirmSubscription` | `Customer.validateForInvoicing`, `Subscription.validateActivation`, `Subscription.previewProration`, `Subscription.activate`, `SubscriptionPause.end`, `SubscriptionRepository.save` |
| UC-05 | `InvoicingController.offerDraftDefaults`, `InvoicingController.prepareDraft`, `InvoicingController.previewDraft`, `InvoicingController.saveDraft` | `Invoice.createDraft`, `Invoice.addLine`, `Invoice.validateForIssuance`, `Invoice.recalculateTotal`, `Invoice.calculateDueDate`, `Invoice.isCurrentDraft`, `Invoice.deviationWarning`, `InvoiceRepository.save` |
| UC-06 | `Scheduler.onTick`, `InvoicingController.generateMonthlyInvoices`, `InvoicingController.prepareDraft`, `InvoicingController.issueInvoice`, `InvoicingController.resumeDocumentStage`, `InvoicingController.sendInvoice` | `BillingPolicy.dueJobs`, `AutomationRun.open`, `SubscriptionRepository.findBillable`, `Subscription.isBillableIn`, `InvoiceRepository.findForSubscriptionPeriod`, `Subscription.buildRecurringProposal`, `AutomationRun.recordItem`, `DomainEventPublisher.publish`, `StaffNotifier.update`, `AutomationRun.finish` |
| UC-07 | `Scheduler.onTick`, `CollectionsController.synchronizePayments`, `CollectionsController.receivePaymentNotification`, `CollectionsController.reconcileAutomatically` | `PaymentGateway.queryTransactions`, `PaymentGateway.verifyNotification`, `Payment.fromEvidence`, `PaymentRepository.isEventProcessed`, `PaymentRepository.findByProviderTransaction`, `InvoiceRepository.findOpenByReference`, `Payment.matchesExactly`, `Payment.allocateTo`, `Invoice.outstandingBalance`, `Invoice.refreshPaymentStatus`, `DomainEventPublisher.publish`, `StaffNotifier.update` |
| UC-08 | `Scheduler.onTick`, `CollectionsController.runReminders` | `InvoiceRepository.findDueForFollowUp`, `Reminder.isDue`, `Invoice.outstandingBalance`, `Invoice.eligibleRecipients`, `ConfigurationRepository.currentTemplate`, `Reminder.prepareMessage`, `Reminder.recordDispatch`, `DeliveryAttempt.queue`, `CommunicationService.send`, `DeliveryAttempt.recordDispatch`, `Reminder.scheduleNext`, `DomainEventPublisher.publish`, `StaffNotifier.update`, `AutomationRun.finish` |
| UC-09 | `ReportingOperationsController.loadWorkQueue`, `ReportingOperationsController.searchWork`, `ReportingOperationsController.openWorkItem`, `ReportingOperationsController.markNotification` | `WorkRepository.findWorkFor`, `WorkRepository.searchWork`, `ExecutionContext.authorize`, `User.canAccess`, `Notification.markRead`, `Notification.markHandled`, `WorkRepository.saveNotification` |
| UC-10 | `CustomerSubscriptionController.requestCancellation`, `ReportingOperationsController.queryObligations`, `CustomerSubscriptionController.confirmCancellation` | `ExecutionContext.authorize`, `WorkRepository.saveTask`, `InvoiceRepository.findOutstanding`, `Customer.calculateObligations`, `Cancellation.confirm`, `Subscription.stopBillingFrom`, `AuditRepository.append` |
| UC-11 | `ReportingOperationsController.queryObligationsViaApi`, `ReportingOperationsController.authorizeExternalRequest` | `UserRepository.findApiClient`, `ApiClient.authenticate`, `PasswordHasher.matches`, `ApiClient.allows`, `ApiClient.withinCallLimit`, `CustomerRepository.findByReference`, `InvoiceRepository.findOutstanding`, `Customer.calculateObligations`, `AuditEntry.record`, `AuditRepository.append` |
| UC-12 | `ReportingOperationsController.getFinancialIndicators`, `ReportingOperationsController.drillDown`, `ReportingOperationsController.generateExport`, `ReportingOperationsController.downloadOutput` | `ExecutionContext.authorize`, `InvoiceRepository.findMatching`, `ReportRepository.saveOutput`, `ReportOutput.isDownloadable`, `DocumentStorage.store`, `DocumentStorage.retrieve` |
| UC-13 | `ConfigurationController.getPolicy`, `ConfigurationController.previewPolicyChange`, `ConfigurationController.confirmPolicyChange` | `ConfigurationRepository.currentPolicy`, `BillingPolicy.validate`, `BillingPolicy.activate`, `ConfigurationRepository.savePolicy`, `AuditRepository.append` |
| UC-14 | `AuditBackupController.searchAudit`, `AuditBackupController.openAuditEntry`, `AuditBackupController.getAutomationHealth` | `AuditRepository.search`, `AutomationRunRepository.latestByJob`, `BackupRepository.latestValid` |
| UC-15 | `InvoicingController.previewCorrection`, `InvoicingController.correctInvoice`, `InvoicingController.prepareDraft`, `InvoicingController.issueInvoice` | `Invoice.createCorrection`, `AccountingPeriod.allowsFinancialChange`, `Invoice.linkCorrection`, `Invoice.adjustedTotal`, `Invoice.allocatedAmount`, `Invoice.outstandingBalance`, `Invoice.excessAmount`, `Customer.calculateObligations` |
| UC-16 | `CollectionsController.openIssue`, `CollectionsController.addComment`, `CollectionsController.pauseFollowUp`, `CollectionsController.resolveIssue` | `BillingIssue.open`, `BillingIssue.startProgress`, `IssueRepository.save`, `DomainEventPublisher.publish`, `StaffNotifier.update`, `Comment.create`, `IssueRepository.saveComment`, `BillingIssue.close`, `Invoice.pauseFollowUp`, `Invoice.resumeFollowUp` |
| UC-17 | `ApprovalController.listPending`, `ApprovalController.openRequest`, `ApprovalController.decide` | `ApprovalRepository.findPendingFor`, `BillingPolicy.requiredApproverRole`, `ApprovalRequest.canBeDecidedBy`, `ApprovalRequest.isProposalCurrent`, `ProposalSnapshot.matches`, `ApprovalSubject.currentProposal`, `ApprovalRequest.approve`, `ApprovalRepository.save`, `DomainEventPublisher.publish`, `StaffNotifier.update` |
| UC-18 | `ReportingOperationsController.previewPeriodClose`, `ReportingOperationsController.closePeriod` | `AccountingPeriod.blockingExceptions`, `AccountingPeriod.close`, `AccountingPeriodRepository.save`, `AuditRepository.append`, `AccountingPeriod.allowsFinancialChange` |
| UC-19 | `InvoicingController.previewIssuance`, `InvoicingController.issueInvoice`, `InvoicingController.resumeDocumentStage`, `InvoicingController.sendInvoice` | `Customer.validateForInvoicing`, `Invoice.validateForIssuance`, `Invoice.isCurrentDraft`, `Invoice.isIssued`, `Invoice.requiresApproval`, `Invoice.hasCurrentApproval`, `AccountingPeriodRepository.findCovering`, `AccountingPeriod.allowsFinancialChange`, `ConfigurationRepository.activeSeries`, `InvoiceSeries.nextNumber`, `Invoice.issue`, `IssuedSnapshot.verifyTotals`, `PdfRenderer.renderInvoice`, `DocumentStorage.store`, `InvoiceDocument.verifies`, `Invoice.attachOriginalDocument`, `InvoiceRepository.save` |
| UC-20 | `InvoicingController.sendInvoice`, `InvoicingController.receiveDeliveryReport` | `ExecutionContext.authorize`, `DocumentStorage.exists`, `Invoice.eligibleRecipients`, `Contact.canReceive`, `ConfigurationRepository.currentTemplate`, `MessageTemplate.render`, `DeliveryAttempt.queue`, `CommunicationService.send`, `DeliveryAttempt.recordDispatch`, `CommunicationService.verifyDeliveryReport`, `InvoiceRepository.findByDeliveryProviderRef`, `Invoice.findDeliveryAttempt`, `DeliveryAttempt.matches`, `DeliveryAttempt.recordObservedResult`, `Invoice.isNotified` |
| UC-21 | `Scheduler.onTick`, `AuditBackupController.createBackup` | `BillingPolicy.dueJobs`, `BackupEngine.createArchive`, `BackupEngine.verifyArchive`, `Backup.recordValidation`, `BackupRepository.save`, `AutomationRun.finish` |
| UC-22 | `AuditBackupController.previewRestore`, `AuditBackupController.confirmRestore`, `Scheduler.resumeInterruptedJobs` | `Backup.isRestorable`, `BackupEngine.restoreArchive`, `RecoveryExecution.recordValidation`, `RecoveryExecution.complete`, `BackupRepository.saveRecovery`, `AutomationRunRepository.findInterrupted`, `AutomationRun.missingItems`, `AutomationItem.needsRetry` |

For external requests, `authorizeExternalRequest` checks the credential and allowed scope, applies the call limit and resolves the authorised customer before creating the execution context. Both the external debt query and cancellation intake use this operation. Staff confirmation checks `CANCEL_SUBSCRIPTIONS` independently.

### 5.2 Corrections and Balances (`FR2.8.2`, `UC-15`)

| Operation | Responsibility |
| --- | --- |
| `Invoice.createCorrection` | Builds a corrective draft linked to the original without changing the original or any payment. |
| `Invoice.linkCorrection` | Runs upon issuance; only issued corrections count toward `Invoice.adjustedTotal`. |
| `Invoice.adjustedTotal` | On an original: its total plus its issued signed-difference corrections. |
| `Invoice.allocatedAmount` | Active `Reconciliation` amounts across the original and its corrections (reversed allocations excluded). |
| `Invoice.outstandingBalance` | `max(adjustedTotal - allocatedAmount, 0)` on an original; a corrective invoice returns `0` so nothing is double-counted. |
| `Invoice.excessAmount` | `max(allocatedAmount - adjustedTotal, 0)` (reported as excess; never creates a payment or refund). |
| `Customer.calculateObligations` | Sums `Invoice.outstandingBalance` per currency across issued invoices without converting currencies. |

Examples using the signed-difference convention (in EUR unless noted):

| Case | Original | Issued correction | Active allocations | Outstanding | Excess |
| --- | --- | --- | --- | --- | --- |
| Reduction, nothing paid | 1000 | -200 | 0 | 800 | 0 |
| Reduction, part paid | 1000 | -200 | 300 | 500 | 0 |
| Reduction after full payment | 1000 | -200 | 1000 | 0 | 200 |
| Same case, 1000 allocation reversed | 1000 | -200 | 0 | 800 | 0 |
| Increase after full payment | 1000 | +150 | 1000 | 150 | 0 |

### 5.3 Coverage of Reviewed Supporting Functions

| Requirement | Priority | Status | Design Representation |
| --- | --- | --- | --- |
| `FR8.3.3` Named views | Must | Covered | `ReportingOperationsController.saveNamedView`, `User.saveView`, `SavedView`, `SearchFilters`. Reopening goes through `ReportingOperationsController.searchWork`. |
| `FR8.3.4` Favourites and recents | Must | Covered | `ReportingOperationsController.setFavourite`, `ReportingOperationsController.listQuickAccess`, `User.setFavourite`, `User.recordOpened`, and the `User --> Customer` associations (`favourites` and `0..10 recent`). |
| `FR7.1.2` Notification preferences | Should | Covered | `ReportingOperationsController.setNotificationPreference`, `User.setNotificationPreference`, `User.channelFor`, `ReportingOperationsController.sendDailyDigests`. |
| `FR7.2` Alert rules | Could | Covered | `AlertRule`, `AlertCondition`, `ReportingOperationsController.saveAlertRule`, `AlertRule.matches`, `AlertRule.matchesCustomer`. Event-driven conditions (`SENDING_FAILED_TIMES`, `OUTSTANDING_BALANCE_ABOVE`): `AlertRuleEvaluator.update` (Observer, V8). Time-based `INVOICE_OVERDUE_DAYS`: `Scheduler.onTick` → `ReportingOperationsController.evaluateAlertRules`. |
| `FR12.1` Comments | Should | Covered | `CollectionsController.addComment`, `Comment.create`, `Comment.isVisibleTo`, `Comment.notifiableMentions`. |
| `FR12.2` Attachments | Could | Covered | `CollectionsController.addAttachment`, `Attachment.checkLimits`, `Attachment.createDownloadLink`, `DownloadLink.isValid`, `CollectionsController.openAttachmentLink`. |

---

## 6. Scope Limits

- Operations cover the main scenarios and the primary branches of the extensions in `UC-01`–`UC-22`; no application code has been implemented or executed yet.
- Roles use `Role` plus explicit `Capability` checks rather than user subclasses because the contracts require per-operation capability checks even for a Super Administrator.
- Database tables, SQL column types, indexes and physical keys belong to the Physical ER Diagram ([er-diagram.pu](../data-design/er-diagram.pu)), not this UML class diagram.
- `#80` removed the `<<entity>>`, `<<port>>`, `<<value>>` and `<<infrastructure>>` stereotypes, labelled every interface `<<interface>>` and every enumeration `<<enumeration>>`. `#96` integrated four GoF patterns (State, Observer, Strategy, Adapter) in view V8; see decisions 15–18 and [design-patterns.md](design-patterns.md).
