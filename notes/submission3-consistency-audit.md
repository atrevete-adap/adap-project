# Submission 3 Cross-Artifact Consistency Audit & Checklist

- **GitHub Issue:** `#84` — Review: manual cross-diagram consistency audit (ERD, Class, Component, Sequence)
- **Baseline Commit:** `6af97d1` (`main`, post PRs `#104`–`#107`)
- **Audit Date:** `2026-12-12`
- **Audit Mode:** Read-only verification (**zero repository files modified**; awaiting team scope sign-off)
- **Scope:**
  - Domain Model (`doc/src/structure-diagrams/domain-model.pu`)
  - Class Diagram, View Map, Traceability & V8 Design Patterns (`doc/src/structure-diagrams/class-diagram.pu`, `class-diagram-view-map.pu`, `class-diagram-traceability.md`, `design-patterns.md`)
  - Physical ER Diagram & Exports (`doc/src/data-design/er-diagram.pu`, `doc/data-design/er-diagram.pdf`, `doc/src/img/er-diagram.png`)
  - Architectural & Component View (`doc/src/architectural-view/architecture.md`, `component-diagram.pu`, `component-allocation.md`)
  - Behavioral Diagrams & Use Cases (`doc/src/behavioral-diagrams/sequence-*.pu`, `use-case-diagram.pu`, `doc/src/behavioral-diagrams/use-cases/UC-01..22.md`, `doc/src/requirements/requirements.md`)
  - UI Design, Navigation, Wireframes, User Manual & Repo Index (`doc/src/ui-design/ui-design.md`, `navigation-model.pu`, `wireframes/*.html`, `doc/src/user-manual/user-manual.md`, `README.md`)
  - Automated Validators & Export/Render Scripts (`scripts/*.py`, `scripts/*.cjs`)

---

## 1. Executive Summary & Team Sign-Off

### 1.1 Summary of Findings

The Submission 3 artifacts on `main` (`6af97d1`) are structurally solid: all four automated validators pass with `0` errors (`scripts/check-design-consistency.py` run natively on Python `3.14.0`; `scripts/validate-class-diagram.cjs`, `scripts/validate-use-cases.cjs`, and `scripts/validate-ui-traceability.cjs` verified line-by-line and via faithful Python ports). Every core structural count—174 class-diagram types, 73 associations, 97/97 controller operations, 215 sequence messages with 0 unbalanced activation bars, 22 use cases, 19 UI screens + 41 sub-views + 24 capabilities, and 561 Markdown links/anchors—is verified consistent.

Manual line-by-line cross-artifact inspection identified **23 deduplicated actionable findings** across four workstreams (plus **1 explicit team scope decision** on optional physical ER tables) that existing validators missed, mostly caused by post-PR `#106` (V8 Design Patterns) propagation gaps, stale ER exports, FR sub-number drift in UI docs, and validator blind spots. Three pre-Sprint-3 Submission 1 PDFs are explicitly deferred to Issue `#87`.

| Workstream | Actionable Items | Team Decisions | Key Highlights |
| --- | :---: | :---: | --- |
| **3.1 Physical ER & Data/Class Parity** | 9 surgical fixes | 1 (6 optional ER tables) | Stale `er-diagram.pdf/.png` (missing `disputed`), missing `notifications.channel`, `audit_entries` Crow's Foot `\|\|` -> `\|o`, multiplicity & nullability alignments |
| **3.2 Architecture, Components & Sequences** | 9 fixes | — | V8 Observer/Adaptees omitted from `doc/src/architectural-view/`, `AlertRuleEvaluator -> InvoiceRepository`, `AccessController -> CommunicationService`, `saveCancellation`, 4 sequence signature/guard fixes |
| **3.3 UI Design, Navigation, Requirements & README** | 5 fixes | — | Swapped FR sub-numbers, `SH-4` CTA (`Stay signed in` vs `Extend session`), missing `UI-01 -> UI-05.a` in `Nav-1b`, stale `README.md` & `ui-design.md` §8.2 |
| **3.4 Validator & Script Hardening (`#84` bullet 3)** | 2 validator suites + supporting scripts | — | Replace no-op ER check in `check-design-consistency.py`, add sequence activation/stereotype/V8 checks, enforce `#80` stereotypes & V8 invariants in `validate-class-diagram.cjs`, add `er-diagram.pdf` to `export-design-pdfs.py` |
| **4.1 Deferred to Issue `#87`** | 3 S1 PDFs | — | `requirements.pdf`, `use-case-diagram.pdf`, `use-case-specification.pdf` |

### 1.2 Team Sign-Off Table (Issue `#84` "Done When" — Minimum 2 Reviewers)

| Role | Reviewer | Scope Verified | Date | Status |
| --- | --- | --- | --- | --- |
| **Audit Lead / Scrum Master** | Héctor | Consolidated cross-artifact audit & fix PR | `2026-12-12` | Pending team review |
| **2nd Reviewer (Required)** | _TBD_ | Cross-artifact fixes, re-exported PDFs/PNGs & hardened validators | _TBD_ | Pending |
| **3rd Reviewer (Optional)** | _TBD_ | ER table scope decision & UI/Manual alignment | _TBD_ | Pending |

---

## 2. Verified Consistent Checklist

All items below were verified clean on `main` (`6af97d1`):

