# Submission 3 Cross-Artifact Consistency Audit & Checklist

- **GitHub Issue:** `#84` — Review: manual cross-diagram consistency audit (ERD, Class, Component, Sequence)
- **Supersedes:** First-pass design audit [submission3-design-audit.md](./submission3-design-audit.md) (baseline `7086329`, PR `#102`, which left second-reviewer sign-off and integration of `#83`, `#95`, `#96` pending)
- **Baseline Audited Commit:** `6af97d1` (`main`, post PRs `#104`–`#107`)
- **Review Pass:** PR `#108` (`49aa55b`, incorporating review feedback and consensus from `@Toosahic` & `@DenizUMA`, `2026-12-13`)
- **Final Verified Commit SHA:** `_TBD — populate after #84 fix commits and final native python3 + node validator runs_`
- **Audit Date:** `2026-12-12` (revised `2026-12-13`)
- **Scope:**
  - Domain Model (`doc/src/structure-diagrams/domain-model.pu`)
  - Class Diagram, View Map, Traceability & V8 Design Patterns (`doc/src/structure-diagrams/class-diagram.pu`, `class-diagram-view-map.pu`, `class-diagram-traceability.md`, `design-patterns.md`)
  - Physical ER Diagram & Exports (`doc/src/data-design/er-diagram.pu`, `doc/data-design/er-diagram.pdf`, `doc/src/img/er-diagram.png`)
  - Architectural & Component View (`doc/src/architectural-view/architecture.md`, `component-diagram.pu`, `component-allocation.md`)
  - Behavioral Diagrams & Use Cases (`doc/src/behavioral-diagrams/sequence-*.pu`, `use-case-diagram.pu`, `doc/src/behavioral-diagrams/use-cases/UC-01..22.md`, `doc/src/requirements/requirements.md`)
  - UI Design, Navigation, Wireframes, User Manual & Repo Index (`doc/src/ui-design/ui-design.md`, `navigation-model.pu`, `wireframes/*.html`, `doc/src/user-manual/user-manual.md`, `README.md`)
  - Automated Validators & Export/Render Scripts (`scripts/*.py`, `scripts/*.cjs`)

---

## 1. Executive Summary, Consensus & Team Sign-Off

### 1.1 Summary of Findings

The Submission 3 baseline on `main` (`6af97d1`) is structurally solid: all four automated validators pass with `0` errors (`scripts/check-design-consistency.py` run natively on Python `3.14.0`; `scripts/validate-class-diagram.cjs`, `scripts/validate-use-cases.cjs`, and `scripts/validate-ui-traceability.cjs` verified line-by-line and via Python ports at baseline, to be re-run natively with `python3` and `node` on the final `#84` commit). Core structural counts—174 class-diagram types, 73 associations, 97/97 controller operations, 215 sequence messages with `0` unbalanced activation bars, 22 use cases, 19 UI screens + 41 sub-views + 24 capabilities, and 561 Markdown links/anchors—are verified consistent.

Manual line-by-line cross-artifact inspection plus PR `#108` peer review (`@Toosahic` and `@DenizUMA`) identified **29 deduplicated actionable artifact findings across three modeling/documentation workstreams** (`11` in §3.1-A, `12` in §3.2, `6` in §3.3), **1 unanimously resolved ER table scope decision** (§3.1-B: **Option 2** across 7 candidate tables in 6 rows — add `issued_snapshots` + `notification_preferences`, scope-note the remaining 5), and **4 required validator/export script upgrades** (§3.4-A) for Issue `#84` bullet 3. Two genuinely stale Submission 1 PDFs (`requirements.pdf`, `use-case-specification.pdf`) are explicitly deferred to Issue `#87` (while `use-case-diagram.pdf` was verified already up to date with `TurbineH` and all 22 UCs).

| Workstream | Actionable Items | Scope Decisions | Key Highlights |
| --- | :---: | :---: | --- |
| **3.1 Physical ER & Data/Class Parity** | 11 fixes (§3.1-A) | Option 2 consensus (§3.1-B: 7 tables in 6 rows — add 2, scope-note 5) | Stale `er-diagram.pdf/.png` (`disputed`), missing `notifications.channel`, `audit_entries` `\|\|` -> `\|o`, `reconciliations` split into two `\|o..o{`, `AnnualReview`/`Cancellation`/`DeliveryAttempt`/`ReportOutput`/`AccountingPeriod` (`V2->V4` ripple), nullable `pauseSubscription` & payment `reference`, add `issued_snapshots` & `notification_preferences` |
| **3.2 Architecture, Components, Sequences & NFR** | 12 fixes | — | Dedicated `Workflow Services` V8 subsection, drop twin `WorkRepository` remnants (`Payment Reconciliation` & `Billing Support`), `AlertRuleEvaluator -> InvoiceRepository` (+ `PATTERN_FIGURES['observer']`), `CommunicationService` on `AccessController`/`Daily Workspace` + `sendToStaff` (`User` vs `Contact`), `saveCancellation`, secondary V6 repos (`AccessController`/`ApprovalController`), 5 sequence fixes (`document`, `messages`, `recordItem`, `workItem`, `receipt.status` guard + staged recovery note), `NFR-06` subscription-period unit |
| **3.3 UI Design, Navigation, Wireframes & README** | 6 fixes | — | Swapped FR sub-numbers across `ui-design.md`, `navigation-model.pu` & 6 wireframes, all 4 `SH-4` `Extend session` -> `Stay signed in`, `UI-01 -> UI-05.a` in `Nav-1b`, UI policy notes (`FR11.1.1` & `UI-12`), `README.md` (incl. `#84` row) & `ui-design.md` §8.2 |
| **3.4 Validator & Script Hardening (`#84` bullet 3)** | 4 required targets (§3.4-A) + backlog (§3.4-B) | Prioritized for Dec 15 | Real ER check (incl. `\|\|`/`\|o` vs FK nullability & `[PK, FK]`/`[FK, UNIQUE]`), sequence activations/stereotypes/V8 in `check-design-consistency.py`; `#80` stereotypes & V8 invariants in `validate-class-diagram.cjs`; `PATTERN_FIGURES`, `ET.parse`, `er-diagram.pdf` & `domain-model.pdf` in `export-design-pdfs.py` |
| **4.1 Deferred to Issue `#87`** | 2 stale S1 PDFs + 1 visual spot-check | — | Stale: `requirements.pdf`, `use-case-specification.pdf`. Already current on `TurbineH`/22 UCs: `use-case-diagram.pdf` (visual spot-check only) |

### 1.2 Team Sign-Off Table (Issue `#84` "Done When" — Minimum 2 Reviewers)

| Role | Reviewer | Scope Verified | Commit SHA | Date | Status |
| --- | --- | --- | --- | --- | --- |
| **Audit Lead / Scrum Master** | Héctor (`@HecTPlay`) | Baseline audit (`6af97d1`) & PR `#108` fix integration | `_TBD (final SHA)_` | `2026-12-13` | In progress |
| **2nd Reviewer (Required)** | Deniz (`@DenizUMA`) / Adam (`@Toosahic`) | PR `#108` audit review complete; final verification of fixes, regenerated renders & validators | `_TBD (final SHA)_` | `_TBD_` | Pending fix commits |
| **3rd Reviewer (Optional)** | Adam (`@Toosahic`) / Deniz (`@DenizUMA`) | Independent cross-check of final diff & Option 2 ER tables | `_TBD (final SHA)_` | `_TBD_` | Pending fix commits |

### 1.3 Automated Validator Run Log (Final Verification Gate)

Fill in native `python3` and `node` runs on the final `#84` commit before removing Draft status and merging PR `#108`:

| Validator Command | Runtime | Baseline (`6af97d1`) | Final Commit SHA | Executed By | Outcome |
| --- | --- | --- | --- | --- | --- |
| `python3 scripts/check-design-consistency.py` | Native Python 3.14 | PASS (`0 problems`) | `_TBD_` | `_TBD_` | Pending |
| `node scripts/validate-class-diagram.cjs` | Native Node.js | Port-verified (`0 errors`) | `_TBD_` | `_TBD_` | Pending |
| `node scripts/validate-use-cases.cjs` | Native Node.js | Port-verified (`0 errors`) | `_TBD_` | `_TBD_` | Pending |
| `node scripts/validate-ui-traceability.cjs` | Native Node.js | Port-verified (`0 errors`) | `_TBD_` | `_TBD_` | Pending |

---

## 2. Verified Consistent Checklist (2-Reviewer Traceability)

Baseline checks were executed by Héctor (`@HecTPlay`) on `main` (`6af97d1`) and spot-checked in PR `#108`. The **2nd Reviewer** column is to be signed off on the final `#84` commit after §3 fixes are applied.

| Check Area | Verified Evidence & Counts | Baseline (`6af97d1`, Héctor) | 2nd Reviewer (Final Commit) |
| --- | --- | :---: | :---: |
| **Domain Model <-> Class Diagram parity** | **15/15** domain concepts, attributes, and **21** associations from `domain-model.pu` represented in `class-diagram.pu` (`Invoice–Payment` refined via `Reconciliation`; yellow `#FFF3C9` highlights all 15 concepts + `Reconciliation`). *(Multiplicity alignments for `AnnualReview` & `Cancellation` tracked in §3.1-A #4–#5.)* | `[x]` | `[ ]` |
| **Class Diagram type counts & views (`V1`–`V8`)** | **174** declared types exact match across `class-diagram.pu` & `class-diagram-traceability.md:28,42` (`103` concrete, `2` abstract, `26 <<interface>>`, `43 <<enumeration>>`) across `V1`–`V8` (`21+15+21+24+20+13+36+24 = 174`) + Overview (`9` views). **0** ghost classes, **0** empty boxes, **0** undeclared types, **43/43** enums referenced. | `[x]` | `[ ]` |
| **UML stereotype compliance (`#80`)** | Strictly `9 <<control>>` (8 controllers + `Scheduler`), `26 <<interface>>`, `43 <<enumeration>>`; **0** forbidden legacy stereotypes (`<<entity>>`, `<<port>>`, `<<value>>`, `<<infrastructure>>`). | `[x]` | `[ ]` |
| **Relationship counts** | Baseline: **73** associations (`59 -->`, `8 *-->`, `2 o-->`, `4 --` B1–B4 w/ link notes), **70** `..>` deps (`45` V6->V7, `9` V6->V6, `5` V6->V8, `11` domain/V8), **37** `..|>`, **7** `--|>`, **1** association class (`CustomerContact`). *(Recount after §3.1-A #8 & §3.2 #1–#3, #11.)* | `[x]` | `[ ]` |
| **Traceability & Design Decisions** | All **18** Design Decisions (`#1`–`#18`) and all **341** cited `Class.operation` references across the entire `class-diagram-traceability.md` resolve to declared classes/methods (`0` broken references). | `[x]` | `[ ]` |
| **V8 Design Patterns internal parity** | All **24** V8 types match `design-patterns.md` 100% and stay non-persisted (omitted from `er-diagram.pu`): **P1 State** (`InvoiceState` + 2 abstract + 8 concrete states for all 8 `InvoiceStatus` literals), **P2 Observer** (`DomainEventPublisher`, `DomainEventListener`, `StaffNotifier`, `AlertRuleEvaluator`, `DomainEvent`, 12 `NotificationEvent` literals incl. `PAYMENT_NEEDS_REVIEW`, `Notification.create(..., channel)`, `UserRepository.findAdministrators()`, 5 publishers), **P3 Strategy** (`PricingStrategy` + 4 strategies, `Money.multiply`), **P4 Adapter** (2 targets, 3 adapters, 3 adaptees). | `[x]` | `[ ]` |
| **Physical ER constraints (`er-diagram.pu`)** | Baseline **49** tables / **77** relationships audited; **40/43** enums fit `41` `VARCHAR[20..40]` columns (**0** overflows; `PAYMENT_NEEDS_REVIEW` = 20 <= 40; `WorkItemKind` non-persisted). Key DB constraints verified (`UNIQUE(series_id, invoice_number)` + partial unique non-drafts, non-unique corrective self-FK + no-chain checks, recurring idempotency partial unique, `invoice_documents.invoice_id [UNIQUE]`, `payments.provider_transaction_id [UNIQUE]` + `payment_events` PK dedup, non-unique `reconciliations` + `CHECK(allocated_amount > 0)`, logical customer delete + non-unique `tax_id`, `AnnotationTarget`/`ApprovalSubject` XORs, `cancellations` partial unique, `delivery_attempts.idempotency_key` & `reminders.occurrence_key` unique). | `[x]` | `[ ]` |
| **Controller operations parity** | All **97/97** public operations across the 8 controllers + `Scheduler` (`Access`: 9, `Approval`: 5, `AuditBackup`: 6, `Collections`: 13, `Configuration`: 6, `CustomerSubscription`: 16, `Invoicing`: 16, `ReportingOperations`: 24, `Scheduler`: 2) match `component-allocation.md:32-53` **100%** (0 missing, 0 extra). | `[x]` | `[ ]` |
| **V1–V7 port, adapter & Scheduler baseline** | **21** ports/repos (7 service ports + 14 repos), **9** adapters, **20** application contracts, **20** module rows (**19** with ports; **63** module-port pairs), and **8** Scheduler jobs verified aligned across V6/V7 and `component-diagram.pu` (Views 2a–4b) — *excluding the V8 Observer, stale `WorkRepository`, `CommunicationService`, secondary V6 repo, and `architecture.md:50` alert-split updates tracked in §3.2*. | `[x]` *(scoped)* | `[ ]` |
| **Sequence activation balance & stereotypes** | All **4** `sequence-*.pu` files (**215** numbered messages: `88 + 38 + 40 + 49`) verified branch-by-branch: **0** unbalanced `activate`/`deactivate` across all `alt`/`else`/`opt`/`loop`/`group` blocks and **0** unclosed lifelines at EOF; lifeline types/stereotypes (`<<boundary>>`, `<<control>>`, `<<interface>>`), enum literals, and `Step [06]` (`sequence-monthly-generation.pu:170` -> L71) match `class-diagram.pu`. | `[x]` | `[ ]` |
| **Use Case parity** | **22/22** use case titles match 100% across `use-case-diagram.pu` (Overview vs Views 1–4) and `UC-01.md..UC-22.md` (`80` parent FRs, `97` child FRs, `177` total FRs). *(Minor supporting-actor wording nits on `UC-09.md:7`, `UC-13.md:8`, `UC-19.md:8` logged in §4.2.)* | `[x]` *(scoped)* | `[ ]` |
| **UI inventory, wireframes, manual & PR `#107`** | **19/19** screens (`UI-00..UI-18`), **41/41** sub-views, **2/2** mobile (`UI-01-M`, `UI-13-M`), **5/5** shell (`SH-1..SH-5`) match 1:1 between `ui-design.md` §2 & `navigation-model.pu` (6 views, 102 states, 261 transitions). **25/25** wireframes match `doc/src/img/ui-*.png`; **22/22** desktop wireframes carry `Help · Manual §UI-xx`; **15/15** frozen §8.2 labels match verbatim in `user-manual.md` & wireframes; **24/24** `Capability` literals & **20** enum names exact. | `[x]` | `[ ]` |
| **Links, PDFs & script paths** | **561/561** relative Markdown links, images, and heading anchors across **39** `.md` files resolve cleanly (**0** broken). **15/15** PDFs exist, valid `%PDF-`, listed in `README.md`; all **8** Submission 3 rebuilt PDFs, `use-case-diagram.pdf`, `domain-model.pdf`, `scrum-report*.pdf`, and **6** `ui-nav*.png` are fresh against their source commits (`er-diagram.pdf` stale -> §3.1-A #1). **8/8** scripts use `#78` paths. | `[x]` | `[ ]` |

---

## 3. Actionable Findings to Resolve Before Closing `#84`

Each item below is tracked as a checkbox to be ticked as fix commits land and verified by the 2nd reviewer on the final commit.

### 3.1 Physical ER Diagram & Data/Class Parity

#### A. Mandatory Fixes for `#84`

- [ ] **1. [High] Stale exported ER deliverables (`doc/data-design/er-diagram.pdf`, `doc/src/img/er-diagram.png`)**
  - **Location:** `doc/src/data-design/er-diagram.pu:290` vs `doc/data-design/er-diagram.pdf` (`b7a61c5`), `doc/src/img/er-diagram.png` (`107a927`)
  - **Conflict:** Commit `2bcf9df` added `*disputed : BOOLEAN` to `invoices` after `er-diagram.pdf` and `er-diagram.png` were exported; `disputed` is absent from the exported PDF text.
  - **Fix:** Re-export `er-diagram.pu` -> `doc/data-design/er-diagram.pdf` and `doc/src/img/er-diagram.png` after all §3.1 edits, wired through `scripts/export-design-pdfs.py` (§3.4-A #3).

- [ ] **2. [High] Missing `notifications.channel` column + contradictory claim in `design-patterns.md` (PR `#106` regression)**
  - **Location:** `doc/src/structure-diagrams/class-diagram.pu:788,792`, `doc/src/structure-diagrams/design-patterns.md:162-163,287-288` vs `doc/src/data-design/er-diagram.pu:528-537`
  - **Conflict:** PR `#106` added persisted `- channel: StaffNotificationChannel` on `Notification` (`work.saveNotification(...)`), yet `notifications` lacks `channel` (`StaffNotificationChannel` is unmapped in ER), and `design-patterns.md:288` states `Physical ER diagram: unchanged`, contradicting line `287`.
  - **Fix:** Add `*channel : VARCHAR[20]` (`IN_APP`, `EMAIL`, `DAILY_DIGEST`) to `notifications` in `er-diagram.pu`, and update `design-patterns.md:288` to note `notifications.channel`, `issued_snapshots`, and `notification_preferences` were added while V8 pattern classes remain outside the ER.

- [ ] **3. [High] Crow's Foot cardinality bug on `audit_entries` (`||` vs `|o`)**
  - **Location:** `doc/src/data-design/er-diagram.pu:632-633,705-706` vs `doc/src/structure-diagrams/class-diagram.pu:1836-1837`
  - **Conflict:** `users ||..o{ audit_entries` and `api_clients ||..o{ audit_entries` draw mandatory `||`, contradicting nullable FKs `user_id` & `api_client_id` and `0..1 actor` / `0..1 apiClient` (scheduler runs leave both `NULL`).
  - **Fix:** Change `er-diagram.pu:705-706` from `||..o{` to `|o..o{`, and add an append-only (FR9.1.1 / NFR-05) + mutual-exclusion note on `audit_entries`.

- [ ] **4. [High] `AnnualReview -> RateTier` multiplicity mismatch (`1` vs `0..1`)**
  - **Location:** `doc/src/structure-diagrams/domain-model.pu:122`, `class-diagram.pu:208-214,292,1738` vs `doc/src/data-design/er-diagram.pu:182,194-198,719`
  - **Conflict:** `domain-model.pu:122` and `class-diagram.pu:1738` require `"1 proposedTier"`, contradicting `ReviewStatus.PENDING_DATA` (optional revenue/newPrice) and `er-diagram.pu` (`proposed_rate_tier_id` nullable, `|o..o{`).
  - **Fix:** Change `class-diagram.pu:1738` to `"0..1 proposedTier"` and `domain-model.pu:122` to `"0..1"` (and regenerate both `doc/structure-diagrams/domain-model.pdf` **and `doc/src/img/domain-model.png`**; alternatively document in `validate-class-diagram.cjs:165` `refined` set if conceptual `domain-model.pu` is kept frozen).

- [ ] **5. [High] `Subscription <-> Cancellation` multiplicity mismatch (`0..1` vs `0..*`)**
  - **Location:** `doc/src/structure-diagrams/domain-model.pu:124`, `class-diagram.pu:228-230,307,1739` vs `doc/src/data-design/er-diagram.pu:200-221,721`
  - **Conflict:** `domain-model.pu:124` and `class-diagram.pu:1739` cap `Cancellation` at `0..1`, contradicting `CancellationStatus.REJECTED` / `reject()` and `er-diagram.pu` (`subscriptions ||..o{ cancellations`, partial unique on `PENDING`/`CONFIRMED`).
  - **Fix:** Change `class-diagram.pu:1739` to `Cancellation "0..*" --> "1 subscription" Subscription` (with note `{at most one PENDING or CONFIRMED per subscription}`) and align `domain-model.pu:124` to `"0..*"` (regenerating both `domain-model.pdf` and `doc/src/img/domain-model.png`, or recording in `validate-class-diagram.cjs:165` `refined` set & `class-diagram-traceability.md`).

- [ ] **6. [Medium] `DeliveryAttempt -> MessageTemplate` nullability (`0..1` vs `1`) & `templateVersion` mismatch**
  - **Location:** `doc/src/structure-diagrams/class-diagram.pu:506,510,1771` vs `doc/src/data-design/er-diagram.pu:352-361,380,746`
  - **Conflict:** `class-diagram.pu:1771` declares `"0..1 template"` and `:506` declares `- templateVersion: Integer` (FR13.1.4), while `:510` `queue(..., template: MessageTemplate)` requires a non-optional template; `er-diagram.pu:380,746` enforces `*template_id [FK]` (`NOT NULL`, `||..o{`), has no `template_version` column, and `message_templates` lacks `UNIQUE(template_type, language, version)`.
  - **Fix:** Change `class-diagram.pu:1771` to `"1 template"`, add `*template_version : INT` to `delivery_attempts`, and add `UNIQUE(template_type, language, version)` + immutability note on `message_templates`.

- [ ] **7. [Medium] `ReportOutput.retainedUntil` nullability mismatch**
  - **Location:** `doc/src/structure-diagrams/class-diagram.pu:1015` vs `doc/src/data-design/er-diagram.pu:652`
  - **Conflict:** `class-diagram.pu:1015` declares mandatory `- retainedUntil: Date`, whereas `er-diagram.pu:652` defines nullable `retained_until : DATE` (no `*`).
  - **Fix:** Change `class-diagram.pu:1015` to `- retainedUntil: Date [0..1]` (matching ER while `PROCESSING`/`FAILED`).

- [ ] **8. [Medium] `AccountingPeriod` closing metadata (`closedAt` / `closedBy`) + `V2 -> V4` cross-view ripple**
  - **Location:** `doc/src/data-design/er-diagram.pu:261,267,787` vs `doc/src/structure-diagrams/class-diagram.pu:422-432,698`, `class-diagram-traceability.md:59`, `class-diagram-view-map.pu:56-74`
  - **Conflict:** `er-diagram.pu` stores `closed_by_user_id : INT [FK]`, `closed_at : TIMESTAMP`, and `users |o..o{ accounting_periods : "closes"`, while `AccountingPeriod` in `class-diagram.pu` lacks `closedAt`, `closedBy -> User`, and actor/timestamp params on `close(...)`.
  - **Fix:** Add `- closedAt: DateTime [0..1]`, `AccountingPeriod "0..*" --> "0..1 closedBy" User`, and `closedBy: User, closedAt: DateTime` on `AccountingPeriod.close(...)` in `class-diagram.pu`; **propagate the new `V2 -> V4` cross-view link** by tagging `User` (`:698`) with `$invoicing`, updating `class-diagram-traceability.md:59` (`V2 -> V4`), and adding `V2 --> V4 : User (closedBy)` in `class-diagram-view-map.pu`.

- [ ] **9. [Low-Medium] Split combined `reconciliations` user FKs into two optional `|o..o{` edges**
  - **Location:** `doc/src/data-design/er-diagram.pu:429-444,736-739`, `class-diagram.pu:1789-1790`, `sequence-reconcile-payment.pu:109`
  - **Conflict:** `reconciliations` declares 4 `[FK]` columns (`invoice_id`, `payment_id`, `allocated_by_user_id`, `reversed_by_user_id`) but only 3 incoming edges because `:739` merges `allocates / reverses`. **Both** `allocated_by_user_id` and `reversed_by_user_id` are nullable (no `*`; `class-diagram.pu:1789-1790` marks both `0..1`; `sequence-reconcile-payment.pu:109` passes `null` for automatic allocations), so mandatory `||` must NOT be used.
  - **Fix:** Split `er-diagram.pu:739` into **two optional links**: `users |o..o{ reconciliations : "allocates"` AND `users |o..o{ reconciliations : "reverses"`, with a conditional note requiring `allocated_by_user_id IS NOT NULL` when `automatic = false`.

- [ ] **10. [Medium] `CustomerSubscriptionController.pauseSubscription` parameter nullability**
  - **Location:** `doc/src/structure-diagrams/class-diagram.pu:168,181,1174`, `doc/src/requirements/requirements.md:348`, `doc/src/data-design/er-diagram.pu:157-164`
  - **Conflict:** `class-diagram.pu:1174` declares mandatory `reactivationDate: Date`, whereas `FR10.2.1` (`requirements.md:348`), `Subscription.pause` / `SubscriptionPause` (`class-diagram.pu:168,181`), and `er-diagram.pu:157-164` all allow optional `Date [0..1]`.
  - **Fix:** Change `class-diagram.pu:1174` to `reactivationDate: Date [0..1]`.

- [ ] **11. [Medium] Nullable payment reference for `UC-07` 4a missing-reference payments**
  - **Location:** `doc/src/structure-diagrams/class-diagram.pu:544,1532`, `doc/src/data-design/er-diagram.pu:408`, `doc/src/behavioral-diagrams/sequence-reconcile-payment.pu:95,159`, `UC-07.md:44-46`
  - **Conflict:** `UC-07.md:44-46` and `sequence-reconcile-payment.pu:159` handle `Missing reference`, yet `Payment.reference`, `TransactionEvidence.reference`, and `payments.*reference` are mandatory and `L95` calls `findOpenByReference(evidence.reference)` unconditionally.
  - **Fix:** Make `Payment.reference: String [0..1]` (`class-diagram.pu:544`), `TransactionEvidence.reference: String [0..1]` (`:1532`), and `payments.reference : VARCHAR[120]` nullable (`er-diagram.pu:408`, remove `*`), and guard `sequence-reconcile-payment.pu:95` for `evidence.reference != null`.

#### B. Team Scope Consensus — Optional Physical ER Tables (**Option 2 Approved Unanimously**)

Both reviewers (`@Toosahic` and `@DenizUMA`) unanimously endorsed **Option 2 (Fiscal Core + Scope Note)** across the **7 candidate tables (6 rows)** below:

- [ ] **Add `issued_snapshots` and `notification_preferences` to `er-diagram.pu`, and add explicit ER scope notes for the remaining 5 tables.**

| Candidate ER Table(s) (7 total) | Source in `class-diagram.pu` | Requirement | Option 2 Consensus Action |
| --- | --- | --- | --- |
| **`issued_snapshots`** | `Invoice "1" *--> "0..1 issuedSnapshot" IssuedSnapshot` (`:403-413,1754`) | **BR-06 / FR2.6 / UC-19 (Must)** | **ADD to ER:** `*snapshot_id [PK]`, `*invoice_id [FK, UNIQUE]`, `*issuer_tax_data`, `*customer_tax_data`, `*line_data`, `*taxable_base`, `*tax_amount`, `*total`, `*currency`, `*issued_at`, `corrected_invoice_number` (`invoices \|\|--o\| issued_snapshots : "frozen as"`). |
| **`notification_preferences`** | `User.notificationPreferences: List<NotificationPreference>` (`:708,813-816`) | **FR7.1.2 (Should)** / V8 `StaffNotifier` | **ADD to ER:** `*preference_id [PK]`, `*user_id [FK]`, `*event_type : VARCHAR[40]`, `*channel : VARCHAR[20]`, `UNIQUE(user_id, event_type)` (`users \|\|..o{ notification_preferences : "configures"`). |
| **`saved_views`** | `User.savedViews: List<SavedView>` (`:707,807-811`) | **FR8.3.3 (Must)** | **ER scope note:** intentionally omitted from physical core ER schema (UI workspace preference persistence). |
| **`user_favourite_customers`** & **`user_recent_customers`** (2 tables) | `User --> 0..* favourites` & `0..10 recent` `Customer` (`:1809-1810`) | **FR8.3.4 (Must)** | **ER scope note:** intentionally omitted from physical core ER schema (UI workspace shortcuts). |
| **`policy_holidays`** | `BillingPolicy.holidays: Set<Date>` (`:960`) | **FR3.2.5 / FR13 (Must) / NFR-07** | **ER scope note:** intentionally omitted from physical core ER schema (modeled logically on `BillingPolicy.holidays`). |
| **`user_capabilities`** | `User.capabilities: Set<Capability>` (`:701`) | **FR6.2.3 / UC-03 / UC-12** | **ER scope note:** derived from `users.role` defaults with optional per-user grant overrides modeled logically on `User.capabilities` (not expanded as a separate physical table). |

---

### 3.2 Architecture, Components, Class Dependencies, Sequences & NFR

- [ ] **1. [High] V8 Design Pattern classes & dependencies in Architectural View + twin PR `#106` `WorkRepository` remnants**
  - **Location:** `doc/src/architectural-view/component-allocation.md:1-69`, `component-diagram.pu` (`:399,480-487,504,508`), `architecture.md:50`, `class-diagram.pu:1867-1869,1902-1906,1973` vs `design-patterns.md:181,290`
  - **Conflict:**
    - `component-allocation.md`, `component-diagram.pu`, and `architecture.md` mention **0 of 24** V8 classes (`DomainEventPublisher`, `StaffNotifier`, `AlertRuleEvaluator`, `InvoiceState`/`PricingStrategy`, and adaptees `PaymentProviderApi`, `SmtpClient`, `WhatsAppCloudApi`), even though `design-patterns.md:290` assigns the Observer classes to `Workflow Services`.
    - **Twin stale PR `#106` remnants:** BOTH `Payment Reconciliation -> WorkRepository` (`component-allocation.md:17`, `component-diagram.pu:504`) AND **`Billing Support -> WorkRepository`** (`component-allocation.md:19`, `component-diagram.pu:508`) + **`CollectionsController ..> WorkRepository`** (`class-diagram.pu:1973`) are stale after PR `#106` routed reconciliation and `UC-16` notifications through `DomainEventPublisher -> StaffNotifier`.
    - Stale FR7.2 scheduling statement: `architecture.md:50` assigns all alert rules to `Scheduler -> Daily Workspace` (`evaluateAlertRules`), whereas `SENDING_FAILED_TIMES` and `OUTSTANDING_BALANCE_ABOVE` are event-driven via `AlertRuleEvaluator` and only `INVOICE_OVERDUE_DAYS` stays on the daily job.
  - **Fix (validator-safe):**
    - Keep `Module and port ownership` in `component-allocation.md` strictly for Controller/`Scheduler` modules (avoiding breakage at `check-design-consistency.py:159-160,179,235`), and add a dedicated **"Domain Events & Design Pattern Allocation (V8)"** subsection under `Workflow Services` mapping `DomainEventPublisher`, `StaffNotifier` (`WorkRepository`, `UserRepository`), and `AlertRuleEvaluator` (`WorkRepository`, `InvoiceRepository`).
    - Map V8 adaptees (`PaymentProviderApi`, `SmtpClient`, `WhatsAppCloudApi`) to `PaymentEvidenceAPI`/`EmailDispatchAPI`/`WhatsAppDispatchAPI` in `component-allocation.md:64-66`.
    - Drop stale `WorkRepository` from `Payment Reconciliation`, `Billing Support`, and `CollectionsController`.
    - Add a concise V8 Observer note in **View 4b** of `component-diagram.pu` (noting **`InvoiceRepository` lives in View 4a at `:399`, NOT View 4b**, so never emit an undeclared `..> InvoiceRepository` edge in View 4b).
    - Update `architecture.md:50` to distinguish time-based (`INVOICE_OVERDUE_DAYS`) vs event-driven alert rules.

- [ ] **2. [High] `AlertRuleEvaluator` missing `InvoiceRepository` dependency + `PATTERN_FIGURES['observer']` export**
  - **Location:** `doc/src/structure-diagrams/class-diagram.pu:1664-1666,1668-1675,1869-1871`, `class-diagram-view-map.pu:73`, `class-diagram-traceability.md:50,65,77`, `design-patterns.md:181`, `scripts/export-design-pdfs.py:102-104`
  - **Conflict:** `AlertRuleEvaluator` evaluates `OUTSTANDING_BALANCE_ABOVE` via `AlertRule.matchesCustomer(customer, debt, now)`, which under Rule R1 (`traceability.md:77`) requires `InvoiceRepository.findOutstanding(customer)`. Yet `AlertRuleEvaluator` has no `..> InvoiceRepository` edge, `InvoiceRepository` is not tagged `$patterns`, and `scripts/export-design-pdfs.py:102-104` hardcodes `PATTERN_FIGURES['observer']` without `'InvoiceRepository'` (so cropping would silently hide it from `design-patterns.pdf`).
  - **Fix:** Tag `InvoiceRepository` with `$patterns`, add `AlertRuleEvaluator ..> InvoiceRepository : findOutstanding`, update `class-diagram-view-map.pu:73` & `class-diagram-traceability.md:50,65`, **add `'InvoiceRepository'` to `PATTERN_FIGURES['observer']` in `scripts/export-design-pdfs.py:102-104`**, and re-export `doc/src/img/pattern-observer.svg` + `doc/structure-diagrams/design-patterns.pdf`.

- [ ] **3. [High] `CommunicationService` missing on `AccessController` / `Daily Workspace` + internal `User` recipient contract (`sendToStaff`)**
  - **Location:** `doc/src/behavioral-diagrams/use-case-diagram.pu:92-93,167-168`, `UC-01.md:7,41`, `UC-03.md:8,38`, `class-diagram.pu:698,1336,1946-1948`, `component-diagram.pu:288-300,321-335`, `component-allocation.md:9-10,20`, `design-patterns.md:249`
  - **Conflict:**
    - `AccessController` (`requestPasswordRecovery`, `createUser`) and `Daily Workspace` (`sendDailyDigests`) require `CommunicationService`, yet omit the dependency.
    - **Recipient type mismatch:** `CommunicationService.send` (`class-diagram.pu:1336`) accepts `recipients: List<Contact>`, whereas `AccessController`, `Daily Workspace`, and `ConfigurationController` (template test) dispatch to internal **`User`** (unrelated class at `:698`).
  - **Fix:** Add `sendToStaff(...)` (accepting `User` recipient(s)) on `CommunicationService` (`class-diagram.pu:1336`); add `AccessController ..> CommunicationService`; **declare `StaffAdmin` and `Workspace` in View 3 (`component-diagram.pu:288-300`)** before adding `Auth`/`StaffAdmin`/`Workspace ..> CommunicationService`; update `component-allocation.md:9-10,20` & `design-patterns.md:249`; recount exact `V6 -> V7` dependencies across `class-diagram-view-map.pu:53` & `class-diagram-traceability.md:64`.

- [ ] **4. [High] `Cancellation` never persisted by `SubscriptionRepository`**
  - **Location:** `doc/src/structure-diagrams/class-diagram.pu:1374-1378,1739` vs `doc/src/behavioral-diagrams/sequence-cancellation.pu:112,122,190`
  - **Conflict:** `Cancellation --> Subscription` is unidirectional and `SubscriptionRepository` only exposes `save(subscription: Subscription)`; `sequence-cancellation.pu:122,190` never persist `cancellation`.
  - **Fix:** Add `+ saveCancellation(cancellation: Cancellation): Cancellation` to `SubscriptionRepository` and invoke it in `sequence-cancellation.pu:122,190` (with balanced `activate`/`deactivate`).

- [ ] **5. [High] Undeclared `document` variable passed to `attachOriginalDocument`**
  - **Location:** `doc/src/behavioral-diagrams/sequence-monthly-generation.pu:117-124` (compare `sequence-issue-invoice.pu:221-223`)
  - **Conflict:** `Storage.store(content)` returns `documentRef` at L119, then L121 calls `Inv.attachOriginalDocument(document)` without instantiating `InvoiceDocument`.
  - **Fix:** Instantiate `document : InvoiceDocument` from `documentRef` before `attachOriginalDocument(document)` (matching `sequence-issue-invoice.pu:221-223`).

- [ ] **6. [Low] `AutomationRun.recordItem` optional 4th argument convention** *(downgraded from `[High]` per PR `#108` review)*
  - **Location:** `doc/src/behavioral-diagrams/sequence-monthly-generation.pu:136` vs `doc/src/structure-diagrams/class-diagram.pu:986`
  - **Conflict:** L136 omits the trailing `[0..1]` parameter `reason` (`recordItem(ref, "delivery", CREATED)`), which `check-design-consistency.py:26-27` permits, whereas L77, L95, and `sequence-reconcile-payment.pu:109` pass all 4 arguments explicitly.
  - **Fix:** Change `sequence-monthly-generation.pu:136` to `recordItem(ref, "delivery", CREATED, null)` for uniform style across all sequences.

- [ ] **7. [High] `openWorkItem` parameter type mismatch (`WorkTask` vs `WorkItem`)**
  - **Location:** `doc/src/behavioral-diagrams/sequence-cancellation.pu:133` vs `doc/src/structure-diagrams/class-diagram.pu:776,830,1246`
  - **Conflict:** Inside the `else Pending intake task` branch (mutually exclusive with `alt New staff request` at L126), L133 calls `Staff -> RepCtrl : openWorkItem(staffCtx, task)`, passing an identifier aliased to `WorkTask`, whereas `ReportingOperationsController.openWorkItem(ctx: ExecutionContext, item: WorkItem): WorkItem` (`:1246`) expects a `WorkItem` DTO (`:830`).
  - **Fix:** Rename the argument at L133 to `workItem` (of kind `ASSIGNED_TASK`) so it does not alias `WorkTask`.

- [ ] **8. [Medium] Unconditional `Inv.markSent()` guard using `receipt.status` (+ `linkCorrection` param drift)**
  - **Location:** `doc/src/behavioral-diagrams/sequence-issue-invoice.pu:270-274` vs `doc/src/structure-diagrams/class-diagram.pu:357,1545-1549,1590`, `design-patterns.md:47,49,96`, `UC-20.md:20,45-54`
  - **Conflict:** `Inv.markSent()` (`ISSUED -> SENT`) runs unconditionally after `Comm.send` / `Att.recordDispatch(receipt)`. `DispatchReceipt` (`class-diagram.pu:1545-1549`) has `status: DeliveryStatus` (`QUEUED`, `SENT`, `DELIVERED`, `FAILED`, `RETRIED`) — NOT `accepted`. Also, `Invoice.linkCorrection(correction: Invoice)` (`:357`) omits `now: DateTime` passed by `design-patterns.md:49,96` & `InvoiceState.correctionIssued(invoice, now)` (`:1590`).
  - **Fix:** Wrap `Inv.markSent()` in `opt [receipt.status in {SENT, DELIVERED}]` in `sequence-issue-invoice.pu:270-274` (`QUEUED` and `FAILED` do not transition to `SENT`), and update `class-diagram.pu:357` to `linkCorrection(correction: Invoice, now: DateTime)`.

- [ ] **9. [Medium] Incomplete V8 anchor documentation**
  - **Location:** `doc/src/structure-diagrams/class-diagram-traceability.md` §2.1 (`:50`), `doc/src/structure-diagrams/class-diagram.pu:92,460,1401`
  - **Conflict:** `class-diagram-traceability.md §2.1` (V8 row, `:50`) omits **`UserRepository`** (`class-diagram.pu:1401`, tagged `$patterns`, cited at `:65`), **`InvoiceStatus`** (`:460`, also omitted from `class-diagram.pu:92`), and **`InvoiceRepository`** (added in §3.2 #2).
  - **Fix:** Add `UserRepository`, `InvoiceRepository`, and `InvoiceStatus` to `class-diagram-traceability.md:50`, and tighten the caption at `class-diagram.pu:92`.

- [ ] **10. [High] Undeclared/mistyped `messages` arg (`sequence-monthly-generation.pu:95`) & staged recovery note (`L71-139`)**
  - **Location:** `doc/src/behavioral-diagrams/sequence-monthly-generation.pu:71-139`, `class-diagram.pu:986,1308-1315`, `UC-06.md:43-57`, `UC-19.md:66-74`, [submission3-design-audit.md](./submission3-design-audit.md) (`L11`)
  - **Conflict:** `validateForIssuance()` returns `validation` (`L91`), then `L95` passes undeclared `messages` (`ValidationResult.messages` is `List<String>`) to `AutomationRun.recordItem(..., reason: String [0..1])`. Additionally, `L71-139` skips any existing invoice unconditionally without noting how staged recovery (`UC-06`/`UC-19`) retains the issued number/snapshot and resumes only a failed PDF or delivery stage via `resumeDocumentStage`.
  - **Fix:** Pass a `String` expression derived from `validation.messages` (e.g., `join(validation.messages)`) at `L95`, and add a concise note on staged recovery (`resumeDocumentStage`) preserving the issued number and `IssuedSnapshot`.

- [ ] **11. [Medium] Omitted secondary V6 repository dependencies with functional/audit impact**
  - **Location:** `doc/src/structure-diagrams/class-diagram.pu:1946-1954`, `class-diagram-traceability.md:119,133,147`, `component-allocation.md:10,13`, `component-diagram.pu` (View 4a & View 4b)
  - **Conflict:** `AccessController` (`Staff Administration`) lacks `CustomerRepository` & `WorkRepository` needed for `UC-03` customer/task reassignment (`traceability.md:133`), and `ApprovalController` (`Financial Approval`) lacks `ConfigurationRepository` & `AuditRepository` needed for policy checks and same-transaction audit (Decision 16, `traceability.md:119,147`).
  - **Fix:** Add `AccessController ..> CustomerRepository, WorkRepository` and `ApprovalController ..> ConfigurationRepository, AuditRepository` in `class-diagram.pu`, and mirror them in `component-allocation.md` and `component-diagram.pu` (`CustomerRepository` in View 4a; `WorkRepository`, `ConfigurationRepository`, `AuditRepository` in View 4b).

- [ ] **12. [Medium] `NFR-06` recurring idempotency unit (`doc/src/requirements/requirements.md:498`)**
  - **Location:** `doc/src/requirements/requirements.md:498` vs `doc/src/data-design/er-diagram.pu:314-317`, `UC-06.md`, `domain-model.pu:119`
  - **Conflict:** `NFR-06` states *"at most one invoice for the same **customer** and billing period"*, whereas `er-diagram.pu:314-317` & `UC-06` enforce uniqueness per `(subscription_id, billing_period)` and `domain-model.pu:119` permits `0..*` subscriptions per customer.
  - **Fix:** Clarify `requirements.md:498` (`NFR-06`) to *"for the same subscription and billing period"*.

---

### 3.3 UI Design, Navigation, Wireframes, Policy Alignment & README

- [ ] **1. [High] Swapped / mis-cited FR sub-numbers vs `doc/src/requirements/requirements.md`**
  - **Locations & Fixes:**
    - `FR13.1.4` vs `FR13.3`: `ui-design.md:507,642`, `navigation-model.pu:540`, `wireframes/ui-16-configuration.html:61` -> `FR13.3` (non-retroactive policies); `ui-design.md:508` (`.b` template editor) -> `FR13.1.1`–`FR13.1.3`.
    - `FR14.2.5` vs `FR14.2.3`: `ui-design.md:247,350`, `wireframes/ui-03-customer-form.html:19,60`, `wireframes/ui-08-invoice-composer.html:19` -> `FR14.2.3` (30 s autosave); `ui-design.md:352` (live line/VAT totals) -> `FR2.9`.
    - `FR11.2` vs `FR11.1.1`/`FR11.1.2`: `ui-design.md:451,631,659`, `wireframes/ui-13-m-approval-mobile.html:19` -> `FR11.1.1` (and `FR11.1.2` for reassignment).
    - `FR1.3.2` vs `FR1.1.5`: `ui-design.md:249,667`, `wireframes/ui-03-customer-form.html:19` -> `FR1.1.5` (plus `FR2.7.1` on `ui-design.md:667`).
    - `FR7.2` vs `FR7.1.2`: `navigation-model.pu:229` (`UI-01.a`) -> `FR7.1.2`.
    - Secondary FR shifts: `ui-design.md:211` (Quick access saved views) & `wireframes/ui-02-customer-directory.html:19` -> include `FR8.3.3` *(keep `ui-design.md:229` range `FR8.3.2`–`FR8.3.4` intact)*; `ui-design.md:248` (`FR1.1.1` -> `FR1, FR1.7`); `ui-design.md:291–294` & `wireframes/ui-05-csv-import.html:74,85` (`FR1.4.1` -> `FR1.4`, `FR1.4.2` -> `FR1.4.1`, `.c` = `FR1.4.1`–`FR1.4.3`); `ui-design.md:430` (`FR12.1` -> `FR12`).
  - **Regeneration:** Re-render edited wireframes (`render-wireframes.cjs`), nav diagrams (`render-navigation-model.cjs`), `ui-design.pdf` (`export-ui-pdf.cjs`), and `user-manual.pdf` if embedded captures change (see §3.5).

- [ ] **2. [High] `SH-4` idle-warning CTA label mismatch (`Stay signed in` vs `Extend session`)**
  - **Location:** `doc/src/ui-design/wireframes/ui-00-sign-in.html:124`, `doc/src/user-manual/user-manual.md:25` vs `doc/src/ui-design/navigation-model.pu:90,225`, `doc/src/ui-design/ui-design.md:584,595,651,676`
  - **Conflict:** Wireframe and user manual use **`Stay signed in`**, while `navigation-model.pu` and `ui-design.md` (all 4 occurrences, including `:676`) use **`Extend session`**.
  - **Fix:** Replace all occurrences in `navigation-model.pu:90,225` and `ui-design.md:584,595,651,676` with **`Stay signed in`**, and re-render `Nav-0`/`Nav-1a` PNGs + `doc/ui-design/ui-design.pdf`.

- [ ] **3. [High] `Nav-0` vs `Nav-1b` direct CSV import entry mismatch (`UI-01 -> UI-05.a`)**
  - **Location:** `doc/src/ui-design/navigation-model.pu:103,255,283-322`, `wireframes/ui-01-workspace.html:74`, `ui-design.md:208`, `user-manual.md:71`
  - **Conflict:** `Nav-0`, `Nav-1a`, the workspace wireframe, `ui-design.md`, and `user-manual.md` all allow direct `UI-01 -> UI-05`, whereas `Nav-1b` (`:283-322`) omits `UI_01 --> UI_05_a : Import CSV\n[IMPORT_CUSTOMERS]`.
  - **Fix:** Add `UI_01 --> UI_05_a : Import CSV\n[IMPORT_CUSTOMERS]` in `Nav-1b` and re-render `doc/src/img/ui-nav-customers.png` + `doc/ui-design/ui-design.pdf`.

- [ ] **4. [Medium] UI policy alignment clarifications (`UI-12` review date & `FR11.1.1` self-approval)**
  - **Location:** `doc/src/ui-design/ui-design.md:430,435,451,631,659`, `requirements.md:363`, `UC-16.md:17,55-59`
  - **Conflict:** `ui-design.md:430` states a mandatory review date for all issues (whereas `UC-16.md:17,55-59` & `:435` only require it when pausing reminders); `ui-design.md:451,659` states strict `approver != requester` without clarifying alignment with `FR11.1.1` (`selfApprovalThreshold` triggers an approval request, upon which separation of duties enforces `approver != requester`).
  - **Fix:** Clarify both notes concisely in `ui-design.md:430,451,659`.

- [ ] **5. [Medium] Stale `README.md` issue statuses, script summaries & section link**
  - **Location:** `README.md:52,68,85,86,89,90,116`
  - **Fix:**
    - `:52` add explicit `user-manual.md` filename.
    - `:68` add `design-patterns.pdf`, `class-diagram-traceability.pdf`, `er-diagram.pdf`, and `domain-model.pdf` to `export-design-pdfs.py`'s summary *(depends on §3.4-A #3)*.
    - `:85` (`#83`) -> `Done (PR #105, updated in PR #106)`.
    - `:86` (`#84`) -> `In review (PR #108)` (final cross-diagram audit & fixes).
    - `:89` (`#96`) -> `Done (PR #106)`.
    - `:90` (`#97`) -> `Done (PR #102, PR #107)`.
    - `:116` fix `section 9` -> `Section 4`.

- [ ] **6. [Low-Medium] Stale `#97` status sentence in `ui-design.md` §8.2**
  - **Location:** `doc/src/ui-design/ui-design.md:730`
  - **Fix:** Update §8.2 to reflect completion of navigation alignment and review in PR `#107`.

---

### 3.4 Validator & Script Hardening (Issue `#84` Bullet 3 — Prioritized)

Prioritized into **Required to Close `#84`** (before the Dec 15 submission deadline) vs **Post-`#84` Hardening Backlog**.

#### A. Required to Close `#84`

- [ ] **1. `scripts/check-design-consistency.py` (ER, Sequence & V8/Component core checks):**
  - Update stale header comment (`scripts/check-design-consistency.py:2-3`) to Submission 3 / `#84`.
  - **Real ER validation (replaces `L267-269` no-op):** Parse `entity "..." as alias { ... }` and Crow's Foot links in `er-diagram.pu`; verify every endpoint is declared; parse `[FK]`, `[PK, FK]`, and `[FK, UNIQUE]` columns and verify incoming edge counts; **verify Crow's Foot optionality (`||` vs `|o`) against FK nullability (`*` = NOT NULL vs no `*` = nullable)** so bugs like `audit_entries:705-706` and `reconciliations` fail immediately; verify quoted `UPPER_SNAKE_CASE` enum literals in ER notes/`CHECK`s exist in `class-diagram.pu`; check persisted core classes/columns (including `issued_snapshots`, `notification_preferences`, `notifications.channel`) using an explicit allowlist for non-persisted V8, VO, and Option 2 scope-noted tables.
  - **Sequence checks:** Add branch-aware `activate`/`deactivate` stack balance across `alt`/`else`/`opt`/`loop`/`group` blocks and EOF; verify participant `<<stereotype>>` against `class-diagram.pu` (`types[cur]['stereo']`) and reject undeclared aliases instead of `continue` (`L90, L94`); extend `L278` to check `DomainEventPublisher`, cross-controller, and `Scheduler -> Controller` calls. *(Note: `L93` already handles `<<create>>`.)*
  - **Component & V8 checks:** Add reverse check (`class-diagram.pu` public controller/`Scheduler` ops -> `component-allocation.md` Application contracts); validate V8 Observer dependencies in `component-allocation.md`'s dedicated `Workflow Services` subsection without breaking the controller-only `Module and port ownership` table; fix indented/directional `..|>` regex (`L152`) and avoid masking cross-view alias collisions (`L228-234`).

- [ ] **2. `scripts/validate-class-diagram.cjs` (`#80` stereotypes, member/edge hygiene & V8 invariants):**
  - Enforce `#80` UML stereotype allowlist in `parseClasses` (`L32-56, L94`): `interface => <<interface>>`, `enum => <<enumeration>>`, controllers/`Scheduler` => `<<control>>`, all other classes => none (rejecting legacy `<<entity>>`/`<<port>>`/`<<value>>`/`<<infrastructure>>`).
  - Fail immediately on malformed members (`!parsed` inside `class`/`interface`, `L41-42`) instead of pushing into `entry.literals`; forbid attrs/ops inside enums and enforce `/^[A-Z][A-Z0-9_]+$/` (`L87`).
  - Validate `--|>` generalizations and `(A, B) .. C` association-class links (`L206-208`); reject unquoted `--`/`-->` and reverse arrows `<|--`, `<|..`, `--*`, `--o` (`L125-126`).
  - Extend layering check (`L95-105`) to `entry.attributes`, `diagramAssociations`, and `..>` dependencies (exempting `SystemTimer ..> Scheduler`).
  - Update `modularViews.length >= 8` (`L278`); validate secondary cross-view anchor tags `tags.slice(1)` (`L285`) and `hide <X> methods` targets (declared, anchor not home, `attributes.size > 0`).
  - Validate `ApprovalSubject` realizations (`Invoice`, `CommercialException`, `AnnualReview`), all 7 service ports (`L212`), V8 invariants (`InvoiceStatus <-> InvoiceState` 8 subclasses, 4 `PricingStrategy` implementations, Observer/Adapter links), `design-patterns.md` `Class.op` citations, and `pattern-*.svg` existence.

- [ ] **3. `scripts/export-design-pdfs.py` (Observer SVG, import cleanup, ER & Domain Model export):**
  - Add `'InvoiceRepository'` to `PATTERN_FIGURES['observer']` (`L102-104`) so `pattern-observer.svg` preserves `AlertRuleEvaluator ..> InvoiceRepository`.
  - Remove unused `import re` (`L7`) and duplicate `from xml.etree import ElementTree` (`L13`), **and update `ElementTree.parse` at `L208` to `ET.parse`**.
  - Add `er-diagram.pdf` (`doc/src/data-design/er-diagram.pu` -> `doc/data-design/er-diagram.pdf` + `doc/src/img/er-diagram.png`) and `domain-model.pdf` (`doc/src/structure-diagrams/domain-model.pu` -> `doc/structure-diagrams/domain-model.pdf` + `doc/src/img/domain-model.png`) export targets (`L244-270`).

- [ ] **4. Low-effort supporting script fixes (`validate-use-cases.cjs`, `render-navigation-model.cjs`):**
  - `scripts/validate-use-cases.cjs`: fix `uc.extensions` read-before-assignment (`L104` vs `L109`); guard `indexOf(heading) === -1` in `section()` (`L21-24`); check `existsSync` before reading `notes/delivery2-use-case-handoff.md` (`L58`).
  - `scripts/render-navigation-model.cjs`: quote `tmpDir` and `tmpPu` when `useShell` is true on Windows (`L54, L70`).

#### B. Post-`#84` Hardening Backlog (Non-Blocking for Dec 15)

- `scripts/check-design-consistency.py`: validate `Entry contracts` columns 2 & 3 (`L180`), boundary-component edge op labels (`L245`), reverse (`class -> component`) cross-controller deps (`L256-265`), guarded/assignment/nested calls, parameter-typed `>=2`-char enum matching (`L109-111`), and strict optional-arg rules (`L26-27`).
- `scripts/validate-class-diagram.cjs`: warn/fail on duplicate operation names overwriting `Map` (`L46`); verify `remove`/`restore`/`!if` view block parity.
- `scripts/validate-use-cases.cjs`: cross-check `use-case-diagram.pu` against `UC-01..UC-22` (`L193`).
- `scripts/validate-ui-traceability.cjs`: validate `#fragment` heading anchors (`L87`); scan `UC-*.md` dynamically (`L51-52`); add a lightweight validator for `doc/src/user-manual/user-manual.md`.
- `scripts/render-wireframes.cjs`: document Node `>= 22` requirement (`L49`), assert `metrics.docOverflow` (`L163, L171`), and harden CDP port retry / temp-dir cleanup (`L115, L191-192`).

---

### 3.5 Artifact Regeneration Matrix (`Source -> Exported PNG/SVG/PDF -> Script/Tool`)

Run every affected row below after applying §3.1–§3.4 so no rendered image or deliverable PDF lags behind its source:

| Source File(s) Edited | Exported PNG / SVG / PDF Deliverable(s) | Regeneration Script / Tool | Triggered By |
| --- | --- | --- | --- |
| `doc/src/data-design/er-diagram.pu` | `doc/src/img/er-diagram.png`, `doc/data-design/er-diagram.pdf` | `python scripts/export-design-pdfs.py` *(after §3.4-A #3)* | §3.1-A (#1–#3, #6, #9, #11), §3.1-B |
| `doc/src/structure-diagrams/domain-model.pu` | `doc/src/img/domain-model.png`, `doc/structure-diagrams/domain-model.pdf` | `python scripts/export-design-pdfs.py` *(after §3.4-A #3)* | §3.1-A (#4, #5) |
| `doc/src/structure-diagrams/class-diagram.pu`, `class-diagram-view-map.pu` | `doc/structure-diagrams/class-diagram.pdf`, `doc/src/img/pattern-*.svg` | `python scripts/export-design-pdfs.py` *(with `'InvoiceRepository'` in `PATTERN_FIGURES['observer']`)* | §3.1-A (#4–#8, #10, #11), §3.2 (#1–#4, #8, #9, #11) |
| `doc/src/structure-diagrams/class-diagram-traceability.md` | `doc/structure-diagrams/class-diagram-traceability.pdf` | `python scripts/export-design-pdfs.py` | §3.1-A (#8), §3.2 (#2, #3, #9, #11) |
| `doc/src/structure-diagrams/design-patterns.md` (+ `pattern-observer.svg`) | `doc/structure-diagrams/design-patterns.pdf` | `python scripts/export-design-pdfs.py` | §3.1-A (#2), §3.2 (#2, #3), §4.2 |
| `doc/src/architectural-view/architecture.md`, `component-allocation.md` | `doc/architectural-view/architecture.pdf` | `python scripts/export-design-pdfs.py` | §3.2 (#1, #3, #11) |
| `doc/src/architectural-view/component-diagram.pu` | `doc/architectural-view/component-diagram.pdf` | `python scripts/export-design-pdfs.py` | §3.2 (#1, #3, #11), §4.2 |
| `doc/src/behavioral-diagrams/sequence-*.pu` | `doc/behavioral-diagrams/sequence-diagrams.pdf` | `python scripts/export-design-pdfs.py` | §3.1-A (#11), §3.2 (#4–#8, #10) |
| `doc/src/ui-design/wireframes/ui-*.html` | `doc/src/img/ui-*.png` | `node scripts/render-wireframes.cjs` | §3.3 (#1) |
| `doc/src/ui-design/navigation-model.pu` | `doc/src/img/ui-nav*.png` | `node scripts/render-navigation-model.cjs` | §3.3 (#1, #2, #3) |
| `doc/src/ui-design/ui-design.md` (+ `ui-*.png`, `ui-nav*.png`) | `doc/ui-design/ui-design.pdf` | `node scripts/export-ui-pdf.cjs` | §3.3 (#1–#4, #6) |
| `doc/src/user-manual/user-manual.md` (+ embedded `ui-*.png` if changed) | `doc/user-manual/user-manual.pdf` | `python scripts/export-design-pdfs.py` | §3.3 (#1 wireframe captures) |

---

## 4. Explicitly Deferred to Issue `#87` & Minor Polish Backlog

### 4.1 Explicitly Deferred to Issue `#87` (Submission 1 PDFs)

Per team consensus, the two genuinely stale pre-Sprint-3 Submission 1 PDFs below are **out of scope for `#84`** and deferred to Issue `#87` (final Submission 3 packaging):

1. **`doc/behavioral-diagrams/use-case-specification.pdf`** — Last content commit `390b72c` (2026-10-20; moved in `640e320`); 18-UC "Turbine" S1 PDF, missing `UC-19`–`UC-22`.
2. **`doc/requirements/requirements.pdf`** — Last content commit `6c595e0` (2026-10-20); predates Sprint 3 MoSCoW priorities and the "Turbine -> TurbineH" rename.

> **Verified current (not stale):** `doc/behavioral-diagrams/use-case-diagram.pdf` (`afc6321`) was confirmed via `ToUnicode` / `pdftotext` inspection by both `@Toosahic` and `@DenizUMA` to already use `TurbineH` / `TURBINEH` on all 7 pages and contain all 22 use cases (`UC-01`–`UC-22`), matching `doc/src/behavioral-diagrams/use-case-diagram.pu` byte-for-byte. Only a routine visual spot-check remains in `#87`.

### 4.2 Non-Blocking Minor Polish Backlog

- **ER & Data polish:** Explicit SQL `CHECK (...)` lists for the 40 mapped enums; explicit currency column on `billing_policies:592-594` + currency note on `annual_reviews:184,189-190`; minor attribute/notation asymmetries (`attachments.file_name`, `DocumentRef.checksum`, stateless `DownloadLink` note, `er-diagram.pu:732` `"original 1"` -> `0..1`, `billing_policies` `UNIQUE(version)`, header comment `er-diagram.pu:2`).
- **Class, Component, Sequence & Use Case polish:**
  - `component-diagram.pu:63`: `: tick` -> `: onTick` (matching `:263` & `component-allocation.md:53`).
  - `design-patterns.md:59-60` (State table omits `Issued` on reopen unlike `L105-108`), `:82-89` (default comment snippet omits `correctionIssued`), and `:287` (mention `NotificationEvent.PAYMENT_NEEDS_REVIEW`).
  - `SystemTimer` fill `#E2E2E2` (`class-diagram.pu:1302`); remaining secondary V6 repo/controller deps (`Scheduler -> ConfigurationRepository, AutomationRunRepository`; `CollectionsController`/`ReportingOperationsController`/`CustomerSubscriptionController -> AutomationRunRepository`; `CustomerSubscriptionController -> ApprovalRepository` / `ApprovalController`).
  - Sequence brevity/styling nits (`sequence-issue-invoice.pu`, `sequence-monthly-generation.pu`, `sequence-cancellation.pu`, `sequence-reconcile-payment.pu`, stale S2 headers); doc text nits (`class-diagram-traceability.md:120` `pricingStrategy(currency)`, `class-diagram-view-map.pu:61,63`).
  - Use case supporting-actor wording nits: `UC-09.md:7` & `UC-13.md:8` list `Supporting Actors: None` despite `CommunicationService` usage; `UC-19.md:8` uses `CommunicationService` indirectly via `UC-20`.
- **UI & User Manual polish:** Verbatim §8.2 labels in `navigation-model.pu` (`8/15` abbreviated); sidebar `Billing issues` vs `Issues`; explicit mobile/sub-view callouts & backticking remaining 6/24 paraphrased capabilities in `user-manual.md`; `ui-18b-restore-wizard.html` post-failure exits; `ui-10-invoice-record.html:69` `Delivery:` vs `Last delivery`.
- **Script polish:** `PATTERN_FIGURES` note-text coupling in `scripts/export-design-pdfs.py:97-109,159-166`; `mdToHtml` syntax limits in `scripts/export-ui-pdf.cjs:86-229`.
