# Submission 3 Cross-Artifact Consistency Audit & Checklist

- **GitHub Issue:** `#84` — Review: manual cross-diagram consistency audit (ERD, Class, Component, Sequence)
- **Supersedes:** First-pass design audit [submission3-design-audit.md](./submission3-design-audit.md) (baseline `7086329`, PR `#102`, which left second-reviewer sign-off and integration of `#83`, `#95`, `#96` pending)
- **Baseline Audited Commit:** `6af97d1` (`main`, post PRs `#104`–`#107`)
- **Review Pass:** PR `#108` (`49aa55b`, Round 1 consensus from `@Toosahic` & `@DenizUMA`; Round 2 follow-up on `c6d6547` -> `2308ecf` and Round 3 closing alignment on `2308ecf` -> `ac96387` by `@Toosahic`, `2026-12-13`)
- **Verified Implementation:** `ac96387` on branch `docs/84-consistency-audit` (Round 1 `59ca4c1`, Round 2 `2308ecf`, Round 3 `ac96387`)
- **Audit Date:** `2026-12-12` (fixes verified `2026-12-13`)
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

### 1.1 Summary of Findings & Resolution (`ac96387`)

Baseline inspection on `main` (`6af97d1`) plus PR `#108` peer review (`@Toosahic` and `@DenizUMA`) identified **29 deduplicated actionable artifact findings across three modeling/documentation workstreams** (`11` in §3.1-A, `12` in §3.2, `6` in §3.3), **1 unanimously resolved ER table scope decision** (§3.1-B: **Option 2** across 7 candidate tables in 6 rows — add `issued_snapshots` + `notification_preferences`, scope-note the remaining 5), and **4 required validator/export script upgrades** (§3.4-A) for Issue `#84` bullet 3.

All §3.1–§3.4 required fixes, Round 2 & Round 3 review alignments, and §3.5 artifact regenerations have been implemented and verified at **`ac96387`**:
- **Class Diagram (`V1`–`V8`):** `174` types, `427` distinct operation names, `74` associations (`70` unidirectional / `4` bidirectional), `75` `..>` dependencies (`49` `V6->V7`), `37` realizations, `7` generalizations, `344` cited `Class.op` references (`0` errors; `UC-06` and `UC-19` now trace `resumeDocumentStage` / `sendInvoice`).
- **Physical ER Diagram (Option 2):** `51` entities, `80` relationships (`+issued_snapshots`, `+notification_preferences`, `+notifications.channel`, `+delivery_attempts.template_version`, nullable `payments.reference : VARCHAR[150]`, `audit_entries` & split `reconciliations` all `|o..o{`, explicit Option 2 scope notes).
- **Architecture, Components & Sequences:** `97/97` controller/`Scheduler` ops mapped, V8 patterns allocated across `Workflow Services`, `Business Model (Domain)`, and `Provider Adapters (Infrastructure)`, twin stale `WorkRepository` remnants removed, `CommunicationService.sendToStaff` + secondary V6 repos added, `248` sequence messages across 4 diagrams (`67 + 90 + 40 + 51`; `0` unbalanced activations; two-step `InvRepo.save(invoice)` in both `UC-19` sequences, storage gated inside `alt PDF rendered`, bound `attempt`/`pdfError`/`storageError`/`docError`, and staged recovery in `sequence-monthly-generation.pu`).
- **Use Cases, UI, Manual & Links:** `22` UCs (`177` FRs), `19` screens + `41` sub-views + `24` capabilities, `6` nav views (`102` states, `262` edges including `UI_01 -> UI_05_a`), `25` wireframes, `39`-page `ui-design.pdf` (`0` widow spills), `21`-page `user-manual.pdf`, and **`564/564` relative Markdown links & heading anchors (`0` broken across `40` `.md` files)**.
- **Deferred to `#87`:** Two genuinely stale Submission 1 PDFs (`requirements.pdf`, `use-case-specification.pdf`); `use-case-diagram.pdf` was confirmed already up to date with `TurbineH` and all `22` UCs.

| Workstream | Actionable Items | Scope Decisions | Resolution Status (`ac96387`) |
| --- | :---: | :---: | --- |
| **3.1 Physical ER & Data/Class Parity** | 11 fixes (§3.1-A) | Option 2 consensus (§3.1-B: 7 tables in 6 rows — add 2, scope-note 5) | Done (`410d810`, `59ca4c1`, `2308ecf`) — `51` entities, `80` relationships, `payments.reference : VARCHAR[150]`, `er-diagram.pdf/.png` & `domain-model.pdf/.png` rebuilt |
| **3.2 Architecture, Components, Sequences & NFR** | 12 fixes | — | Done (`410d810`, `59ca4c1`, `2308ecf`, `ac96387`) — V8 allocation across 3 layers, twin `WorkRepository` dropped, `AlertRuleEvaluator -> InvoiceRepository` (+ `pattern-observer.svg`), `sendToStaff`, `saveCancellation`, secondary V6 repos, aligned `UC-19` persistence & gated storage/staged recovery across sequences (`248` msgs), §5.1 traceability synced, `NFR-06` clarified |
| **3.3 UI Design, Navigation, Wireframes & README** | 6 fixes | — | Done (`b8697a3`, `59ca4c1`) — FR sub-numbers fixed across docs/nav/6 wireframes, `SH-4` `Stay signed in`, `UI_01 -> UI_05_a`, policy notes, `README.md` & §8.2 updated, 6 wireframes / 4 nav PNGs / `ui-design.pdf` / `user-manual.pdf` rebuilt |
| **3.4 Validator & Script Hardening (`#84` bullet 3)** | 4 required targets (§3.4-A) + backlog (§3.4-B) | Prioritized for Dec 15 | Done (`ff66453`, `2308ecf`, `ac96387`) — Real ER check (incl. single-PK parent match, `\|\|`/`\|o` nullability, bidirectional `1`/`0..1` <-> `[FK, UNIQUE]`/`sole [PK, FK]`), branch-aware sequence activations/stereotypes, V8 component-layer + Observer port checks (`9/9` mutations caught) in `check-design-consistency.py`; `#80` stereotypes & V8 invariants in `validate-class-diagram.cjs`; `PATTERN_FIGURES`, `ET.parse`, `er-diagram.pdf` & `domain-model.pdf` in `export-design-pdfs.py` |
| **4.1 Deferred to Issue `#87`** | 2 stale S1 PDFs + 1 visual spot-check | — | Deferred as agreed (`requirements.pdf`, `use-case-specification.pdf`; `use-case-diagram.pdf` verified current) |