### Domain Model & Class Diagram (`V1`–`V8`)
- [x] **Domain Model <-> Class Diagram parity:** All **15/15** domain concepts, attributes, and **21** associations from `domain-model.pu` are represented in `class-diagram.pu` (`Invoice–Payment` refined cleanly via `Reconciliation`; yellow `#FFF3C9` highlights all 15 concepts + `Reconciliation`).
- [x] **Class Diagram type counts & view partitioning:** **174** declared types exact match across `class-diagram.pu` and `class-diagram-traceability.md:28,42` (`103` concrete classes, `2` abstract classes, `26` `<<interface>>`, `43` `<<enumeration>>`) partitioned across 8 modular views `V1`–`V8` (`21 + 15 + 21 + 24 + 20 + 13 + 36 + 24 = 174`) plus Overview (`9` total views).
- [x] **Type & view hygiene:** **0** ghost classes across `V1`–`V8`; **0** empty class boxes (including anchor views using `hide <Anchor> methods`); **0** undeclared attribute, parameter, or return types; **43/43** enumerations referenced.
- [x] **Course UML stereotype compliance (`#80`):** Strictly `9 <<control>>` (8 controllers + `Scheduler`), `26 <<interface>>`, `43 <<enumeration>>`, and **0** forbidden legacy stereotypes (`<<entity>>`, `<<port>>`, `<<value>>`, `<<infrastructure>>`).
- [x] **Relationship counts:** Exact match with `class-diagram-traceability.md` and `class-diagram-view-map.pu` — **73** associations (`59 -->`, `8 *-->` compositions, `2 o-->` aggregations, `4 --` bidirectional `B1`–`B4` each with `note on link`), **70** `..>` dependencies (`45` V6->V7, `9` V6->V6, `5` V6->V8, `11` domain/V8), **37** `..|>` realisations, **7** `--|>` generalisations, and **1** association class (`CustomerContact`).
- [x] **Traceability & Design Decisions:** All **18** Design Decisions (`#1`–`#18`) and all **341** cited `Class.operation` references across `UC-01..UC-22` (§5.1) and §5.3 resolve to declared classes and operations (`0` broken references).

### V8 Design Patterns Internal Parity
- [x] **All 24 V8 types** match `design-patterns.md` 100% and are properly kept non-persisted (omitted from `er-diagram.pu`):
  - **P1 State:** `Invoice` (`- state`, `~ changeState`, `+ submitForApproval`, `+ markSent`), `InvoiceState` + `IssuedInvoiceState` + `OpenInvoiceState` + 8 concrete states covering all 8 `InvoiceStatus` literals (lifecycle-only per Decision 14).
  - **P2 Observer:** `DomainEventPublisher`, `DomainEventListener`, `StaffNotifier`, `AlertRuleEvaluator`, `DomainEvent`, all **12** `NotificationEvent` literals (including PR `#106` `PAYMENT_NEEDS_REVIEW`), `Notification.create(recipient, eventType, priority, channel)`, `UserRepository.findAdministrators()`, and the 5 publishing controllers.
  - **P3 Strategy:** `Subscription.activeException(period)`, `CommercialException.pricingStrategy(currency)`, `PricingStrategy` + 4 concrete strategies (`StandardPricing`, `TimeLimitedDiscountPricing`, `FreePeriodPricing`, `ExtraServicePricing`), `Money.multiply(factor)`.
  - **P4 Adapter:** Targets (`PaymentGateway`, `CommunicationService`), Adapters (`PaymentProviderAdapter`, `EmailAdapter`, `WhatsAppAdapter`), and Adaptees (`PaymentProviderApi`, `SmtpClient`, `WhatsAppCloudApi`).

### Physical ER Diagram Constraints (`er-diagram.pu`)
- [x] **Schema & enum width integrity:** **49** tables and **77** relationships audited; **40/43** enums map to `41` `VARCHAR[20..40]` columns with **0** width overflows (`PAYMENT_NEEDS_REVIEW` = 20 chars <= `VARCHAR[40]`; `InvoiceStatus` 8 literals; `DeliveryStatus` 5 literals including `RETRIED`; `WorkItemKind` rightly non-persisted).
- [x] **Business & DB constraints verified:** `UNIQUE(series_id, invoice_number)` + partial unique for non-drafts, corrective self-FK non-unique + no-chain checks, recurring idempotency partial unique, `invoice_documents.invoice_id [UNIQUE]`, `payments.provider_transaction_id [UNIQUE]` + `payment_events` PK dedup, `reconciliations` non-unique for reversal history + `CHECK(allocated_amount > 0)`, `customers` logical deletion & non-unique `tax_id`, `AnnotationTarget` XOR on `comments` & `attachments`, `ApprovalSubject` XOR on `approval_requests`, `cancellations` partial unique, `delivery_attempts.idempotency_key [UNIQUE]`, and `reminders.occurrence_key [UNIQUE]`.

### Architecture, Components & Sequence Diagrams
- [x] **Controller operations parity:** All **97/97** public operations across the 8 controllers + `Scheduler` (`AccessController`: 9, `ApprovalController`: 5, `AuditBackupController`: 6, `CollectionsController`: 13, `ConfigurationController`: 6, `CustomerSubscriptionController`: 16, `InvoicingController`: 16, `ReportingOperationsController`: 24, `Scheduler`: 2) match `component-allocation.md:32-53` **100%** (0 missing, 0 extra).
- [x] **V1–V7 port & adapter parity:** All **21** ports/repositories (7 service ports + 14 repositories), **9** adapters, **20** application contracts, and **20** module-to-port mappings align across `class-diagram.pu` (V6/V7), `component-diagram.pu` (Views 2a–4b), and `component-allocation.md` (subject to the V8 Observer and `CommunicationService` gaps in §3.2).
- [x] **Scheduler job invocations:** All **8** `Scheduler` job invocations in View 2c (`component-diagram.pu:264-270`) match `class-diagram.pu:1939-1943`, `component-allocation.md`, and `architecture.md:42-50`.
- [x] **Sequence activation balance & stereotypes:** All **4** sequence diagrams (**215** numbered messages: `88 + 38 + 40 + 49`) verified branch-by-branch with **0** unbalanced `activate`/`deactivate` across `alt`/`else`/`opt`/`loop`/`group` blocks and **0** unclosed lifelines at EOF; all lifeline types/stereotypes (`<<boundary>>`, `<<control>>`, `<<interface>>`), enum literals, and cross-step notes (`Step [06]` at `sequence-monthly-generation.pu:170` -> L71 `findForSubscriptionPeriod`) match `class-diagram.pu`.

