# Architecture Pattern and Rationale

TurbineH is a layered client-server web application with a modular server. The [component source](component-diagram.pu) contains four coordinated views. The [allocation table](component-allocation.md) maps logical components to UML classes, operations and ports and is included in the architecture PDF.

## 1. Client, server and external systems

| Location | Responsibility | Boundary |
|---|---|---|
| Client: staff browser | Web UI renders screens and sends actions. It may validate input for convenience. | Consumes **StaffWorkspaceAPI**, provided by the Staff Web Endpoint. It cannot reach the database or business objects. |
| Server: presentation | Staff Web Endpoint handles staff requests. REST API handles scoped external queries and cancellation intake. Integration Endpoint receives payment events and delivery reports. | REST API provides **ExternalBillingAPI**; Integration Endpoint provides **ProviderEventIngress**. Neither grants a staff session. |
| Server: application | Authorise actions, coordinate workflows and transactions, and dispatch scheduled work. | Named service contracts identify who provides and consumes each capability. |
| Server: domain | Models hold business rules and invariants; domain-owned ports define capabilities needed from outside the core. | Domain code does not depend on network protocols, databases or provider implementations. |
| Server: infrastructure | Implements ports for persistence, storage, rendering, backup and external providers. The System Timer notifies Scheduler of a tick. | The database server and simulated external systems are outside the application process. |

HTTPS/JSON can transport requests; it does not name a provided interface. The external application (Brain) requires ExternalBillingAPI, and REST API provides it. External Access validates API credentials, customer scope and call limits on behalf of REST API using `ReportingOperationsController.authorizeExternalRequest`. Staff Authentication remains responsible for staff sessions and recovery. The Integration Endpoint routes provider evidence to the corresponding workflow for adapter verification.

## 2. Why this structure

| Requirement | Design decision and reason |
|---|---|
| BR-01, FR15 | Brain integrates via a scoped API contract. TurbineH can continue operating independently. |
| BR-04, NFR-04 | Authorisation stays on the server. External cancellation intake is separate from confirmation by an authorised Administrator. |
| BR-06, FR2.4, FR2.6 | Issuance assigns a number and preserves the issued data and PDF. Delivery is separate, so a failed send can be retried with the original document. |
| NFR-05 | Audit Monitoring reads evidence; Backup Management validates copies and coordinates restoration. Reading the audit panel does not trigger a recovery. |
| NFR-06 | The application owns transaction boundaries and duplicate checks. Scheduled and manual execution reuse the same operations. A partial failure resumes at the incomplete stage. |
| NFR-07 | External behaviour sits behind explicit ports. Replacing a simulator changes the adapter rather than the domain or the staff interface. |

### Alternatives considered

| Pattern | Assessment for TurbineH |
|---|---|
| Layered modular server | Keeps transaction, authorisation and audit boundaries straightforward for a small internal billing system. |
| Microservices | Independent scaling is unnecessary at the expected workload. Distributed data and failures would complicate billing and recovery. |
| Event-driven architecture | Useful for provider events and background work. Interactive, transactional workflows fit synchronous application operations with scheduled jobs. |
| Pipe-and-filter | Fits batch transformations. Staff actions need interactive previews, approval gates and transactional decisions. |
| Client-server without layers | Gives a useful runtime boundary. The server still needs separate entry, application, domain and infrastructure responsibilities. |

## 3. Scheduler and collaboration

The infrastructure System Timer requires **JobTrigger**, provided by the application Scheduler. Scheduler uses configured occurrences and calls the responsible workflow with a system execution context. For monthly issuance, `InvoicingController.generateMonthlyInvoices` creates and persists the `AutomationRun`. The Scheduler coordinates retries through application operations.

| Automatic work | Module | Contract or requirement |
|---|---|---|
| Monthly generation and missed runs | Invoice Issuance | UC-06, FR2.1, FR14.3 |
| Due reminders | Reminder Processing | UC-08, FR3.2, FR3.3 |
| Payment queries | Payment Reconciliation | UC-07, FR3, FR3.1 |
| Backup creation | Backup Management | UC-21, FR9 |
| Annual review tasks | Annual Rate Review | UC-04, FR5 |
| Financial summaries | Financial Reporting | UC-12, FR8.8 |
| Daily digests and time-based overdue alerts (`INVOICE_OVERDUE_DAYS`) | Daily Workspace | UC-09, FR7.1.2 and FR7.2 (time-based alert rule via `evaluateAlertRules`; event-driven rules `SENDING_FAILED_TIMES` and `OUTSTANDING_BALANCE_ABOVE` are evaluated synchronously by V8 `AlertRuleEvaluator` via `DomainEventPublisher` in Workflow Services) |

Restoration requires explicit Super Administrator confirmation. A timer tick never confirms it.

- Subscription Lifecycle requires DebtSnapshotService to display obligations before cancellation. It stops future recurrence while existing debt remains in collection.
- Invoice Issuance checks FinancialApprovalService when required, then invokes InvoiceDeliveryService for initial sending once the numbered invoice and original document are available.
- Scheduler calls the modules that own each job and reuses their application rules.
- Billing Support changes invoice follow-up state, which Reminder Processing reads when evaluating reminders. Period Closing and Invoice Issuance share the accounting-period contract. Audit Monitoring reads the run history through `AutomationRunRepository`.

## 4. Modules, classes and ports

The old combined components are divided by change responsibility. For example, a reporting format change should not require modifying the period-closing policy, and a backup runs without opening the audit interface. Existing controller class names and operation signatures remain stable for the sequences. A controller can be a façade for multiple logical modules within the same process; the component diagram identifies separately provided responsibilities, not deployments or new class names.

A dashed arrow to a named interface identifies a consumer, and a solid line identifies its provider. The integration and persistence views connect each port to its module consumers and adapter providers. The allocation table groups the same dependencies by module and lists the operations behind the logical service contracts. PaymentGateway queries and verifies evidence; it does not charge customers. The channel selects the Email or WhatsApp adapter implementing CommunicationService. The repository view identifies the individual contracts provided by PersistenceAdapter. The domain owns the contracts; adapters implement them.

## 5. Reading the diagrams

1. **Runtime boundaries and ingress** — Staff browser, application server, timer, relational storage and external integrations.
2. **Application collaboration** — Three sheets show billing and staff workflows, operational workflows, and Scheduler destinations.
3. **Integration ports** — Application consumers, adapter providers and external contracts.
4. **Repository ports** — Customer, billing and operational repositories, shown over two sheets. The physical ER diagram defines keys, cardinalities and constraints.

Use the [component PDF](../../architectural-view/component-diagram.pdf) and sequence diagrams to trace a call from its entry point to its destination.

## 6. Architectural constraints

- Browser actions go through the Staff Web Endpoint. External clients use their scoped API credentials. Payment and delivery reports enter through the Integration Endpoint.
- Presentation calls application contracts. Application operations enforce authority, orchestrate transactions and use the domain model and its ports. Infrastructure implements those ports and handles technology-specific access.
- Scheduler executes through the same application contracts used to enforce job rules. Adapters or database scripts never authorise staff operations.
- Issued fiscal data and their original PDFs are immutable. Changes create linked corrective documents. Audit entries are append-only and delivery retries reuse the issued number and original PDF.
- TurbineH operates independently of Brain and simulated providers. Provider or delivery failure is recorded and retried at the failed stage.