### 1.2 Team Sign-Off Table (Issue `#84` "Done When" — Minimum 2 Reviewers)

| Role | Reviewer | Scope Verified | Commit SHA | Date | Status |
| --- | --- | --- | --- | --- | --- |
| **Audit Lead / Scrum Master (1st Reviewer)** | Héctor (`@HecTPlay`) | Baseline audit (`6af97d1`), §3.1–§3.5 implementation, Round 2 & Round 3 fixes, visual spot-checks & hardened Python validation (`9/9` mutations) | `ac96387` | `2026-12-13` | `[x]` Verified |
| **2nd Reviewer (Required)** | Adam (`@Toosahic`) / Deniz (`@DenizUMA`) | PR `#108` review complete; native `python3` + `node` validator run & final diff approval | `ac96387` | `_TBD_` | `[ ]` Pending 2nd review |
| **3rd Reviewer (Optional)** | Deniz (`@DenizUMA`) / Adam (`@Toosahic`) | Optional independent spot-check of final diff & regenerated deliverables | `ac96387` | `_TBD_` | `[ ]` Optional |

### 1.3 Automated Validator Run Log (Final Verification Gate)

Native Python verification (`3.14` locally on `ac96387`; `3.15.2` by `@Toosahic` on `2308ecf`) and native Node.js verification (`v24.24.0` by `@Toosahic` on `2308ecf`) all passed with `0` errors; Round 2 & Round 3 hardening in `scripts/check-design-consistency.py` additionally passed **`9/9` isolated mutation tests** (all 9 failing with exit `1`, clean tree exit `0` / `0 problems`):

| Validator Command | Runtime | Baseline (`6af97d1`) | Verified Final (`ac96387`) | Executed By | Outcome |
| --- | --- | --- | --- | --- | --- |
| `python3 scripts/check-design-consistency.py` | Native Python 3.14 / 3.15.2 | PASS (`0 problems`) | `ac96387` | Héctor (`@HecTPlay`, `ac96387` `[x]`) / Adam (`@Toosahic`, `2308ecf` `[x]`) | **PASS (`0 problems` — 174 types, 427 ops; 51 ER entities, 80 relationships; `9/9` mutation tests caught)** |
| `node scripts/validate-class-diagram.cjs` | Native Node `v24.24.0` | Port-verified (`0 errors`) | `2308ecf` + `ac96387` (`+3` §5.1 refs verified) | Héctor (sim `[x]`) / Adam (`@Toosahic` native `2308ecf` `[x]`) | **PASS (`0 errors` — 174 types, 74 assocs, 75 deps, 344 refs)** |
| `node scripts/validate-use-cases.cjs` | Native Node `v24.24.0` | Port-verified (`0 errors`) | `2308ecf` (unchanged in `ac96387`) | Héctor (sim `[x]`) / Adam (`@Toosahic` native `2308ecf` `[x]`) | **PASS (`0 errors` — 22 UCs, 177 FRs)** |
| `node scripts/validate-ui-traceability.cjs` | Native Node `v24.24.0` | Port-verified (`0 errors`) | `2308ecf` (unchanged in `ac96387`) | Héctor (sim `[x]`) / Adam (`@Toosahic` native `2308ecf` `[x]`) | **PASS (`0 errors` — 6 nav views, 102 states, 262 edges, 25 wireframes)** |

---

## 2. Verified Consistent Checklist (2-Reviewer Traceability)

All 1st-reviewer checks below are verified against **`ac96387`**. The **2nd Reviewer** column (`@Toosahic` / `@DenizUMA`) is left open for final PR `#108` sign-off.