### Use Cases, UI Design, Navigation & User Manual
- [x] **Use case parity:** **22/22** use cases match 100% across `use-case-diagram.pu` (Overview vs Views 1–4) and `UC-01.md..UC-22.md` titles & supporting actors (`80` parent FRs, `97` child FRs, `177` total FRs).
- [x] **UI inventory & navigation parity:** **19/19** top-level screens (`UI-00..UI-18`), **41/41** sub-views (`UI-nn.x`), **2/2** mobile views (`UI-01-M`, `UI-13-M`), and **5/5** shell elements (`SH-1..SH-5`) match 1:1 between `ui-design.md` §2 and `navigation-model.pu` (6 views, 102 state declarations, 261 transitions).
- [x] **Wireframes, manual & PR `#107` alignment:** **25/25** HTML wireframes match `doc/src/img/ui-*.png`; **22/22** authenticated desktop wireframes carry matching `Help · Manual §UI-xx` headers; **15/15** frozen §8.2 button labels match verbatim in `user-manual.md` and `wireframes/*.html`; `user-manual.md` aligns cleanly with the 6-view nav model across `403`, `Periods`, `Templates`, `UI-05.c`, `OPEN`/`REOPENED`, `UI-10`, `UI-13`, `UI-16 -> UI-17 -> UI-18`, and `UI-18.b`.
- [x] **Capabilities & enums in UI docs:** **24/24** `Capability` literals exact in `ui-design.md` & `navigation-model.pu`, **18/18** backticked capabilities exact in `user-manual.md`, all **20** cited enum names and `Enum=LITERAL` guards exact, and `UI-11` discrepancy wording matches Decision 14.

### Links, PDFs & Scripts
- [x] **Markdown link integrity:** **561/561** relative Markdown links, images, and heading anchors across all **39** `.md` files resolve cleanly (**0** broken links, **0** broken anchors, including `pattern-*.svg` and `component-diagram.pdf`).
- [x] **Deliverable PDFs & figures:** **15/15** PDFs exist, non-empty, valid `%PDF-`, and listed in `README.md`; all **8** Submission 3 rebuilt PDFs (`architecture.pdf`, `component-diagram.pdf`, `sequence-diagrams.pdf`, `class-diagram.pdf`, `class-diagram-traceability.pdf`, `design-patterns.pdf`, `ui-design.pdf`, `user-manual.pdf`), unchanged `domain-model.pdf`/`scrum-report.pdf`/`scrum-report-delivery-2.pdf`, and all **6** `ui-nav*.png` figures are fresh against their source commits.
- [x] **Reorganized paths & validator runs:** **8/8** scripts in `scripts/` use reorganized `#78` (`doc/src/` and `doc/`) paths and all **4** validators pass (`0` errors) on `6af97d1`.

---

## 3. Actionable Findings to Resolve Before Closing `#84`

### 3.1 Physical ER Diagram & Data/Class Parity

#### A. High-Impact Surgical Fixes (Recommended Mandatory for `#84`)

1. **[High] Stale exported ER deliverables (`doc/data-design/er-diagram.pdf`, `doc/src/img/er-diagram.png`)**
   - **Location:** `doc/src/data-design/er-diagram.pu:290` vs `doc/data-design/er-diagram.pdf` (`b7a61c5`), `doc/src/img/er-diagram.png` (`107a927`)
   - **Conflict:** Commit `2bcf9df` added `*disputed : BOOLEAN` to `invoices` after `er-diagram.pdf` and `er-diagram.png` were exported. PDF stream inspection confirms `disputed` is absent from the exported PDF.
   - **Proposed fix:** Re-export `er-diagram.pu` -> `doc/data-design/er-diagram.pdf` and `doc/src/img/er-diagram.png` after completing the ER edits below, and wire `er-diagram.pdf` into `scripts/export-design-pdfs.py`.

2. **[High] Missing `notifications.channel` column + contradictory claim in `design-patterns.md` (PR `#106` regression)**
   - **Location:** `doc/src/structure-diagrams/class-diagram.pu:788,792`, `doc/src/structure-diagrams/design-patterns.md:162-163,287-288` vs `doc/src/data-design/er-diagram.pu:528-537`
   - **Conflict:** PR `#106` added persisted `- channel: StaffNotificationChannel` on `Notification` (`work.saveNotification(...)`), yet `notifications` in `er-diagram.pu` has no `channel` column (`StaffNotificationChannel` is unmapped in ER), and `design-patterns.md:288` states `Physical ER diagram: unchanged`, contradicting line `287` directly above it.
   - **Proposed fix:** Add `*channel : VARCHAR[20]` (`IN_APP`, `EMAIL`, `DAILY_DIGEST`) to `notifications` in `er-diagram.pu`, and update `design-patterns.md:288` to note `notifications.channel` was added while V8 pattern classes remain outside the ER.

3. **[High] Crow's Foot cardinality bug on `audit_entries` (`||` vs `|o`)**
   - **Location:** `doc/src/data-design/er-diagram.pu:632-633,705-706` vs `doc/src/structure-diagrams/class-diagram.pu:1836-1837`
   - **Conflict:** `users ||..o{ audit_entries` and `api_clients ||..o{ audit_entries` draw mandatory `||` (`1`), contradicting nullable FKs `user_id` & `api_client_id` and `0..1 actor` / `0..1 apiClient` (system scheduler runs leave both `NULL`).
   - **Proposed fix:** Change `er-diagram.pu:705-706` from `||..o{` to `|o..o{`, and add an append-only (FR9.1.1 / NFR-05) + mutual-exclusion note on `audit_entries`.

4. **[High] `AnnualReview -> RateTier` multiplicity mismatch (`1` vs `0..1`)**
   - **Location:** `doc/src/structure-diagrams/domain-model.pu:122`, `class-diagram.pu:208-214,292,1738` vs `doc/src/data-design/er-diagram.pu:182,194-198,719`
   - **Conflict:** `domain-model.pu:122` and `class-diagram.pu:1738` require `"1 proposedTier"`, contradicting `ReviewStatus.PENDING_DATA` (optional revenue/newPrice) and `er-diagram.pu` (`proposed_rate_tier_id` nullable, `|o..o{`, FR5.3 note from `#79`).
   - **Proposed fix:** Change `class-diagram.pu:1738` to `"0..1 proposedTier"` and `domain-model.pu:122` to `"0..1"` (keeps `validate-class-diagram.cjs` domain-model parity intact; re-export `domain-model.pdf` if updated).

5. **[High] `Subscription <-> Cancellation` multiplicity mismatch (`0..1` vs `0..*`)**
   - **Location:** `doc/src/structure-diagrams/domain-model.pu:124`, `class-diagram.pu:228-230,307,1739` vs `doc/src/data-design/er-diagram.pu:200-221,721`
   - **Conflict:** `domain-model.pu:124` and `class-diagram.pu:1739` cap `Cancellation` at `0..1`, contradicting `CancellationStatus.REJECTED` / `reject()` and `er-diagram.pu` (`subscriptions ||..o{ cancellations`, `PARTIAL UNIQUE(subscription_id) WHERE status IN ('PENDING','CONFIRMED')` so rejected history does not block future requests).
   - **Proposed fix:** Change `class-diagram.pu:1739` to `Cancellation "0..*" --> "1 subscription" Subscription` (with note `{at most one PENDING or CONFIRMED per subscription}`) and align `domain-model.pu:124` to `"0..*"` (or document conceptual-vs-historical refinement in `class-diagram-traceability.md` & validator).

6. **[Medium] `DeliveryAttempt -> MessageTemplate` nullability (`0..1` vs `1`) & `templateVersion` mismatch**
   - **Location:** `doc/src/structure-diagrams/class-diagram.pu:506,510,1771` vs `doc/src/data-design/er-diagram.pu:352-361,380,746`
   - **Conflict:** `class-diagram.pu:1771` declares `"0..1 template"` and `:506` declares `- templateVersion: Integer` (FR13.1.4), while `:510` `queue(..., template: MessageTemplate)` requires a non-optional template. `er-diagram.pu:380,746` enforces `*template_id : INT [FK]` (`NOT NULL`, `||..o{`), has no `template_version` column, and `message_templates` lacks `UNIQUE(template_type, language, version)`.
   - **Proposed fix:** Change `class-diagram.pu:1771` to `"1 template"`, and either add `*template_version : INT` to `delivery_attempts` or add `UNIQUE(template_type, language, version)` + immutability note on `message_templates`.

7. **[Medium] `ReportOutput.retainedUntil` nullability mismatch**
   - **Location:** `doc/src/structure-diagrams/class-diagram.pu:1015` vs `doc/src/data-design/er-diagram.pu:652`
   - **Conflict:** `class-diagram.pu:1015` declares mandatory `- retainedUntil: Date`, whereas `er-diagram.pu:652` defines nullable `retained_until : DATE` (missing `*`).
   - **Proposed fix:** Align both — either `- retainedUntil: Date [0..1]` in `class-diagram.pu:1015` (if `NULL` while `PROCESSING`/`FAILED`) or `*retained_until : DATE` in `er-diagram.pu:652`.

8. **[Medium] `AccountingPeriod` closing metadata (`closedAt` / `closedBy`) present in ER but absent from Class Diagram**
   - **Location:** `doc/src/data-design/er-diagram.pu:261,267,787` vs `doc/src/structure-diagrams/class-diagram.pu:422-432`
   - **Conflict:** `er-diagram.pu` stores `closed_by_user_id : INT [FK]`, `closed_at : TIMESTAMP`, and `users |o..o{ accounting_periods : "closes"`, while `AccountingPeriod` in `class-diagram.pu` lacks `closedAt`, `closedBy -> User`, and actor/timestamp params on `close(reason: String)`.
   - **Proposed fix:** Add `- closedAt: DateTime [0..1]`, `AccountingPeriod "0..*" --> "0..1 closedBy" User`, and update `close(...)` in `class-diagram.pu` (preferred for FR13.2/UC-18), OR remove those columns/edge from `er-diagram.pu` if closing metadata lives strictly in `audit_entries`.

9. **[Low-Medium] `reconciliations` combines 2 user FKs onto a single Crow's Foot edge**
   - **Location:** `doc/src/data-design/er-diagram.pu:429-444,736-739`
   - **Conflict:** `reconciliations` declares 4 `[FK]` columns (`invoice_id`, `payment_id`, `allocated_by_user_id`, `reversed_by_user_id`) but only 3 incoming lines because `:739` merges `allocates / reverses` (hiding optionality of `reversed_by_user_id` and breaking 1:1 FK-to-edge validation; compare `delegations:698-699` and `approval_requests:766-768`).
   - **Proposed fix:** Split `:739` into two explicit `users` links (`users ||..o{ reconciliations : "allocates"` and `users |o..o{ reconciliations : "reverses"`).

#### B. Team Scope Decision — Optional Physical ER Tables

The Class Diagram models several persisted entities/collections backing Must/Should FRs that currently have no table in `er-diagram.pu`. **Team decision needed before editing:**
- **Option 1 (Full Parity):** Add all tables below (or at minimum `issued_snapshots` + `notification_preferences`) to `er-diagram.pu`.
- **Option 2 (Fiscal Core + Scope Note):** Add `issued_snapshots` (strongly recommended for BR-06/FR2.6) and document workspace/policy exclusions explicitly in `er-diagram.pu` / `class-diagram-traceability.md`.
- **Option 3 (Surgical Only):** Limit `#84` to Section 3.1-A fixes and document all omitted tables as out-of-scope physical simplifications.