| Check Area | Verified Evidence & Counts (`ac96387`) | 1st Reviewer (Héctor, `ac96387`) | 2nd Reviewer (Final Sign-Off) |
| --- | --- | :---: | :---: |
| **Domain Model <-> Class Diagram parity** | **15/15** domain concepts, attributes, and **21** associations from `domain-model.pu` represented in `class-diagram.pu` (`Invoice–Payment` refined via `Reconciliation`; yellow `#FFF3C9` highlights all 15 concepts + `Reconciliation`; `AnnualReview -> RateTier` `0..1` and `Subscription <-> Cancellation` `0..*` aligned across both models & ER). | `[x]` | `[ ]` |
| **Class Diagram type counts & views (`V1`–`V8`)** | **174** declared types (`103` concrete, `2` abstract, `26 <<interface>>`, `43 <<enumeration>>`) & **427** distinct operation names across `V1`–`V8` (`21+15+21+24+20+13+36+24 = 174`) + Overview (`9` views). **0** ghost classes, **0** empty boxes, **0** undeclared types, **43/43** enums referenced. | `[x]` | `[ ]` |
| **UML stereotype compliance (`#80`)** | Strictly `9 <<control>>` (8 controllers + `Scheduler`), `26 <<interface>>`, `43 <<enumeration>>`; **0** forbidden legacy stereotypes (`<<entity>>`, `<<port>>`, `<<value>>`, `<<infrastructure>>`), now enforced by `validate-class-diagram.cjs`. | `[x]` | `[ ]` |
| **Relationship counts** | **74** associations (`70` unidirectional: `60 -->`, `8 *-->`, `2 o-->`; `4 --` bidirectional B1–B4 w/ link notes, incl. `AccountingPeriod -> User` `V2->V4`), **75** `..>` deps (`49` V6->V7, `9` V6->V6, `5` V6->V8, `12` domain/V8), **37** `..\|>`, **7** `--\|>`, **1** association class (`CustomerContact`). Synced in `class-diagram-view-map.pu` & `class-diagram-traceability.md`. | `[x]` | `[ ]` |
| **Traceability & Design Decisions** | All **18** Design Decisions (`#1`–`#18`) and all **344** cited `Class.operation` references across `class-diagram-traceability.md` (incl. `InvoicingController.resumeDocumentStage` & `sendInvoice` in `UC-06` and `resumeDocumentStage` in `UC-19`) + **9** `design-patterns.md` refs resolve to declared classes/methods (`0` broken references). | `[x]` | `[ ]` |
| **V8 Design Patterns internal & architectural parity** | All **24** V8 types match `design-patterns.md` 100%, stay non-persisted in ER, and are allocated across `Workflow Services` (Observer: `DomainEventPublisher`, `DomainEventListener`, `DomainEvent`, `StaffNotifier`, `AlertRuleEvaluator`), `Business Model (Domain)` (State: `InvoiceState` hierarchy; Strategy: `PricingStrategy` hierarchy), and `Provider Adapters (Infrastructure)` (Adapter adaptees: `PaymentProviderApi`, `SmtpClient`, `WhatsAppCloudApi`) in `component-allocation.md:75-79` + View 4b note in `component-diagram.pu` (allowed component names enforced by `check-design-consistency.py`). `AlertRuleEvaluator ..> InvoiceRepository` verified in `class-diagram-patterns.png`, `pattern-observer.svg`, and `design-patterns.pdf` (13p). | `[x]` | `[ ]` |
| **Physical ER constraints (`er-diagram.pu`, Option 2)** | **51** entities / **80** relationships (`+issued_snapshots`, `+notification_preferences`, `+notifications.channel`, `+delivery_attempts.template_version`, nullable `payments.reference : VARCHAR[150]`, `audit_entries` & split `reconciliations` dual `\|o..o{`, Option 2 scope notes). All DB constraints & enum widths verified (`0` overflows, `0` FK-count, single-PK parent match, `\|\|`/`\|o` nullability, or bidirectional `1`/`0..1` <-> `UNIQUE`/`sole PK` child-cardinality mismatches, enforced by `check-design-consistency.py`). | `[x]` | `[ ]` |
| **Controller operations parity** | All **97/97** public operations across the 8 controllers + `Scheduler` match `component-allocation.md` `Application contracts` **100%** (forward + reverse check enforced by `check-design-consistency.py`). | `[x]` | `[ ]` |
| **Port, adapter, component & Scheduler parity** | **21** ports/repos (7 service ports incl. `CommunicationService.sendToStaff` + 14 repos), **9** adapters (with V8 adaptees mapped), **20** application contracts, **8** Scheduler jobs (`onTick`), stale `WorkRepository` dropped from `Payment Reconciliation`/`Billing Support`/`CollectionsController`, secondary V6 repos added on `AccessController`/`ApprovalController`, `architecture.md:50` distinguishes time-based vs event-driven alerts. | `[x]` | `[ ]` |
| **Sequence activation balance & signatures** | All **4** `sequence-*.pu` files (**248** numbered messages: `67` monthly + `90` issue + `40` reconcile + `51` cancel) verified by branch-aware validator: **0** unbalanced `activate`/`deactivate`, **0** undeclared aliases, all stereotypes exact, `opt receipt.status in {SENT, DELIVERED}`, `join(validation.messages)`, `InvoiceDocument` created before `attachOriginalDocument`, `recordItem(..., null)`, `workItem`, `saveCancellation`, `evidence.reference != null` guard, aligned two-step `InvRepo.save(invoice)` before PDF work in both `UC-19` sequences, `Storage.store(content)` gated inside `alt PDF rendered`, bound `attempt` (`attempt.status != FAILED` / `attempt.failureReason`) & `pdfError`/`storageError`/`docError` (0 undeclared `reason`), and `"already preserved, no attempt or last attempt FAILED"` branch. | `[x]` | `[ ]` |
| **Use Case & Requirements parity** | **22/22** use cases (`80` parent FRs, `97` child FRs, `177` total FRs) verified (`0` errors); `NFR-06` (`requirements.md:498`) clarified to subscription-period unit matching `er-diagram.pu:325-328` & `UC-06`. | `[x]` | `[ ]` |
| **UI inventory, wireframes, manual & navigation** | **19/19** screens, **41/41** sub-views, **2/2** mobile, **5/5** shell, **6** nav views (**102** states, **262** edges incl. `UI_01 -> UI_05_a`), **25/25** wireframes (`0` overflow on `ui-13-m`), **0** leftover `Extend session` (`Stay signed in` everywhere), all FR citations & policy notes aligned, `ui-design.pdf` (39p, 0 widow spills), `user-manual.pdf` (21p). | `[x]` | `[ ]` |
| **Links, PDFs & script hygiene** | **564/564** relative Markdown links & heading anchors across **40** `.md` files resolve cleanly (**0** broken). All regenerated PDFs/PNGs/SVGs visually spot-checked and fresh at `ac96387`; `py_compile` passes on both Python scripts; `8/8` scripts use `#78` paths. | `[x]` | `[ ]` |

---

## 3. Actionable Findings Resolved for `#84`

All required items in §3.1–§3.4-A are checked `[x]` as implemented and verified at `ac96387` (ready for 2nd-reviewer confirmation).

### 3.1 Physical ER Diagram & Data/Class Parity

#### A. Mandatory Fixes for `#84`

- [x] **1. [High] Stale exported ER deliverables (`doc/data-design/er-diagram.pdf`, `doc/src/img/er-diagram.png`)** *(resolved in `ff66453`, `59ca4c1`)*
  - **Location:** `doc/src/data-design/er-diagram.pu:290` vs `doc/data-design/er-diagram.pdf`, `doc/src/img/er-diagram.png`
  - **Conflict:** Commit `2bcf9df` added `*disputed : BOOLEAN` to `invoices` after `er-diagram.pdf` and `er-diagram.png` were exported; `disputed` was absent from the exported PDF.
  - **Fix applied:** Re-exported `er-diagram.pu` -> `doc/data-design/er-diagram.pdf` (1p) and `doc/src/img/er-diagram.png` after all §3.1 edits, and wired `er-diagram.pdf` into `scripts/export-design-pdfs.py`.

- [x] **2. [High] Missing `notifications.channel` column + contradictory claim in `design-patterns.md` (PR `#106` regression)** *(resolved in `410d810`)*
  - **Location:** `doc/src/structure-diagrams/class-diagram.pu:788,792`, `doc/src/structure-diagrams/design-patterns.md:162-163,287-288` vs `doc/src/data-design/er-diagram.pu:528-537`
  - **Conflict:** PR `#106` added persisted `- channel: StaffNotificationChannel` on `Notification` (`work.saveNotification(...)`), yet `notifications` lacked `channel`, and `design-patterns.md:288` stated `Physical ER diagram: unchanged`.
  - **Fix applied:** Added `*channel : VARCHAR[20]` (`IN_APP`, `EMAIL`, `DAILY_DIGEST`) to `notifications` in `er-diagram.pu`, and updated `design-patterns.md:288` to note `notifications.channel`, `issued_snapshots`, and `notification_preferences` while V8 pattern classes remain outside the ER.

- [x] **3. [High] Crow's Foot cardinality bug on `audit_entries` (`||` vs `|o`)** *(resolved in `410d810`)*
  - **Location:** `doc/src/data-design/er-diagram.pu:632-633,705-706` vs `doc/src/structure-diagrams/class-diagram.pu:1836-1837`
  - **Conflict:** `users ||..o{ audit_entries` and `api_clients ||..o{ audit_entries` drew mandatory `||`, contradicting nullable FKs `user_id` & `api_client_id` and `0..1 actor` / `0..1 apiClient`.
  - **Fix applied:** Changed `er-diagram.pu:705-706` to `|o..o{` and added append-only (FR9.1.1 / NFR-05) + mutual-exclusion note on `audit_entries`.

- [x] **4. [High] `AnnualReview -> RateTier` multiplicity mismatch (`1` vs `0..1`)** *(resolved in `410d810`, `59ca4c1`)*
  - **Location:** `doc/src/structure-diagrams/domain-model.pu:122`, `class-diagram.pu:208-214,292,1738` vs `doc/src/data-design/er-diagram.pu:182,194-198,719`
  - **Conflict:** `domain-model.pu` and `class-diagram.pu` required `"1 proposedTier"`, contradicting `ReviewStatus.PENDING_DATA` and nullable `proposed_rate_tier_id`.
  - **Fix applied:** Updated `class-diagram.pu` to `"0..1 proposedTier"` and `domain-model.pu` to `"0..1"`, and regenerated both `doc/structure-diagrams/domain-model.pdf` and `doc/src/img/domain-model.png`.

- [x] **5. [High] `Subscription <-> Cancellation` multiplicity mismatch (`0..1` vs `0..*`)** *(resolved in `410d810`, `59ca4c1`)*
  - **Location:** `doc/src/structure-diagrams/domain-model.pu:124`, `class-diagram.pu:228-230,307,1739` vs `doc/src/data-design/er-diagram.pu:200-221,721`
  - **Conflict:** `domain-model.pu` and `class-diagram.pu` capped `Cancellation` at `0..1`, contradicting `CancellationStatus.REJECTED` and ER `subscriptions ||..o{ cancellations` (partial unique on `PENDING`/`CONFIRMED`).
  - **Fix applied:** Updated `class-diagram.pu` to `Cancellation "0..*" --> "1 subscription" Subscription` (with `{at most one PENDING or CONFIRMED}` note), aligned `domain-model.pu` to `"0..*"`, and regenerated `domain-model.pdf` + `domain-model.png`.

- [x] **6. [Medium] `DeliveryAttempt -> MessageTemplate` nullability (`0..1` vs `1`) & `templateVersion` mismatch** *(resolved in `410d810`)*
  - **Location:** `doc/src/structure-diagrams/class-diagram.pu:506,510,1771` vs `doc/src/data-design/er-diagram.pu:352-361,380,746`
  - **Conflict:** `class-diagram.pu` had `"0..1 template"` vs mandatory `queue(..., template)` and `*template_id [FK]` in ER; `delivery_attempts` lacked `template_version` and `message_templates` lacked `UNIQUE(template_type, language, version)`.
  - **Fix applied:** Changed `class-diagram.pu` to `"1 template"`, added `*template_version : INT` to `delivery_attempts`, and added `UNIQUE(template_type, language, version)` + immutability note on `message_templates`.

- [x] **7. [Medium] `ReportOutput.retainedUntil` nullability mismatch** *(resolved in `410d810`)*
  - **Location:** `doc/src/structure-diagrams/class-diagram.pu:1015` vs `doc/src/data-design/er-diagram.pu:652`
  - **Conflict:** `class-diagram.pu` declared mandatory `- retainedUntil: Date` while `er-diagram.pu` defined nullable `retained_until : DATE`.
  - **Fix applied:** Updated `class-diagram.pu` to `- retainedUntil: Date [0..1]`.

- [x] **8. [Medium] `AccountingPeriod` closing metadata (`closedAt` / `closedBy`) + `V2 -> V4` cross-view ripple** *(resolved in `410d810`, `59ca4c1`)*
  - **Location:** `doc/src/data-design/er-diagram.pu:261,267,787` vs `doc/src/structure-diagrams/class-diagram.pu:422-432,698`, `class-diagram-traceability.md:59`, `class-diagram-view-map.pu:56-74`
  - **Conflict:** `er-diagram.pu` stored `closed_by_user_id` & `closed_at` while `AccountingPeriod` in `class-diagram.pu` lacked `closedAt`, `closedBy -> User`, and params on `close(...)`.
  - **Fix applied:** Added `- closedAt: DateTime [0..1]`, `AccountingPeriod "0..*" --> "0..1 closedBy" User`, `closedBy: User, closedAt: DateTime` on `close(...)`, tagged `User` with `$invoicing`, updated `class-diagram-traceability.md:59` (`V2 -> V4`), and added `V2 --> V4 : User (closedBy)` in `class-diagram-view-map.pu`.

- [x] **9. [Low-Medium] Split combined `reconciliations` user FKs into two optional `|o..o{` edges** *(resolved in `410d810`)*
  - **Location:** `doc/src/data-design/er-diagram.pu:429-444,736-739`, `class-diagram.pu:1789-1790`, `sequence-reconcile-payment.pu:109`
  - **Conflict:** `reconciliations` had 4 `[FK]` columns vs 3 incoming edges because `:739` merged `allocates / reverses` (both user FKs are nullable for automatic reconciliation).
  - **Fix applied:** Split into `users |o..o{ reconciliations : "allocates"` AND `users |o..o{ reconciliations : "reverses"` (zero `||`), with conditional note requiring `allocated_by_user_id IS NOT NULL` when `automatic = false`.

- [x] **10. [Medium] `CustomerSubscriptionController.pauseSubscription` parameter nullability** *(resolved in `410d810`)*
  - **Location:** `doc/src/structure-diagrams/class-diagram.pu:168,181,1174`, `doc/src/requirements/requirements.md:348`, `doc/src/data-design/er-diagram.pu:157-164`
  - **Fix applied:** Updated `class-diagram.pu:1174` to `reactivationDate: Date [0..1]`.