| Candidate ER Table | Source in `class-diagram.pu` | Requirement | Recommendation / Notes |
| --- | --- | --- | --- |
| **`issued_snapshots`** | `Invoice "1" *--> "0..1 issuedSnapshot" IssuedSnapshot` (`:403-413,1754`) | **BR-06 / FR2.6 / UC-19 (Must)** | **Strongly recommended:** 8 `{readOnly}` fiscal fields frozen at issuance (analogous `ProposalSnapshot` *is* persisted at `approval_requests.proposal_snapshot:565`). Schema: `*snapshot_id [PK]`, `*invoice_id [FK, UNIQUE]`, `*issuer_tax_data`, `*customer_tax_data`, `*line_data`, `*taxable_base`, `*tax_amount`, `*total`, `*currency`, `*issued_at`, `corrected_invoice_number` (`invoices \|\|--o\| issued_snapshots`). |
| **`saved_views`** | `User.savedViews: List<SavedView>` (`:707,807-811`) | **FR8.3.3 (Must)** | Persists user-defined workspace filters. |
| **`user_favourite_customers`** & **`user_recent_customers`** | `User --> 0..* favourites` & `0..10 recent` `Customer` (`:1809-1810`) | **FR8.3.4 (Must)** | Persists pinned/recent customers per staff user. |
| **`notification_preferences`** | `User.notificationPreferences: List<NotificationPreference>` (`:708,813-816`) | **FR7.1.2 (Should)** / V8 `StaffNotifier` | Queried at runtime by V8 `StaffNotifier` via `User.channelFor`. |
| **`policy_holidays`** | `BillingPolicy.holidays: Set<Date>` (`:960`) | **FR3.2.5 / FR13 (Must) / NFR-07** | Parallel to `attachment_formats` (`er-diagram.pu:602-605`). |
| **`user_capabilities`** _(or ER note)_ | `User.capabilities: Set<Capability>` (`:701`) | **FR6.2.3** | Add join table if per-user grants are persisted, OR add an ER note stating capabilities are derived from `users.role`. |

---

### 3.2 Architecture, Components, Class Dependencies & Sequence Diagrams

1. **[High] V8 Design Pattern classes & dependencies omitted from Architectural View (PR `#106` gap)**
   - **Location:** `doc/src/architectural-view/component-allocation.md:1-69`, `component-diagram.pu` (all 7 views, esp. `:504`), `architecture.md:1-80` (esp. `:50`) vs `doc/src/structure-diagrams/design-patterns.md:181,290` & `class-diagram.pu:1867-1869,1902-1906`
   - **Conflict:**
     - `component-allocation.md`, `component-diagram.pu`, and `architecture.md` mention **0 of 24** V8 classes (`DomainEventPublisher`, `StaffNotifier`, `AlertRuleEvaluator`, `InvoiceState`/`PricingStrategy` hierarchies, and adaptees `PaymentProviderApi`, `SmtpClient`, `WhatsAppCloudApi`), even though `design-patterns.md:290` places the Observer classes in `Workflow Services`.
     - Stale port remnant: `component-allocation.md:17` (`Payment Reconciliation`) and `component-diagram.pu:504` (`Reconcile ..> WorkRepository`) still show a direct `WorkRepository` dependency even though PR `#106` routed reconciliation notifications through `DomainEventPublisher -> StaffNotifier` and removed `WorkRepository` from `sequence-reconcile-payment.pu`.
     - Stale FR7.2 scheduling statement: `architecture.md:50` still assigns all configured alert rules to `Scheduler -> Daily Workspace` (`evaluateAlertRules`), contradicting `design-patterns.md:181` & `class-diagram-traceability.md:119,185` where `SENDING_FAILED_TIMES` and `OUTSTANDING_BALANCE_ABOVE` are event-driven via `AlertRuleEvaluator` and only `INVOICE_OVERDUE_DAYS` stays on the daily job.
   - **Proposed fix:** Add an Event Notification / Domain Events module row or note in `component-allocation.md` and View 4b of `component-diagram.pu` mapping `DomainEventPublisher`, `StaffNotifier` (`WorkRepository`, `UserRepository`), and `AlertRuleEvaluator` (`WorkRepository`, `InvoiceRepository`); map V8 adaptees (`PaymentProviderApi`, `SmtpClient`, `WhatsAppCloudApi`) to `PaymentEvidenceAPI`/`EmailDispatchAPI`/`WhatsAppDispatchAPI` in `component-allocation.md:64-66`; drop stale `WorkRepository` from `Payment Reconciliation` (unless needed for tasks); update `architecture.md:50` to distinguish time-based (`INVOICE_OVERDUE_DAYS`) vs event-driven alert rules.

2. **[High] `AlertRuleEvaluator` missing `InvoiceRepository` dependency**
   - **Location:** `doc/src/structure-diagrams/class-diagram.pu:1668-1675,1869-1871`, `class-diagram-view-map.pu:73`, `class-diagram-traceability.md:50,65,77` vs `design-patterns.md:181`
   - **Conflict:** `design-patterns.md:181` states `AlertRuleEvaluator` evaluates `OUTSTANDING_BALANCE_ABOVE` via `AlertRule.matchesCustomer(customer, debt, now)`. Under Rule R1 (`class-diagram-traceability.md:77`), computing `DebtSnapshot` via `Customer.calculateObligations(invoices, now)` requires `InvoiceRepository.findOutstanding(customer)`, and `DomainEvent` carries no `DebtSnapshot`. Yet `AlertRuleEvaluator` has no dependency on `InvoiceRepository` (and `InvoiceRepository` is not tagged `$patterns`).
   - **Proposed fix:** Tag `InvoiceRepository` with `$patterns`, add `AlertRuleEvaluator ..> InvoiceRepository : findOutstanding`, and add `InvoiceRepository` to `class-diagram-view-map.pu:73` and `class-diagram-traceability.md:50,65`.

3. **[High] `CommunicationService` missing on `AccessController` (`Authentication` / `Staff Administration`) and `Daily Workspace`**
   - **Location:** `doc/src/behavioral-diagrams/use-case-diagram.pu:92-93,167-168`, `UC-01.md:7,41`, `UC-03.md:8,38` vs `class-diagram.pu:1946-1948`, `component-diagram.pu:321-335`, `component-allocation.md:9-10,20`, `design-patterns.md:249`
   - **Conflict:** Password recovery (`AccessController.requestPasswordRecovery`) and account activation (`AccessController.createUser`) explicitly require `CommunicationService`, yet `AccessController`, `Authentication`/`Staff Administration`, and `design-patterns.md:249` omit it. Likewise `Daily Workspace` (`component-allocation.md:20`, View 3) owns `sendDailyDigests` without listing `CommunicationService`.
   - **Proposed fix:** Add `AccessController ..> CommunicationService` in `class-diagram.pu` (updating V6->V7 dependency count `45` -> `46` in `class-diagram-view-map.pu:53` & `class-diagram-traceability.md:64`), add `Auth`/`StaffAdmin`/`Workspace ..> CommunicationService` in `component-diagram.pu` View 3 & `component-allocation.md:9-10,20`, and add `AccessController` to `design-patterns.md:249`.