- [x] **11. [Medium] Nullable payment reference for `UC-07` 4a missing-reference payments** *(resolved in `410d810`, width restored to `VARCHAR[150]` in Round 2)*
  - **Location:** `doc/src/structure-diagrams/class-diagram.pu:544,1532`, `doc/src/data-design/er-diagram.pu:449`, `doc/src/behavioral-diagrams/sequence-reconcile-payment.pu:95,159`, `UC-07.md:44-46`
  - **Fix applied:** Made `Payment.reference`, `TransactionEvidence.reference`, and `payments.reference` optional/nullable (keeping `VARCHAR[150]`) and guarded `sequence-reconcile-payment.pu:95` for `evidence.reference != null`.

#### B. Team Scope Consensus — Optional Physical ER Tables (**Option 2 Approved Unanimously**)

Both reviewers (`@Toosahic` and `@DenizUMA`) unanimously endorsed **Option 2 (Fiscal Core + Scope Note)** across the **7 candidate tables (6 rows)** below:

- [x] **Added `issued_snapshots` and `notification_preferences` to `er-diagram.pu`, and added explicit ER scope notes for the remaining 5 tables.** *(resolved in `410d810`, rebuilt in `59ca4c1`)*

| Candidate ER Table(s) (7 total) | Source in `class-diagram.pu` | Requirement | Option 2 Consensus Action (Implemented) |
| --- | --- | --- | --- |
| **`issued_snapshots`** | `Invoice "1" *--> "0..1 issuedSnapshot" IssuedSnapshot` (`:403-413,1754`) | **BR-06 / FR2.6 / UC-19 (Must)** | **ADDED to ER:** `*snapshot_id [PK]`, `*invoice_id [FK, UNIQUE]`, `*issuer_tax_data`, `*customer_tax_data`, `*line_data`, `*taxable_base`, `*tax_amount`, `*total`, `*currency`, `*issued_at`, `corrected_invoice_number` (`invoices \|\|--o\| issued_snapshots : "frozen as"`). |
| **`notification_preferences`** | `User.notificationPreferences: List<NotificationPreference>` (`:708,813-816`) | **FR7.1.2 (Should)** / V8 `StaffNotifier` | **ADDED to ER:** `*preference_id [PK]`, `*user_id [FK]`, `*event_type : VARCHAR[40]`, `*channel : VARCHAR[20]`, `UNIQUE(user_id, event_type)` (`users \|\|..o{ notification_preferences : "configures"`). |
| **`saved_views`** | `User.savedViews: List<SavedView>` (`:707,807-811`) | **FR8.3.3 (Must)** | **ER scope note added:** intentionally omitted from physical core ER schema (UI workspace preference persistence). |
| **`user_favourite_customers`** & **`user_recent_customers`** (2 tables) | `User --> 0..* favourites` & `0..10 recent` `Customer` (`:1809-1810`) | **FR8.3.4 (Must)** | **ER scope note added:** intentionally omitted from physical core ER schema (UI workspace shortcuts). |
| **`policy_holidays`** | `BillingPolicy.holidays: Set<Date>` (`:960`) | **FR3.2.5 / FR13 (Must) / NFR-07** | **ER scope note added:** intentionally omitted from physical core ER schema (modeled logically on `BillingPolicy.holidays`). |
| **`user_capabilities`** | `User.capabilities: Set<Capability>` (`:701`) | **FR6.2.3 / UC-03 / UC-12** | **ER scope note added:** derived from `users.role` defaults with optional per-user grant overrides modeled logically on `User.capabilities`. |

---

### 3.2 Architecture, Components, Class Dependencies, Sequences & NFR