4. **[High] `Cancellation` never persisted by `SubscriptionRepository`**
   - **Location:** `doc/src/structure-diagrams/class-diagram.pu:1374-1378,1739` vs `doc/src/behavioral-diagrams/sequence-cancellation.pu:112,122,190`
   - **Conflict:** `Cancellation --> Subscription` is unidirectional (`Subscription` holds no reference to `Cancellation`), and `SubscriptionRepository` only exposes `save(subscription: Subscription)`. `sequence-cancellation.pu:122,190` call `SubRepo.save(subscription)` (at L122 `subscription` was not even modified) without ever saving `cancellation`.
   - **Proposed fix:** Add `saveCancellation(cancellation: Cancellation): Cancellation` to `SubscriptionRepository` (or clarify persistence ownership) and invoke it in `sequence-cancellation.pu:122,190`.

5. **[High] Undeclared `document` variable passed to `attachOriginalDocument`**
   - **Location:** `doc/src/behavioral-diagrams/sequence-monthly-generation.pu:117-124` (compare `sequence-issue-invoice.pu:221-223`)
   - **Conflict:** `Storage.store(content)` returns `documentRef` at L119, then L121 calls `Inv.attachOriginalDocument(document)` without ever creating `InvoiceDocument`.
   - **Proposed fix:** Add `InvoiceDocument` creation (matching `sequence-issue-invoice.pu:221-222`) or an explicit note constructing `document` from `documentRef`.

6. **[High] `AutomationRun.recordItem` argument-count mismatch (3 vs 4 params)**
   - **Location:** `doc/src/behavioral-diagrams/sequence-monthly-generation.pu:136` vs `doc/src/structure-diagrams/class-diagram.pu:986`
   - **Conflict:** L136 calls `recordItem(ref, "delivery", CREATED)` (3 args), while `class-diagram.pu:986` declares `+ recordItem(reference: String, stage: String, outcome: ItemOutcome, reason: String [0..1]): void` (4 params; compare L77, L95 and `sequence-reconcile-payment.pu:109` passing explicit `null`).
   - **Proposed fix:** Change `sequence-monthly-generation.pu:136` to `recordItem(ref, "delivery", CREATED, null)`.

7. **[High] `openWorkItem` parameter type mismatch (`WorkTask` vs `WorkItem`)**
   - **Location:** `doc/src/behavioral-diagrams/sequence-cancellation.pu:126,133` vs `doc/src/structure-diagrams/class-diagram.pu:776,830,1246`
   - **Conflict:** L133 calls `Staff -> RepCtrl : openWorkItem(staffCtx, task)` passing `task` (a `WorkTask` saved at L126), whereas `ReportingOperationsController.openWorkItem(ctx: ExecutionContext, item: WorkItem): WorkItem` expects a `WorkItem` DTO.
   - **Proposed fix:** Rename the parameter at L133 to `workItem` (of kind `ASSIGNED_TASK`) so it does not alias `WorkTask`.

8. **[Medium] Unconditional `Inv.markSent()` without accepted-receipt guard (+ `linkCorrection` param drift)**
   - **Location:** `doc/src/behavioral-diagrams/sequence-issue-invoice.pu:270-274` vs `doc/src/structure-diagrams/design-patterns.md:47,49,96`, `UC-20.md:20`, `class-diagram.pu:357,1590`
   - **Conflict:** `Inv.markSent()` (`ISSUED -> SENT`) executes unconditionally after `Comm.send` / `Att.recordDispatch(receipt)`, whereas `design-patterns.md:47` & `UC-20.md:20` specify failed dispatches must not transition to `SENT`. Additionally, `Invoice.linkCorrection(correction: Invoice)` (`class-diagram.pu:357`) omits `now: DateTime` passed by `design-patterns.md:49,96` and `InvoiceState.correctionIssued(invoice, now)` (`:1590`).
   - **Proposed fix:** Wrap `Inv.markSent()` in an `opt receipt.accepted` guard in `sequence-issue-invoice.pu:270-274`, and add `now: DateTime` to `Invoice.linkCorrection` at `class-diagram.pu:357`.

9. **[Medium] Incomplete V8 anchor documentation**
   - **Location:** `doc/src/structure-diagrams/class-diagram-traceability.md:50`, `doc/src/structure-diagrams/class-diagram.pu:92,460,1401`
   - **Conflict:** Table §2.1 (V8 row) lists V7 port anchors as `PaymentGateway, CommunicationService, WorkRepository`—omitting **`UserRepository`** (`class-diagram.pu:1401`, tagged `$patterns`, cited in prose at `traceability.md:65`) and **`InvoiceStatus`** (`class-diagram.pu:460`, tagged `$patterns`, also omitted from `class-diagram.pu:92` caption).
   - **Proposed fix:** Add `UserRepository`, `InvoiceStatus` (and `InvoiceRepository` once Finding 3.2-2 is applied) to `class-diagram-traceability.md:50`, and tighten `class-diagram.pu:92` caption.

---

### 3.3 UI Design, Navigation, Requirements & README