- [x] **1. [High] V8 Design Pattern classes & dependencies in Architectural View + twin PR `#106` `WorkRepository` remnants** *(resolved in `410d810`, `59ca4c1`)*
  - **Fix applied:** Added dedicated **"Domain Events & Design Pattern Allocation (V8)"** subsection under `Workflow Services` in `component-allocation.md` (keeping `Module and port ownership` strictly controller-only); mapped V8 adaptees (`PaymentProviderApi`, `SmtpClient`, `WhatsAppCloudApi`) in Adapters table; dropped stale `WorkRepository` from `Payment Reconciliation`, `Billing Support`, and `CollectionsController`; added V8 Observer note in View 4b (without linking View 4a's `InvoiceRepository`); updated `architecture.md:50` to distinguish time-based (`INVOICE_OVERDUE_DAYS`) vs event-driven alerts.

- [x] **2. [High] `AlertRuleEvaluator` missing `InvoiceRepository` dependency + `PATTERN_FIGURES['observer']` export** *(resolved in `410d810`, `ff66453`, `59ca4c1`)*
  - **Fix applied:** Tagged `InvoiceRepository` with `$patterns`, added `AlertRuleEvaluator ..> InvoiceRepository : findOutstanding`, updated `class-diagram-view-map.pu` & `class-diagram-traceability.md`, added `'InvoiceRepository'` to `PATTERN_FIGURES['observer']` in `scripts/export-design-pdfs.py:102-104`, and regenerated `doc/src/img/pattern-observer.svg` + `doc/structure-diagrams/design-patterns.pdf` (verified `InvoiceRepository` visible).

- [x] **3. [High] `CommunicationService` missing on `AccessController` / `Daily Workspace` + internal `User` recipient contract (`sendToStaff`)** *(resolved in `410d810`, `59ca4c1`)*
  - **Fix applied:** Added `sendToStaff(...)` on `CommunicationService` (`class-diagram.pu`), added `AccessController ..> CommunicationService`, declared `StaffAdmin` and `Workspace` in View 3 of `component-diagram.pu` before adding `..> CommunicationService`, updated `component-allocation.md` & `design-patterns.md:249`, and synced exact `V6 -> V7` count (`49`) in `class-diagram-view-map.pu` & `class-diagram-traceability.md`.

- [x] **4. [High] `Cancellation` never persisted by `SubscriptionRepository`** *(resolved in `410d810`, `59ca4c1`)*
  - **Fix applied:** Added `+ saveCancellation(cancellation: Cancellation): Cancellation` to `SubscriptionRepository` and invoked it in `sequence-cancellation.pu:122,190` with balanced `activate`/`deactivate`.

- [x] **5. [High] Undeclared `document` variable passed to `attachOriginalDocument`** *(resolved in `410d810`, `59ca4c1`)*
  - **Fix applied:** Instantiated `document : InvoiceDocument` from `documentRef` before `attachOriginalDocument(document)` in `sequence-monthly-generation.pu`.

- [x] **6. [Low] `AutomationRun.recordItem` optional 4th argument convention** *(resolved in `410d810`, `59ca4c1`, `2308ecf`, `ac96387`)*
  - **Fix applied:** Updated `sequence-monthly-generation.pu:93, 117, 199` to `recordItem(ref, "delivery", CREATED, null)` (with explicit failure details `attempt.failureReason`, `docError`, `storageError`, `pdfError` on `L98, 106, 122, 204, 216, 228`).

- [x] **7. [High] `openWorkItem` parameter type mismatch (`WorkTask` vs `WorkItem`)** *(resolved in `410d810`, `59ca4c1`)*
  - **Fix applied:** Renamed argument in `else Pending intake task` branch of `sequence-cancellation.pu:133` to `workItem` (`WorkItem` of kind `ASSIGNED_TASK`).

- [x] **8. [Medium] Unconditional `Inv.markSent()` guard using `receipt.status` (+ `linkCorrection` param drift)** *(resolved in `410d810`, `59ca4c1`)*
  - **Fix applied:** Wrapped `Inv.markSent()` in `opt receipt.status in {SENT, DELIVERED}` in `sequence-issue-invoice.pu:281` (without stray `[` brackets so PlantUML renders the full guard cleanly), and updated `Invoice.linkCorrection(correction: Invoice, now: DateTime)` in `class-diagram.pu`.

- [x] **9. [Medium] Incomplete V8 anchor documentation** *(resolved in `410d810`, `59ca4c1`)*
  - **Fix applied:** Added `UserRepository`, `InvoiceRepository`, and `InvoiceStatus` to `class-diagram-traceability.md` §2.1 (`:50`) and tightened the `class-diagram.pu:92` caption.

- [x] **10. [High] Undeclared/mistyped `messages` arg (`sequence-monthly-generation.pu:95`) & staged recovery branches (`UC-06` 4b/4c, `UC-19` 9a–11a)** *(resolved in `410d810`, `59ca4c1`; Round 2 `2308ecf` & Round 3 `ac96387`)*
  - **Fix applied:** Replaced undeclared `messages` with `join(validation.messages)`; persisted `InvRepo.save(invoice)` right after `Inv.issue(series, now)` (before PDF/storage, then again after `attachOriginalDocument` for `DocumentStage.PRESERVED`) in **both** `sequence-monthly-generation.pu` and `sequence-issue-invoice.pu` (`UC-19 9a-10a`); gated `Storage.store(content)` strictly inside `alt PDF rendered` (`alt PDF stored` / `else storage failed` / `else PDF render failed`) in `sequence-monthly-generation.pu`; bound `attempt` from `sendInvoice(ctx, invoice)` (`attempt.status != FAILED` / `attempt.failureReason`) and `docError`/`storageError`/`pdfError` (eliminating undeclared `reason`); clarified Branch 3 of existing-invoice `alt` to `already preserved, no attempt or last attempt FAILED` (avoiding resend while `QUEUED`); and traced `InvoicingController.resumeDocumentStage` (`UC-06`, `UC-19`) and `InvoicingController.sendInvoice` (`UC-06`) in `class-diagram-traceability.md:136, 149`.

- [x] **11. [Medium] Omitted secondary V6 repository dependencies with functional/audit impact** *(resolved in `410d810`, `59ca4c1`)*
  - **Fix applied:** Added `AccessController ..> CustomerRepository, WorkRepository` and `ApprovalController ..> ConfigurationRepository, AuditRepository` in `class-diagram.pu`, mirrored in `component-allocation.md` and `component-diagram.pu` (View 4a & View 4b).

- [x] **12. [Medium] `NFR-06` recurring idempotency unit (`doc/src/requirements/requirements.md:498`)** *(resolved in `410d810`)*
  - **Fix applied:** Clarified `requirements.md:498` (`NFR-06`) to *"for the same subscription and billing period"*.

---

### 3.3 UI Design, Navigation, Wireframes, Policy Alignment & README

- [x] **1. [High] Swapped / mis-cited FR sub-numbers vs `doc/src/requirements/requirements.md`** *(resolved in `b8697a3`, `59ca4c1`)*
  - **Fix applied:** Corrected all FR sub-number mismatches across `ui-design.md`, `navigation-model.pu`, and the 6 affected HTML wireframes (`ui-02`, `ui-03`, `ui-05`, `ui-08`, `ui-13-m`, `ui-16`); re-rendered all 6 wireframes, 4 nav PNGs, `ui-design.pdf` (39p, 0 widow spills), and `user-manual.pdf` (21p).

- [x] **2. [High] `SH-4` idle-warning CTA label mismatch (`Stay signed in` vs `Extend session`)** *(resolved in `b8697a3`, `59ca4c1`)*
  - **Fix applied:** Replaced all 4 occurrences in `ui-design.md:584,595,651,676` and `navigation-model.pu:90,225` with **`Stay signed in`** (`0` leftover `Extend session` repo-wide), and re-rendered `Nav-0`/`Nav-1a` PNGs + `ui-design.pdf`.

- [x] **3. [High] `Nav-0` vs `Nav-1b` direct CSV import entry mismatch (`UI-01 -> UI-05.a`)** *(resolved in `b8697a3`, `59ca4c1`)*
  - **Fix applied:** Added `UI_01 --> UI_05_a : Import CSV\n[IMPORT_CUSTOMERS]` in `Nav-1b` (`262` nav edges total) and re-rendered `ui-nav-customers.png` + `ui-design.pdf`.

- [x] **4. [Medium] UI policy alignment clarifications (`UI-12` review date & `FR11.1.1` self-approval)** *(resolved in `b8697a3`, `59ca4c1`)*
  - **Fix applied:** Clarified `ui-design.md:430` (review date mandatory when pausing reminders per `UC-16`) and `ui-design.md:451,659` (`approver != requester` alignment with `FR11.1.1` / `selfApprovalThreshold`).

- [x] **5. [Medium] Stale `README.md` issue statuses, script summaries & section link** *(resolved in `b8697a3`)*
  - **Fix applied:** Updated `README.md:52,68,85,86,89,90,116` (`user-manual.md`, full `export-design-pdfs.py` PDF list, `#83`/`#84`/`#96`/`#97` statuses, `Section 4`).

- [x] **6. [Low-Medium] Stale `#97` status sentence in `ui-design.md` §8.2** *(resolved in `b8697a3`, `59ca4c1`)*
  - **Fix applied:** Updated `ui-design.md:730` to reflect PR `#107` completion.

---

### 3.4 Validator & Script Hardening (Issue `#84` Bullet 3 — Prioritized)

#### A. Required to Close `#84`

- [x] **1. `scripts/check-design-consistency.py` (ER, Sequence & V8/Component core checks)** *(resolved in `ff66453`; tightened in `2308ecf` & `ac96387` with `9/9` mutation tests caught)*
  - Updated header for `#84`; replaced ER no-op with full ER validator (declared endpoints, `[FK]`/`[PK, FK]`/`[FK, UNIQUE]` edge counts, single-column parent-PK suffix matching rejecting both wrong single-PK and composite-PK parents, Crow's Foot `||`/`|o` optionality vs `*` nullability, bidirectional `1`/`0..1` child cardinality <-> single-column `[FK, UNIQUE]` / sole `[PK, FK]` check, quoted enum literals, core persisted classes + Option 2 scope allowlist, `issued_snapshots`, `notification_preferences`, `notifications.channel`); added branch-aware sequence `activate`/`deactivate`, participant stereotypes, undeclared-alias rejection, and `DomainEventPublisher`/cross-controller/`Scheduler` checks; added reverse `Application contracts` check, mandatory V8 allocation section + allowed architectural component names (`Workflow Services`, `Business Model (Domain)`, `Provider Adapters (Infrastructure)`) + Observer class/port cross-check in `component-allocation.md`, indented/directional `..|>` regex, and alias-collision checks.
  - **Mutation suite verified (`9/9` exit `1`, clean tree exit `0`):** (1) wrong-parent FK (`customers ||--o| issued_snapshots`), (2) crow's-foot many on `[FK, UNIQUE]` (`invoices ||--o{ issued_snapshots`), (3) deleted V8 allocation section, (4) missing V8 Observer port (`InvoiceRepository` on `AlertRuleEvaluator`), (5) FK nullability mismatch (`users ||..o{ audit_entries`), (6) unbalanced sequence activation (dropped `deactivate InvRepo`), (7) composite-PK wrong parent (`customer_contacts ||..o{ subscriptions`), (8) dropped `[UNIQUE]` on 1:1 FK (`invoice_documents.invoice_id`), (9) invalid V8 component name (`InvalidModule` in `component-allocation.md:76`).

- [x] **2. `scripts/validate-class-diagram.cjs` (`#80` stereotypes, member/edge hygiene & V8 invariants)** *(resolved in `ff66453`, native Node `v24.24.0` verified `0 errors` on `2308ecf` + `344` refs verified at `ac96387`)*
  - Enforced `#80` stereotype allowlist; failed on malformed members/duplicate ops-attrs and strict `UPPER_SNAKE_CASE` enums; validated `--|>`, `(A, B) .. C`, unquoted associations, and reverse arrows; extended layering check to attributes, associations, and `..>`; required `modularViews.length >= 8`, validated secondary anchor tags & `hide <X> methods`; added `ApprovalSubject`, all 7 service ports, V8 invariants, `design-patterns.md` `Class.op` citations, and `pattern-*.svg` existence checks.

- [x] **3. `scripts/export-design-pdfs.py` (Observer SVG, import cleanup, ER & Domain Model export)** *(resolved in `ff66453`, `py_compile` & `--help` verified)*
  - Added `'InvoiceRepository'` to `PATTERN_FIGURES['observer']`; removed unused `import re` and duplicate `ElementTree` import (`L208` updated to `ET.parse`); added `er-diagram.pdf`/`er-diagram.png` and `domain-model.pdf`/`domain-model.png` export targets.

- [x] **4. Low-effort supporting script fixes (`validate-use-cases.cjs`, `render-navigation-model.cjs`)** *(resolved in `ff66453`)*
  - Fixed `uc.extensions` read-before-assignment, guarded `section()` `indexOf === -1`, made `notes/delivery2-use-case-handoff.md` optional if absent; quoted Windows `tmpDir`/`tmpPu` under `useShell`.

#### B. Post-`#84` Hardening Backlog (Non-Blocking for Dec 15)

- `scripts/check-design-consistency.py`: validate `Entry contracts` columns 2 & 3 (`L180`), boundary-component edge op labels (`L245`), reverse (`class -> component`) cross-controller deps (`L256-265`), guarded/assignment/nested calls, parameter-typed `>=2`-char enum matching (`L109-111`), and strict optional-arg rules (`L26-27`).
- `scripts/validate-class-diagram.cjs`: verify `remove`/`restore`/`!if` view block parity; verify adapter interface signature matching beyond realization/adaptee links (`L351-359`).
- `scripts/validate-use-cases.cjs`: cross-check `use-case-diagram.pu` against `UC-01..UC-22` (`L193`).
- `scripts/validate-ui-traceability.cjs`: validate `#fragment` heading anchors (`L87`); scan `UC-*.md` dynamically (`L51-52`); add a lightweight validator for `doc/src/user-manual/user-manual.md`.
- `scripts/render-wireframes.cjs`: document Node `>= 22` requirement (`L49`), assert `metrics.docOverflow` (`L163, L171`), and harden CDP port retry / temp-dir cleanup (`L115, L191-192`).

---

### 3.5 Artifact Regeneration Matrix (`Source -> Exported PNG/SVG/PDF -> Script/Tool`)

All affected deliverables were regenerated and visually spot-checked through **`ac96387`** (initial full rebuild in `59ca4c1`, ER + monthly sequence rebuild in `2308ecf`, `UC-19` sequences + traceability PDF rebuild in `ac96387`):

| Source File(s) Edited | Exported PNG / SVG / PDF Deliverable(s) | Regeneration Script / Tool | Status (`ac96387`, Héctor) | 2nd Reviewer |
| --- | --- | --- | :---: | :---: |
| `doc/src/data-design/er-diagram.pu` | `doc/src/img/er-diagram.png`, `doc/data-design/er-diagram.pdf` (1p) | `python scripts/export-design-pdfs.py` | `[x]` | `[ ]` |
| `doc/src/structure-diagrams/domain-model.pu` | `doc/src/img/domain-model.png`, `doc/structure-diagrams/domain-model.pdf` (1p) | `python scripts/export-design-pdfs.py` | `[x]` | `[ ]` |
| `doc/src/structure-diagrams/class-diagram.pu`, `class-diagram-view-map.pu` | `doc/src/img/class-diagram*.png` (10), `doc/src/img/pattern-*.svg` (4), `doc/structure-diagrams/class-diagram.pdf` (10p) | `python scripts/export-design-pdfs.py` (`-DRASTER=1` overview) | `[x]` | `[ ]` |
| `doc/src/structure-diagrams/class-diagram-traceability.md` | `doc/structure-diagrams/class-diagram-traceability.pdf` (13p, rebuilt in `ac96387`) | `python scripts/export-design-pdfs.py` | `[x]` | `[ ]` |
| `doc/src/structure-diagrams/design-patterns.md` (+ `pattern-observer.svg`) | `doc/structure-diagrams/design-patterns.pdf` (13p) | `python scripts/export-design-pdfs.py` | `[x]` | `[ ]` |
| `doc/src/architectural-view/architecture.md`, `component-allocation.md` | `doc/architectural-view/architecture.pdf` (7p) | `python scripts/export-design-pdfs.py` | `[x]` | `[ ]` |
| `doc/src/architectural-view/component-diagram.pu` | `doc/src/img/component-*.png` (7), `doc/architectural-view/component-diagram.pdf` (7p) | `python scripts/export-design-pdfs.py` | `[x]` | `[ ]` |
| `doc/src/behavioral-diagrams/sequence-*.pu` | `doc/src/img/sequence-*.png/.svg` (8), `doc/behavioral-diagrams/sequence-diagrams.pdf` (5p, rebuilt in `ac96387`) | `python scripts/export-design-pdfs.py` | `[x]` | `[ ]` |
| `doc/src/ui-design/wireframes/ui-{02,03,05,08,13-m,16}.html` | `doc/src/img/ui-*.png` (6 @2x, 0 overflow on `ui-13-m`) | `node scripts/render-wireframes.cjs` | `[x]` | `[ ]` |
| `doc/src/ui-design/navigation-model.pu` | `doc/src/img/ui-nav*.png` (4 updated views) | `node scripts/render-navigation-model.cjs` | `[x]` | `[ ]` |
| `doc/src/ui-design/ui-design.md` (+ `ui-*.png`, `ui-nav*.png`) | `doc/ui-design/ui-design.pdf` (39p, 0 widow spills) | `node scripts/export-ui-pdf.cjs` | `[x]` | `[ ]` |
| `doc/src/user-manual/user-manual.md` (+ embedded `ui-*.png`) | `doc/user-manual/user-manual.pdf` (21p) | `python scripts/export-design-pdfs.py` | `[x]` | `[ ]` |

---

## 4. Explicitly Deferred to Issue `#87` & Minor Polish Backlog

### 4.1 Explicitly Deferred to Issue `#87` (Submission 1 PDFs)

Per team consensus, the two genuinely stale pre-Sprint-3 Submission 1 PDFs below are **out of scope for `#84`** and deferred to Issue `#87` (final Submission 3 packaging):

1. **`doc/behavioral-diagrams/use-case-specification.pdf`** — Last content commit `390b72c` (2026-10-20; moved in `640e320`); 18-UC "Turbine" S1 PDF, missing `UC-19`–`UC-22`.
2. **`doc/requirements/requirements.pdf`** — Last content commit `6c595e0` (2026-10-20); predates Sprint 3 MoSCoW priorities and the "Turbine -> TurbineH" rename.

> **Verified current (not stale):** `doc/behavioral-diagrams/use-case-diagram.pdf` (`afc6321`) was confirmed via `ToUnicode` / `pdftotext` inspection by both `@Toosahic` and `@DenizUMA` to already use `TurbineH` / `TURBINEH` on all 7 pages and contain all 22 use cases (`UC-01`–`UC-22`), matching `doc/src/behavioral-diagrams/use-case-diagram.pu` byte-for-byte. Only a routine visual spot-check remains in `#87`.

### 4.2 Non-Blocking Minor Polish Backlog

*(Note: `component-diagram.pu:63` `: onTick`, `design-patterns.md:59-60,82-89,287`, `er-diagram.pu:2,732`, and `class-diagram-traceability.md:120` were already resolved opportunistically in `410d810`.)*

- **ER & Data polish:** Explicit SQL `CHECK (...)` lists for the 40 mapped enums; explicit currency column on `billing_policies:592-594` + currency note on `annual_reviews:184,189-190`; minor attribute/notation asymmetries (`attachments.file_name`, `DocumentRef.checksum`, stateless `DownloadLink` note, `billing_policies` `UNIQUE(version)`).
- **Class, Component, Sequence & Use Case polish:**
  - `SystemTimer` fill `#E2E2E2` (`class-diagram.pu:1302`); remaining secondary V6 repo/controller deps (`Scheduler -> ConfigurationRepository, AutomationRunRepository`; `CollectionsController`/`ReportingOperationsController`/`CustomerSubscriptionController -> AutomationRunRepository`; `CustomerSubscriptionController -> ApprovalRepository` / `ApprovalController`).
  - Sequence brevity/styling nits (`sequence-issue-invoice.pu`, `sequence-monthly-generation.pu`, `sequence-cancellation.pu`, `sequence-reconcile-payment.pu`, stale S2 headers); pre-existing `sequence-monthly-generation.pu` simplifications (`RunRepo.save(run)` shown only after `finish(now)` and no explicit `UC-06 4a` issuance-failure branch, pre-existing since `6af97d1`); `class-diagram-view-map.pu:61,63` role summary.
  - Use case supporting-actor wording nits: `UC-09.md:7` & `UC-13.md:8` list `Supporting Actors: None` despite `CommunicationService` usage; `UC-19.md:8` uses `CommunicationService` indirectly via `UC-20`.
- **UI & User Manual polish:** Verbatim §8.2 labels in `navigation-model.pu` (`8/15` abbreviated); sidebar `Billing issues` vs `Issues`; explicit mobile/sub-view callouts & backticking remaining 6/24 paraphrased capabilities in `user-manual.md`; `ui-18b-restore-wizard.html` post-failure exits; `ui-10-invoice-record.html:69` `Delivery:` vs `Last delivery`.
- **Script polish:** `PATTERN_FIGURES` note-text coupling in `scripts/export-design-pdfs.py:97-109,159-166`; `mdToHtml` syntax limits in `scripts/export-ui-pdf.cjs:86-229`.