1. **[High] Swapped / mis-cited FR sub-numbers vs `doc/src/requirements/requirements.md`**
   - **Location & Fixes:**
     - `FR13.1.4` (template version recording) vs `FR13.3` (non-retroactive policy changes): `ui-design.md:507,642`, `navigation-model.pu:540`, `wireframes/ui-16-configuration.html:61` -> change `FR13.1.4` to `FR13.3`; `ui-design.md:508` (`.b` template editor) -> change `FR13.3` to `FR13.1.1`–`FR13.1.3`.
     - `FR14.2.5` (concurrency conflict) vs `FR14.2.3` (30 s autosave): `ui-design.md:247,350`, `wireframes/ui-03-customer-form.html:60` -> change `FR14.2.5` to `FR14.2.3`; `ui-design.md:352` (live line/VAT totals) -> change `FR14.2.3` to `FR2.9`.
     - `FR11.2` (recurring approval exemption) vs `FR11.1.1`/`FR11.1.2` (separation of duties / reassignment): `ui-design.md:451,631,659`, `wireframes/ui-13-m-approval-mobile.html:19` -> change `FR11.2` to `FR11.1.1` (and `FR11.1.2` for reassignment).
     - `FR1.3.2` (customer reactivation) vs `FR1.1.5` (WhatsApp consent & language): `ui-design.md:249,667` -> change `FR1.3.2` to `FR1.1.5` (plus `FR2.7.1` on `:667`).
     - `FR7.2` (alert rules) vs `FR7.1.2` (in-app/email/digest prefs): `navigation-model.pu:229` (`UI-01.a`) -> change `FR7.2` to `FR7.1.2`.
     - Secondary FR shifts in `ui-design.md`: `:248` (`FR1.1.1` -> `FR1, FR1.7`), `:291–294` (`UI-05`: `.a`=`FR1.4`, `.b`=`FR1.4.1`, `.c`=`FR1.4.1`–`FR1.4.3`), `:229` (saved views `FR8.3.4` -> `FR8.3.3`), `:430` (`FR12.1` -> `FR12`).

2. **[High] `SH-4` idle-warning CTA label mismatch (`Stay signed in` vs `Extend session`)**
   - **Location:** `doc/src/ui-design/wireframes/ui-00-sign-in.html:124`, `doc/src/user-manual/user-manual.md:25` vs `doc/src/ui-design/navigation-model.pu:90,225`, `doc/src/ui-design/ui-design.md:584,595,651`
   - **Conflict:** Wireframe and user manual use **`Stay signed in`**, while `navigation-model.pu` and `ui-design.md` use **`Extend session`**.
   - **Proposed fix:** Align `navigation-model.pu:90,225` and `ui-design.md:584,595,651` to `Stay signed in`, and re-render `Nav-0`/`Nav-1a` PNGs and `doc/ui-design/ui-design.pdf`.

3. **[High] `Nav-0` vs `Nav-1b` direct CSV import entry mismatch (`UI-01 -> UI-05.a`)**
   - **Location:** `doc/src/ui-design/navigation-model.pu:103,255,283-322`, `wireframes/ui-01-workspace.html:74`, `ui-design.md:208`, `user-manual.md:71`
   - **Conflict:** `Nav-0`, `Nav-1a`, the workspace wireframe, `ui-design.md`, and `user-manual.md` ("From the directory or workspace, choose **Import CSV**") all support direct `UI-01 -> UI-05`, but `Nav-1b` (`:283-322`) omits `UI_01 --> UI_05_a : Import CSV [IMPORT_CUSTOMERS]` (showing entry only via `UI-02` at `:313`).
   - **Proposed fix:** Add `UI_01 --> UI_05_a : Import CSV [IMPORT_CUSTOMERS]` in `Nav-1b` and re-render `doc/src/img/ui-nav-customers.png` + `doc/ui-design/ui-design.pdf`.

4. **[Medium] Stale `README.md` issue statuses, script summaries & section link**
   - **Location:** `README.md:52,68,85,89,90,116`
   - **Conflict:** `:85` (`#83`) still `Open` (merged in PR `#105`); `:89` (`#96`) still `Open` (merged in PR `#106`); `:90` (`#97`) still says `follow-up in PR #107` (merged); `:52` omits `user-manual.md`; `:68` omits `design-patterns.pdf` / `class-diagram-traceability.pdf` / `er-diagram.pdf`; `:116` still points to `section 9` instead of `Section 4`.
   - **Proposed fix:** Update all 6 lines in `README.md`.

5. **[Low-Medium] Stale `#97` status sentence in `ui-design.md` §8.2**
   - **Location:** `doc/src/ui-design/ui-design.md:730`
   - **Conflict:** Still states `#97` is "ready for final navigation-path alignment against §6 and second-reviewer sign-off" — completed in PR `#107`.
   - **Proposed fix:** Update the §8.2 note to reflect completion in PR `#107`.

---

### 3.4 Validator & Script Hardening (Issue `#84` Bullet 3)

Neither `scripts/check-design-consistency.py` nor `scripts/validate-class-diagram.cjs` was updated after PR `#106` (V8 Design Patterns). Both require targeted hardening so the regressions above cannot recur silently:

#### A. `scripts/check-design-consistency.py`
1. **Replace no-op ER check (`L267-269`):** Parse `entity "..." as alias { ... }` and Crow's Foot edges in `er-diagram.pu`: verify declared endpoints, match `[FK]` column count to incoming edges, check quoted enum literals in ER notes/`CHECK` clauses against `class-diagram.pu`, and verify persisted V1–V5 classes/key columns against an explicit mapping/ignore list for non-persisted V8 & VO types.
2. **Add sequence activation-bar, stereotype, undeclared-alias & optional-arg checks (`L26-27, L60-111`):** Branch-aware `activate`/`deactivate` stack validation; verify participant stereotypes (`<<control>>`/`<<interface>>`/`<<boundary>>`) against `class-diagram.pu`; reject undeclared aliases instead of `continue`; support guarded (`[cond] op(...)`), assignment (`x = op(...)`), `<<create>>`, and nested calls; match enum tokens `>=2` chars against declared parameter enum types; tighten optional `[0..1]` arg checks (`L26-27`).
3. **Validate V8 Design Patterns & `DomainEventPublisher` (`L154-165, L271-281`):** Check `DomainEventPublisher`, cross-controller, and `Scheduler -> Controller` sequence calls; verify V8 Observer/Adapter dependencies against `component-allocation.md`; validate V8 dependency labels against declared ops.
4. **Close component/allocation blind spots (`L116, L152, L168-180, L228-265`):** Add reverse check (`class-diagram.pu` public controller/`Scheduler` ops -> `component-allocation.md` Application contracts); validate `Entry contracts` columns 2 & 3; validate boundary-component edge op labels; add reverse (`class -> component`) cross-controller checks; fix indented/directional `..|>` regex, cross-view alias collision masking, and stale header comment.

#### B. `scripts/validate-class-diagram.cjs`
1. **Enforce `#80` UML stereotype allowlist (`L32-56, L94`):** Parse `<<stereotype>>` in `parseClasses` and enforce `interface => <<interface>>`, `enum => <<enumeration>>`, controllers/`Scheduler` => `<<control>>`, all other classes => none (rejecting legacy `<<entity>>`/`<<port>>`/`<<value>>`/`<<infrastructure>>`).
2. **Fix silent malformed-member & enum-literal bugs (`L41-42, L46, L87`):** Fail immediately if `!parsed` inside a `class`/`interface`; require `0` attrs/ops inside enums and `/^[A-Z][A-Z0-9_]+$/` on every literal; warn/fail on duplicate operation names overwriting `Map`.
3. **Validate V8 generalizations, association classes & reverse arrows (`L125-126, L129, L206-208`):** Validate `--|>` and `(A, B) .. C` endpoints against `classes`; reject unquoted `--`/`-->` and reverse arrows `<|--`, `<|..`, `--*`, `--o`.
4. **Extend layering check to attributes & relationships (`L95-105`):** Inspect `entry.attributes`, `diagramAssociations`, and `..>` dependencies (exempting `SystemTimer ..> Scheduler`).
5. **Harden view, anchor & `hide` validation (`L64-65, L274-291`):** Update stale `modularViews.length >= 5` -> `8`; validate secondary cross-view anchor tags `tags.slice(1)`; validate `hide <X> methods` targets exist, are anchors, and have `attributes.size > 0`; verify `remove`/`restore`/`!if` parity for every header view.
6. **Add V8 Pattern, `ApprovalSubject` & `design-patterns.md` invariants:** Validate `ApprovalSubject` realizations (`Invoice`, `CommercialException`, `AnnualReview`), all 7 service ports, `InvoiceStatus <-> InvoiceState`, `PricingStrategy <-> ExceptionType`, Observer/Adapter links, `design-patterns.md` `Class.op` citations, and `pattern-*.svg` existence.

#### C. Supporting Script Fixes (Low-Effort Wins)
- **`scripts/export-design-pdfs.py`:** Add `er-diagram.pdf` (and optionally `domain-model.pdf`) to the export list (`L244-270`); remove unused `import re` (`L7`) and duplicate `ElementTree` import (`L8, L13`).
- **`scripts/validate-use-cases.cjs`:** Fix `uc.extensions` read before assignment (`L104` vs `L109`); guard `indexOf(heading) === -1` in `section()` (`L21-24`); avoid crashing if `notes/delivery2-use-case-handoff.md` (`L58`) is pruned.
- **`scripts/validate-ui-traceability.cjs`:** Validate `#fragment` heading anchors (`L87`); scan `UC-*.md` dynamically (`L51-52`); optionally add a lightweight check for `user-manual.md`.
- **`scripts/render-navigation-model.cjs` & `scripts/render-wireframes.cjs`:** Quote Windows paths for `cmd.exe` (`render-navigation-model.cjs:54,70`); document Node `>= 22` (`render-wireframes.cjs:49`), assert `metrics.docOverflow` (`L163, L171`), and harden CDP port retry / temp-dir cleanup.

---

## 4. Explicitly Deferred to Issue `#87` & Minor Polish Backlog

### 4.1 Explicitly Deferred to Issue `#87` (Stale Submission 1 PDFs)

Per team decision, the three pre-Sprint-3 Submission 1 PDFs below are **out of scope for `#84`** and deferred to Issue `#87`:

1. **`doc/behavioral-diagrams/use-case-specification.pdf`** — Last content commit `390b72c` (2026-10-20); 18-UC "Turbine" S1 PDF, missing `UC-19`–`UC-22`.
2. **`doc/requirements/requirements.pdf`** — Last content commit `6c595e0` (2026-10-20); predates Sprint 3 MoSCoW priorities and "Turbine -> TurbineH" rename.
3. **`doc/behavioral-diagrams/use-case-diagram.pdf`** — Last content commit `afc6321` (2026-10-29); 22 UCs, predates "Turbine -> TurbineH" rename.

### 4.2 Non-Blocking Minor Polish Backlog

- **ER & Data polish:** Explicit SQL `CHECK (...)` lists for the 40 mapped enums; explicit currency column on `billing_policies:592-594` + currency note on `annual_reviews:184,189-190`; minor attribute/notation asymmetries (`attachments.file_name`, `DocumentRef.checksum`, stateless `DownloadLink` note, `er-diagram.pu:732` `"original 1"` -> `0..1`, `billing_policies` `UNIQUE(version)`, header comment `er-diagram.pu:2`).
- **Class, Component & Sequence polish:** `SystemTimer` fill `#E2E2E2` (`class-diagram.pu:1302`); secondary V6 repo/controller deps; sequence brevity/styling nits (`sequence-issue-invoice.pu`, `sequence-monthly-generation.pu`, `sequence-cancellation.pu`, `sequence-reconcile-payment.pu`, stale S2 headers); doc text nits (`class-diagram-traceability.md:120`, `design-patterns.md:49,60,287`, `class-diagram-view-map.pu:61,63`).
- **UI & User Manual polish:** Verbatim §8.2 labels in `navigation-model.pu` (`8/15` abbreviated); sidebar `Billing issues` vs `Issues`; explicit mobile/sub-view callouts & backticking remaining 6/24 paraphrased capabilities in `user-manual.md`; `ui-18b-restore-wizard.html` post-failure exits; `ui-10-invoice-record.html:69` `Delivery:` vs `Last delivery`.
- **Script polish:** `PATTERN_FIGURES` note-text coupling in `scripts/export-design-pdfs.py:97-109,159-166`; `mdToHtml` syntax limits in `scripts/export-ui-pdf.cjs:86-229`.
