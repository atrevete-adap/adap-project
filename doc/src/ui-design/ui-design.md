# TurbineH — Graphical User Interface Design, Wireframes & Navigation Model

> **Course:** Application Analysis and Design (ADAP — Grado en Ingeniería Informática, UMA)  
> **Team:** Atrévete · **Submission:** Submission 3 — User Interface Design, Design Patterns, and Documentation  
> **Scope:** Mid-fidelity annotated graphical user interface wireframes (`#94`) and UML navigation modeling diagrams (`#95`) traced bidirectionally to all 22 use cases (`UC-01` to `UC-22`), functional/non-functional requirements (`requirements.md`), and domain enumerations (`class-diagram.pu`).  
> **Editable sources:** [`wireframes/`](wireframes/wireframe.css) (25 self-contained HTML files sharing a single stylesheet) · [`navigation-model.pu`](navigation-model.pu) (single-source PlantUML navigation model: Overview + Views N1a, N1b, N2a, N2b, N3) · **Exported figures:** `doc/src/img/ui-*.png` · **Render nav PNGs:** `node scripts/render-navigation-model.cjs` · **Traceability & graph check:** `node scripts/validate-ui-traceability.cjs`

> **Design-time verification note:** Consistent with `README.md` and `use-cases/README.md`, these wireframes specify the expected user interface and interaction rules of an unimplemented design. Any automated check run on the static HTML wireframes (such as zero horizontal overflow at `360×800`) is an indicative design-time verification only; formal `NFR-01` timed user acceptance testing and `NFR-02` WCAG 2.1 AA audits belong to the future implementation phase.

**Role & Standard Abbreviations:** `OU` = Operational User · `AD` = Administrator · `SA` = Super Administrator · `N1–N10` = Jakob Nielsen's 10 Usability Heuristics · `WCAG x.y.z` = WCAG 2.1 Success Criterion (Level AA unless noted).

---

## 1. Eight Contract-Grounded Design Principles & Visual Legend

Every structural and interaction choice in TurbineH's UI derives directly from our own requirements and use case contracts rather than generic visual styling.

| # | Design Principle | Contract & Design Source |
| :--- | :--- | :--- |
| **P1** | **Separate contract stages mean separate UI stages.** Draft creation (`UI-08`), final issuance (`UI-09`), and delivery/resend (`UI-10`) are distinct screens. The same separation holds for read-only audit inspection (`UI-17`) vs. backup/restore (`UI-18`), cancellation intake vs. explicit confirmation (`UI-06.d`), and approval request vs. decision (`UI-13`). | `use-cases/README.md` §1; `UC-14` 6a/6b; `UC-10` 1a |
| **P2** | **Friction scales with irreversibility.** Level `L0` reversible edits (save draft, mark notification read) require no modal confirmation. Level `L1` bulk/state changes show an inline consequence preview + Confirm. Level `L2` legal/financial commits (issue invoice, close period, confirm cancellation) use a dedicated gate with checklist and consequences. Level `L3` system-wide restoration (`UI-18.b`) requires typing the exact target name. | `FR14.2.2`, `FR14.2.4`; `UC-22` step 4 |
| **P3** | **Automation is configured and observed, never manually triggered.** There is no "Run now" button for monthly invoicing (`UC-06`), payment reminders (`UC-08`), or scheduled payment queries (`UC-07`). The sole manual execution path authorised by the contracts is on-demand backup creation by a Super Administrator (`UC-21` 1a). | `use-cases/README.md` §1; `UC-06`/`UC-08` (no primary actor) |
| **P4** | **Capability-driven UI visibility.** Navigation items whose capability is absent are hidden. In-context actions that are temporarily blocked (e.g., self-approval or missing `PAUSE_FOLLOW_UP`) appear disabled with an explicit explanation. The server enforces every capability independently. | `FR6.2.5`; `Capability` enum in `class-diagram.pu` |
| **P5** | **One vocabulary across all artifacts.** Status chips and filter options mirror the class-diagram enumerations (`CustomerStatus`, `SubscriptionStatus`, `InvoiceStatus`, `DocumentStage`, `DeliveryStatus`, `PaymentStatus`, `ReminderStatus`, `IssueStatus`, `ApprovalStatus`, `PeriodStatus`, `RunStatus`, `BackupStatus`) in plain English. | `doc/src/structure-diagrams/class-diagram.pu` |
| **P6** | **Amber warns; red blocks.** Non-blocking alerts (amount deviation >50%, duplicate tax ID, outstanding debt at cancellation `C4`) render in amber and allow proceeding. Hard contract violations (missing tax data, closed period, unapproved threshold) render in red and disable submission with a direct remediation link. | `FR2.5.1` vs `FR2.5.2`; `FR1.8`; `C4` |
| **P7** | **An error is never rendered as zero or complete.** If obligations cannot be queried (`UC-10` 4a / `UC-11`) or a report export fails (`UC-12` 7b), the interface displays a blocking error—never `0 €` and never a partial file labelled complete. | `UC-11` minimal guarantee; `UC-12` 7b; `UC-14` 5b |
| **P8** | **Reflow instead of horizontal scroll at 360 px.** On mobile (`360×800`), data tables reflow into stacked cards/rows, drawers become full-screen sheets, and primary decision bars stick to the bottom of the viewport. | `NFR-02`; `WCAG 1.4.10` Reflow |

### 1.1 Mid-Fidelity Visual & Annotation Legend

- **Grayscale mid-fidelity layout:** Surfaces, typography, borders, and logo placeholders (`[X]`) stay strictly neutral grayscale so reviewers evaluate information architecture, rules, and usability rather than brand aesthetics. Sample data intentionally mixes Spanish (`B12345678`) and international (`DE298451209`, `US-94-3829104`) tax IDs and separates `EUR` and `USD` amounts.
- **Semantic status chips (WCAG 1.4.1 — never colour alone):** Every chip pairs colour + geometric/text icon + label so screens remain unambiguous when printed in monochrome (contrast ≥ 4.5:1 for text, ≥ 3:1 for UI components):
  - **Gray (`○`)**: Draft, Queued, Scheduled, Locked
  - **Blue (`●`)**: Issued, Sent, Processing, Open, Pending activation
  - **Green (`✓`)**: Paid, Allocated, Delivered, Valid, Approved, Preserved, Active
  - **Amber (`⚠` / `⏳` / `⏸`)**: Pending approval, Discrepancy, Disputed, Paused, Completed with errors, Non-blocking warnings
  - **Red (`✕` / `!` / `⊘`)**: Overdue, Failed, Rejected, Invalid, Blocked, Administratively blocked
  - **Slate (`🔒`)**: Uncollectible, Rectified, Cancelled, Inactive, Closed, Read-only
- **Magenta annotation layer (never used by any status):**
  - Top-left screen ID strip (`UI-09`), solid magenta `UC-xx` pills, dashed magenta `FRx.y` pills.
  - Numbered circular callouts (`①`, `②`, …) linking each visual region to the callout table below its figure.
  - Uppercase region tags (`HEADER`, `WORK QUEUE`, `CONFIRMATION GATE`) and dashed guardrail callout boxes highlighting deliberate omissions.
  - Bottom **State Insets** panel showing alternative, error, empty, and confirmation states tied to their exact UC extension numbers.

---

## 2. Screen Inventory & Structural Rationale

**Identifier convention (shared with `#95` Navigation Model and `#97` User Manual):**
- `UI-nn` — top-level page/route (19 pages: `UI-00` to `UI-18`).
- `UI-nn.x` — nested sub-view (tab, drawer, modal gate, or wizard step) carrying a distinct UC step; high-stakes gates (`UI-05.c`, `UI-06.d`, `UI-14.e`, `UI-18.b`) receive dedicated full-page captures.
- `UI-nn-M` — `360×800` responsive mobile capture (`UI-01-M`, `UI-13-M`).
- `SH-n` — global shell component (`SH-1`–`SH-5`).

| ID | Screen & Sub-Views | Kind | Default Roles | Associated UCs | Wireframe Capture |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `UI-00` | Sign in & password recovery (`.a` request, `.b` neutral confirmation, `.c` set password) | Standalone page | All staff | `UC-01` | [`ui-00-sign-in.html`](wireframes/ui-00-sign-in.html) |
| `UI-01` | Daily workspace & notifications (`.a` preferences, `.b` alert rules) | Landing page | All (`.b` AD/SA) | `UC-09`, `UC-01`, `UC-10` | [`ui-01-workspace.html`](wireframes/ui-01-workspace.html) |
| `UI-02` | Customer directory (`.a` bulk-action gate) | Page | OU (assigned), AD/SA | `UC-02`, `UC-09` | [`ui-02-customer-directory.html`](wireframes/ui-02-customer-directory.html) |
| `UI-03` | Customer form, new/edit (`.a` duplicate panel, `.b` deactivation gate) | Page | OU, AD, SA | `UC-02` | [`ui-03-customer-form.html`](wireframes/ui-03-customer-form.html) |
| `UI-04` | Customer record, all-in-one hub (7 tabs, `.a` attachment upload) | Page | OU, AD, SA | `UC-02` (hub to `UC-04`/`05`/`10`/`16`) | [`ui-04-customer-record.html`](wireframes/ui-04-customer-record.html) |
| `UI-05` | Customer CSV import wizard (`.a` upload, `.b` map, `.c` preview, `.d` result) | Wizard page | AD, SA | `UC-02` (3a/3b) | [`ui-05-csv-import.html`](wireframes/ui-05-csv-import.html) · [`ui-05c-csv-preview.html`](wireframes/ui-05c-csv-preview.html) |
| `UI-06` | Subscription & annual review (`.a` exception, `.b` pause, `.c` review, `.d` cancellation) | Page + drawer | OU; `.c`/`.d` AD/SA | `UC-04`, `UC-10`, `UC-11`, `UC-17` | [`ui-06-subscription.html`](wireframes/ui-06-subscription.html) · [`ui-06d-cancellation-drawer.html`](wireframes/ui-06d-cancellation-drawer.html) |
| `UI-07` | Invoices list | Page | OU, AD, SA | `UC-05`, `UC-06`, `UC-09`, `UC-19`, `UC-20` | [`ui-07-invoices.html`](wireframes/ui-07-invoices.html) |
| `UI-08` | Invoice composer: draft mode & corrective mode (`.a` delete draft) | Page | OU/AD; corrective AD/SA | `UC-05`, `UC-15` | [`ui-08-invoice-composer.html`](wireframes/ui-08-invoice-composer.html) |
| `UI-09` | Issue gate: final preview & legal confirmation | L2 gate page | OU/AD/SA (`ISSUE_INVOICES`) | `UC-19`, `UC-17` (4a) | [`ui-09-issue-gate.html`](wireframes/ui-09-issue-gate.html) |
| `UI-10` | Invoice record, issued read-only (`.a` resend dialog) | Page | OU, AD, SA | `UC-19`, `UC-20`, `UC-08`, `UC-07`, `UC-15`, `UC-16` | [`ui-10-invoice-record.html`](wireframes/ui-10-invoice-record.html) |
| `UI-11` | Payment reconciliation (`.a` allocation confirm, `.b` reversal dialog) | Page | `RECONCILE_PAYMENTS` | `UC-07`, `UC-16` (1b) | [`ui-11-reconciliation.html`](wireframes/ui-11-reconciliation.html) |
| `UI-12` | Billing & delivery issues (`.a` new-issue drawer with pause option) | Page | `MANAGE_ISSUES` | `UC-16`, `UC-08` (suppression) | [`ui-12-billing-issues.html`](wireframes/ui-12-billing-issues.html) |
| `UI-13` | Approvals (`.a` decision dialog, `.b` reassign/substitute) | Page | AD, SA; OU "My requests" | `UC-17` | [`ui-13-approvals.html`](wireframes/ui-13-approvals.html) |
| `UI-14` | Finance: dashboard (`.a`), drill-down (`.b`), reports (`.c`), periods (`.d`), close gate (`.e`) | Tabbed page + gate | By capability | `UC-12`, `UC-18` | [`ui-14-finance.html`](wireframes/ui-14-finance.html) · [`ui-14e-period-close-gate.html`](wireframes/ui-14e-period-close-gate.html) |
| `UI-15` | Staff & access (`.a` users, `.b` invite/role, `.c` assignments, `.d` delegations) | Tabbed page | AD; SA (privileged) | `UC-03` | [`ui-15-staff-access.html`](wireframes/ui-15-staff-access.html) |
| `UI-16` | Configuration & templates (`.a` policy change gate, `.b` ES/EN template editor) | Page | SA; `EDIT_TEMPLATES` | `UC-13`, `UC-06`, `UC-08`, `UC-21` | [`ui-16-configuration.html`](wireframes/ui-16-configuration.html) |
| `UI-17` | Audit & automation health (`.a` health, `.b` runs, `.c` audit trail, `.d` event drawer) | Read-only page | SA (`INSPECT_AUDIT`) | `UC-14` (+ `UC-06`/`07`/`08`/`11`/`21` observability) | [`ui-17-audit-health.html`](wireframes/ui-17-audit-health.html) |
| `UI-18` | Backup & recovery (`.a` manual backup gate, `.b` 4-step L3 restore wizard) | Page + wizard | SA | `UC-21`, `UC-22` | [`ui-18-backup-recovery.html`](wireframes/ui-18-backup-recovery.html) · [`ui-18b-restore-wizard.html`](wireframes/ui-18b-restore-wizard.html) |
| `UI-01-M` | Daily workspace — `360×800` mobile reflow | Mobile variant | All staff | `UC-09`, `UC-01`, `UC-10` | [`ui-01-m-workspace-mobile.html`](wireframes/ui-01-m-workspace-mobile.html) |
| `UI-13-M` | Approval decision — `360×800` mobile reflow | Mobile variant | AD, SA | `UC-17` | [`ui-13-m-approval-mobile.html`](wireframes/ui-13-m-approval-mobile.html) |

**Why 19 top-level pages rather than 22:**
1. Three use cases have no human GUI actor (`UC-06` scheduled monthly billing, `UC-08` scheduled payment reminders, `UC-11` external API debt query); they are configured in `UI-16`, observed in `UI-17`, and reflected in `UI-06.d`/`UI-07`/`UI-10`/`UI-12`.
2. Every consolidation follows the contracts' own `<<include>>`/`<<extend>>` structure: `UC-15` includes `UC-05` and `UC-19` and therefore reuses `UI-08` (corrective mode) and `UI-09` (issue gate); annual review (`UC-04` 1c) and cancellation (`UC-10`) live on the subscription page (`UI-06`); accounting period closing (`UC-18`) sits beside the accounting packages it stabilises (`UI-14`).

**Global Shell Components (`SH-1`–`SH-5`):**
- `SH-1` Global search box (`/` shortcut across trading/legal name, tax ID, contact, email, invoice number — `FR8.3.1`).
- `SH-2` Notification bell with unread badge (`FR7.1`).
- `SH-3` Background jobs tray for asynchronous operations above 1,000 items (`FR14`, `FR8.7`).
- `SH-4` Session-expiry warning modal (`FR6.1.3`, `WCAG 2.2.1` — shown on `UI-00`).
- `SH-5` Access-denied `403` guard page (`FR6.2.5` — shown on `UI-14`).

---

## 3. Bidirectional Traceability Matrix (`UC-01`–`UC-22` ↔ `UI-00`–`UI-18`)

| Use Case | Primary UI | Supporting UI / Sub-Views & States | Contract Note |
| :--- | :--- | :--- | :--- |
| [`UC-01`](../behavioral-diagrams/use-cases/UC-01.md) Authenticate & manage session | `UI-00` | `UI-01` (landing step 6), user menu Sign out (6a), `SH-4` → `UI-00` session expired (6b/6c) | Generic non-disclosing error (`NFR-04`) |
| [`UC-02`](../behavioral-diagrams/use-cases/UC-02.md) Manage customers & contacts | `UI-03` | `UI-02` (directory, `.a` bulk gate 11b), `UI-04` (all-in-one record, timeline, 11a), `UI-05` + `UI-05.c` (CSV 3a/3b) | No auto-merge; logical deletion only |
| [`UC-03`](../behavioral-diagrams/use-cases/UC-03.md) Manage staff, roles & delegations | `UI-15` | `UI-15.a`–`.d`, `UI-04` header delegation chip | No privilege escalation; active users only |
| [`UC-04`](../behavioral-diagrams/use-cases/UC-04.md) Manage subscriptions & annual review | `UI-06` | `UI-06.a`/`.b`/`.c`, `UI-01` annual-review queue, `UI-13` My requests, `UI-10` prorated invoice | Explicit irreversible CTA label (8a) |
| [`UC-05`](../behavioral-diagrams/use-cases/UC-05.md) Create & edit invoice draft | `UI-08` | `UI-07` Drafts tab, `UI-01` draft item, `UI-08.a` delete draft | Draft never receives an invoice number |
| [`UC-06`](../behavioral-diagrams/use-cases/UC-06.md) Generate monthly recurring invoices | **None (automated)** | Config: `UI-16` · Monitor: `UI-17.a`/`.b` · Outputs: `UI-07` (`Auto · run 01/12`), `UI-10` · Failures: `UI-01` | No "Run now" button (`P3`); `FR14.3` auto-recovery |
| [`UC-07`](../behavioral-diagrams/use-cases/UC-07.md) Track & reconcile payments | `UI-11` | `UI-11.a`/`.b`, `UI-10` Payments panel, `UI-01` To reconcile, `UI-17.a` provider errors | No "Check now"; nothing pre-selected |
| [`UC-08`](../behavioral-diagrams/use-cases/UC-08.md) Send automated payment reminders | **None (automated)** | Config: `UI-16` · Results: `UI-10` Reminders (read-only) · Suppression: `UI-12.a` pause · Queue: `UI-17.a` · Alerts: `UI-01` | No "Send reminders now" (`P3`) |
| [`UC-09`](../behavioral-diagrams/use-cases/UC-09.md) Manage daily workspace & notifications | `UI-01` | `UI-01.a`/`.b`, `UI-01-M`, `UI-02`/`UI-07` filters & saved views, `SH-1`, favourites/recent | Reading a notification ≠ resolving debt (7a) |
| [`UC-10`](../behavioral-diagrams/use-cases/UC-10.md) Record & confirm cancellation | `UI-06.d` | `UI-01` API intake task (1a), `UI-04` More ▾ → Record cancellation, `UI-06` status chip | Debt (`C4`) does not block cancellation |
| [`UC-11`](../behavioral-diagrams/use-cases/UC-11.md) Query current customer obligations | **None (API / include)** | Internal include snapshot in `UI-06.d` (step 4); API errors & audit entries in `UI-17.a`/`.c` (`FR15.2`) | Failure disables confirm, never `0 €` (`P7`) |
| [`UC-12`](../behavioral-diagrams/use-cases/UC-12.md) View financial dashboard & export | `UI-14` | `UI-14.a`/`.b`/`.c`, `SH-3` (>1,000 items), `SH-5` (1a even for SA without capability), `UI-01` ready alert | Currencies never converted; no partial files |
| [`UC-13`](../behavioral-diagrams/use-cases/UC-13.md) Configure system rules & templates | `UI-16` | `UI-16.a` policy version gate, `UI-16.b` ES/EN template editor, links to `UI-17` | Prospective versions; issued invoices unchanged |
| [`UC-14`](../behavioral-diagrams/use-cases/UC-14.md) Inspect audit trail & operational health | `UI-17` | `UI-17.a`–`.d`, workflow handoff button to `UI-18` (6a/6b) | Strictly read-only; never starts a job |
| [`UC-15`](../behavioral-diagrams/use-cases/UC-15.md) Create & issue corrective invoice | `UI-08` (corrective) | Entry: `UI-10` Create corrective invoice (AD) · Gate: `UI-09` · Approval: `UI-13` (4a) · Linked docs: `UI-10` | Reuses `UI-08`/`UI-09` (`<<include>>`); no refund |
| [`UC-16`](../behavioral-diagrams/use-cases/UC-16.md) Manage billing & delivery issues | `UI-12` | `UI-12.a` (opened pre-filled from `UI-04`, `UI-10`, `UI-11`), internal notes/files on `UI-04`/`UI-10` | Internal only; pause requires `PAUSE_FOLLOW_UP` |
| [`UC-17`](../behavioral-diagrams/use-cases/UC-17.md) Review & decide approval requests | `UI-13` | `UI-13.a`/`.b`, `UI-13-M`, pending/rejected chips on `UI-06`, `UI-08`, `UI-09` | Separation of duties enforced (`4a`) |
| [`UC-18`](../behavioral-diagrams/use-cases/UC-18.md) Close or reopen accounting period | `UI-14.e` | `UI-14.d` periods list, closed-period red blocks in `UI-08` (corrective) & `UI-09` | Reopen requires `REOPEN_PERIODS` |
| [`UC-19`](../behavioral-diagrams/use-cases/UC-19.md) Issue invoice | `UI-09` | `UI-10` (result, 12a, 12b), `UI-07` | No predicted number; idempotent double-click safe |
| [`UC-20`](../behavioral-diagrams/use-cases/UC-20.md) Send or resend invoice | `UI-10` | `UI-10.a` resend dialog, auto-queued after `UI-09` step 11, failures in `UI-01`, queue in `UI-17.a`, bulk in `SH-3` | Same number & original PDF; never fabricates "Delivered" |
| [`UC-21`](../behavioral-diagrams/use-cases/UC-21.md) Create & verify backup | `UI-18` | `UI-18.a` manual backup gate (SA 1a), schedule policy in `UI-16`, status in `UI-17.a` | Only manual automation trigger allowed by contracts |
| [`UC-22`](../behavioral-diagrams/use-cases/UC-22.md) Restore system from backup | `UI-18.b` | Entered from `UI-18` valid rows or `UI-17` handoff | Level L3 typed confirmation; billing blocked until verified |

**Reverse check:** Every screen `UI-00` through `UI-18` (plus `UI-01-M` and `UI-13-M`) traces to at least one use case (`0` orphan screens), verified automatically by `scripts/validate-ui-traceability.cjs`.

---

## 4. Global Shell, Role Matrix, Responsive Breakpoints & NFR-01 Proof

### 4.1 Role & Capability Visibility Matrix (Default Holders — Actual Enforcement by `Capability` per P4)

| Area / Screens | Operational User (`OU`) | Administrator (`AD`) | Super Administrator (`SA`) |
| :--- | :--- | :--- | :--- |
| Home `UI-01` | Own portfolio | + Global inbox toggle, Alert rules (`.b`) | Same as AD |
| Customers `UI-02`/`03`/`04`/`06` | Assigned customers only | All customers | All customers |
| Import CSV `UI-05` | Hidden | `IMPORT_CUSTOMERS` | Yes |
| Invoices `UI-07`/`08`/`09`/`10` | `CREATE`/`ISSUE`/`SEND_INVOICES` if granted | Yes | Yes |
| Corrective mode (`UI-08`) | Hidden | `CORRECT_INVOICES` | Yes |
| Cancellation (`UI-06.d`) & Annual review decision (`UI-06.c`) | Read-only status / "review due" | `CANCEL_SUBSCRIPTIONS` / `DECIDE_ANNUAL_REVIEWS` | Yes |
| Reconciliation `UI-11` | `RECONCILE_PAYMENTS` (`.b` needs `REVERSE_RECONCILIATIONS`) | Yes | Yes |
| Issues `UI-12` | `MANAGE_ISSUES` (pause needs `PAUSE_FOLLOW_UP`) | + restricted admin-only notes | Yes |
| Approvals `UI-13` | "My requests" tab only | Decide up to threshold; reassign | Above threshold |
| Finance `UI-14` | Hidden (`FR6.2.4`) | `VIEW_FINANCIAL_REPORTS`; periods with `CLOSE_PERIODS` | **Only if granted `VIEW_FINANCIAL_REPORTS`** (`UC-12` 1a); `REOPEN_PERIODS` |
| Staff & access `UI-15` | Hidden | Assignments, delegations; accounts only if delegated (`FR6.3`) | Full access incl. privileged accounts |
| Configuration `UI-16` | Templates only if `EDIT_TEMPLATES` | Templates only if `EDIT_TEMPLATES` | `CONFIGURE_SYSTEM` |
| Audit `UI-17` & Backup `UI-18` | Hidden | Hidden | `INSPECT_AUDIT` / `CREATE_BACKUPS` / `RESTORE_BACKUPS` |

### 4.2 Responsive Breakpoints (`NFR-02`)

| Viewport Width | Navigation Shell | Content Layout |
| :--- | :--- | :--- |
| **Desktop (`≥ 1280 px`, incl. `1920×1080`)** | Expanded sidebar (`218–240 px`) + full top bar (`SH-1`/`2`/`3`) | Multi-column workspace, split list/detail views, side-by-side preview |
| **Tablet (`768–1279 px`, incl. `768×1024`)** | Collapsed `72 px` icon rail with tooltips & `aria-label` | Split views become list → detail; work queue in 2×4 grid |
| **Mobile (`< 768 px`, tested at `360×800`)** | `☰` drawer + 5-item bottom tab bar (`Home · Customers · Invoices · Approvals · More`) | Single-column card/row reflow (zero horizontal scroll, `WCAG 1.4.10`); sticky primary action bar (`≥ 44 px` touch height) |

### 4.3 `NFR-01` Navigation Click-Budget Proof (≤ 5 Navigation Clicks, ≤ 60 s Target)

UAT starting screen: **`UI-01` Daily workspace**. Per `NFR-01`, navigation clicks exclude field data entry.

**1. Standard customer registration — 2 navigation clicks (budget ≤ 5):**

| Click | Action | System Response |
| :---: | :--- | :--- |
| **1** | Click **`+ New customer`** in `UI-01` quick actions | Opens `UI-03` with Country & Working Currency pre-filled (`FR14.2.1`), 1 billing-contact block already expanded, and live "What will happen" summary visible (`FR14.2.2`). |
| — | *Type fields* (duplicate tax ID checks automatically on blur — 0 extra clicks) | Inline validation & duplicate status update live without blocking modal clicks. |
| **2** | Click **`Save customer`** (`UC-02` step 9) | Persists record and redirects to `UI-04` with confirmation toast. *(Starting from any other screen via top bar `+ New ▾ → New customer` takes 3 clicks.)* |

**2. Standard invoice issuance — 3 navigation clicks (budget ≤ 5):**

| Click | Action | System Response |
| :---: | :--- | :--- |
| **1** | Click **`+ New invoice`** in `UI-01` quick actions | Opens `UI-08` with currency, due date (agreed terms or `+5 days`), tax rate pre-filled and 1 empty line open. |
| — | *Select customer (recent-first combobox) & concept (catalogue autocomplete, `FR2.10`)* | Live totals & watermarked DRAFT preview update automatically; amber deviation warning never adds a click. |
| **2** | Click **`Save & continue to issue →`** (`UC-05` steps 8–9, 9c) | Saves unnumbered draft and opens `UI-09` Issue Gate. |
| **3** | Click **`Issue invoice`** (`UC-19` steps 8–12) | Assigns sequential number, preserves PDF, queues `UC-20` dispatch, opens `UI-10`. |

---

## 5. Screen-by-Screen Annotated Wireframes

Each wireframe page pairs its high-resolution annotated capture with a callout table, explicit alternative/error states tied to UC extensions, and usability/accessibility justifications (`Nielsen N1–N10`, `Don Norman`, `WCAG 2.1 AA`).

### UI-00 · Sign in & Password Recovery

- **Roles:** All internal staff (`OU`, `AD`, `SA`) · **Use Cases:** [`UC-01`](../behavioral-diagrams/use-cases/UC-01.md) · **Requirements:** `FR6.1.1`–`FR6.1.4`, `NFR-04`
- **Editable source:** [`wireframes/ui-00-sign-in.html`](wireframes/ui-00-sign-in.html)

![UI-00 Sign in and password recovery](../img/ui-00-sign-in.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| ① | Brand & access boundary | Explicitly states *"Internal staff only"*; **no sign-up or customer portal link** exists. | `FR6.1.1`, Out of Scope |
| ② | Sign-in form | Minimal 2-field form (`autocomplete="username"` corporate email + password with show/hide toggle). | `UC-01` steps 1–5 |
| ③ | Password recovery (`.a`/`.b`/`.c`) | `.a` requests email → `.b` displays neutral non-disclosing confirmation → `.c` sets new password from one-time link. | `UC-01` 1a, `FR6.1.2` |
| ④ | Live status region & `SH-4` | `aria-live="polite"` error banner; includes `SH-4` session-expiry warning triggered from any authenticated screen. | `UC-01` 2a–4a, 6b, `FR6.1.3` |

- **States:** Single generic failure message for invalid credentials, inactive account, or non-corporate domain (`UC-01` 2a/3a/3b/4a); temporary lockout (5 tries / 15 min) stays generic (`FR6.1.4`); session-expired banner (`6b`/`6c`); expired/used recovery link (`FR6.1.2`).
- **Usability & Accessibility Rationale:** Deliberate **trade-off of Nielsen N9 against security (`NFR-04`)** to prevent account enumeration, compensated with a constructive recovery next step. Minimalist layout (`N8`), password visibility affordance (Norman), `WCAG 1.3.5` (Input Purpose), `2.2.1` (Timing Adjustable via `SH-4`), `3.3.1`, `3.3.2`.

---

### UI-01 · Daily Workspace & Notifications

- **Roles:** All staff (`OU` portfolio scope; `AD`/`SA` + Global inbox & Alert rules `.b`) · **Use Cases:** [`UC-09`](../behavioral-diagrams/use-cases/UC-09.md), [`UC-01`](../behavioral-diagrams/use-cases/UC-01.md), [`UC-10`](../behavioral-diagrams/use-cases/UC-10.md) (1a) · **Requirements:** `FR7`, `FR7.1.1`–`FR7.1.2`, `FR7.2`, `FR8.2`, `FR8.3.3`–`FR8.3.4`, `FR4.3`
- **Editable source:** [`wireframes/ui-01-workspace.html`](wireframes/ui-01-workspace.html)

![UI-01 Daily workspace and notifications](../img/ui-01-workspace.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| ① | Global shell (`SH-1`/`2`/`3`) | Shared role-filtered sidebar, `/` search, `+ New ▾`, jobs tray, bell, role badge; UAT starting screen for `NFR-01`. | `UC-01` step 6, `NFR-01` |
| ② | Scope bar | Displays *"My portfolio · 42 customers"* plus `[Global inbox]` toggle for `AD`/`SA`. | `UC-09` 1a |
| ③ | Quick actions | `+ New customer` (2 clicks to save), `+ New invoice` (3 clicks to issue), `Import CSV` (`AD`/`SA`). | `NFR-01`, `UC-02`, `UC-05` |
| ④ | Work queue (7 cards) | Counts for Due soon, Overdue, To reconcile, Delivery problems, Approvals, Annual reviews, My tasks; direct deep links. | `UC-09` 5a–5f |
| ⑤ | Notifications & `.a`/`.b` | Priority icon + text, Unread/Read/Handled, `[Mark read]` / `[Mark handled]`; API cancellation intake task (`UC-10` 1a); `.a` channel prefs, `.b` closed-set alert rules. | `FR7.1.1`, `FR7.1.2`, `FR7.2`, `FR4.3` |
| ⑥ | Quick access | `★` Favourites, recently opened (up to 10), and saved views. | `UC-09` 2b, `FR8.3.3`, `FR8.3.4` |

- **States:** Empty queue (*"All caught up"*); portfolio access revoked (`UC-09` 4a/4b: toast + list refresh); reading an overdue alert keeps invoice status **Overdue** with explicit hint (*"Reading a notification doesn't resolve it"*, `UC-09` 7a / `FR7.1.1`).
- **Usability & Accessibility Rationale:** Live queue counts (`N1`), recognition over recall via favourites/recent (`N6`), saved views & `/` accelerator (`N7`), Norman mapping (card → filtered workflow), `WCAG 1.4.1`, `2.4.1`, `4.1.3`.

---

### UI-02 · Customer Directory

- **Roles:** `OU` (assigned customers only), `AD`/`SA` (all customers) · **Use Cases:** [`UC-02`](../behavioral-diagrams/use-cases/UC-02.md), [`UC-09`](../behavioral-diagrams/use-cases/UC-09.md) · **Requirements:** `FR8.3.1`–`FR8.3.4`, `FR8.4.1`, `FR14.1.1`, `FR14.1.2`
- **Editable source:** [`wireframes/ui-02-customer-directory.html`](wireframes/ui-02-customer-directory.html)

![UI-02 Customer directory](../img/ui-02-customer-directory.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| ① | Directory header | `+ New customer` and `Import CSV` (hidden for `OU` per `P4`). | `UC-02`, `P4` |
| ② | Live search | Matches trading name, legal name, international tax ID, or contact email. | `FR8.3.1` |
| ③ | Filter bar & saved views | Status (`CustomerStatus`), country, business area, tags, responsible, `[Saved views ▾]`, `[Save view]`. | `UC-09` 2/2a, `FR8.3.2`–`FR8.3.4` |
| ④ | Customer table | Mixes Spanish (`B12345678`) and international (`DE298451209`, `US-94-3829104`) tax IDs; exact `CustomerStatus` chips. | `FR1`, `P5` |
| ⑤ | Bulk bar & `.a` gate | `Export CSV`, `Change sector`, `Reassign` (`AD`). Never offers "Mark as paid" or "Merge customers". `.a` shows count + audit notice before commit; `>1,000` items move to `SH-3`. | `UC-02` 11b, `FR14.1.1`–`FR14.1.2` |

- **States:** `.a` bulk confirmation gate (`L1`) with per-item outcome breakdown (`✓ 35 · ✕ 2 out of scope`); no-results view with explicit OU scope hint; first-use empty CTA.
- **Usability & Accessibility Rationale:** Consistent list pattern (`N4`, shared with `UI-07`), count preview before bulk commit (`N5`), Norman per-item feedback, `WCAG 1.3.1`, `1.4.1`.

---

### UI-03 · Customer Form (New / Edit)

- **Roles:** `OU`, `AD`, `SA` (`MANAGE_CUSTOMERS`) · **Use Cases:** [`UC-02`](../behavioral-diagrams/use-cases/UC-02.md) · **Requirements:** `FR1`, `FR1.1.1`–`FR1.1.5`, `FR1.3.2`, `FR1.7`, `FR1.8`, `FR14.2.1`–`FR14.2.5`
- **Editable source:** [`wireframes/ui-03-customer-form.html`](wireframes/ui-03-customer-form.html)

![UI-03 Customer form new or edit](../img/ui-03-customer-form.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| ① | Header & autosave | Shows live autosave timestamp (*"auto-saves every 30 s"*) and required `*` vs recommended `◦` legend. | `FR14.2.3`, `UC-02` 5a |
| ② | Company & tax ID | Country-aware tax ID hint with **no Spanish-only mask**; country & currency pre-filled; live duplicate check on blur (0 clicks). | `FR1`, `FR1.7`, `FR1.8`, `FR14.2.1` |
| ③ | Contact persons | One billing-contact block expanded by default; supports linking existing contact (`FR1.1.2`), ES/EN language, explicit WhatsApp consent + number. | `FR1.1.2`, `FR1.1.5` |
| ④ | Status & `.b` deactivation | Edit mode only: shows `CustomerStatus` consequence preview (`8a`) and logical deactivation gate `.b` (`8b`, history & debt kept). | `UC-02` 8a/8b |
| ⑤ | "What will happen" panel | Sticky right summary verifying tax readiness, duplicate check, and billing contact eligibility before saving. | `FR14.2.2`, `UC-02` step 8 |
| ⑥ | Action bar | `[Cancel]` + `[Save customer]` (Click #2 of `NFR-01` registration flow). | `UC-02` step 9, `NFR-01` |

- **States:** `.a` amber duplicate tax ID panel (`6a`: Open / Reactivate / Continue as new — **never auto-merged**); top error summary preserving valid input (`5a`); optimistic concurrency conflict (`7a`); warning before removing the only billing contact (`8c`).
- **Usability & Accessibility Rationale:** Error prevention via blur duplicate check & required/recommended distinction (`N5`), defaults (`N6`), Norman constraint (no merge control exists), `WCAG 3.3.1`, `3.3.2`, `3.3.3`, `4.1.3`.

---

### UI-04 · Customer Record (All-in-One View)

- **Roles:** `OU` (assigned), `AD`/`SA` (all) · **Use Cases:** [`UC-02`](../behavioral-diagrams/use-cases/UC-02.md) (hub to `UC-04`, `UC-05`, `UC-10`, `UC-16`) · **Requirements:** `FR1.2`, `FR1.6.1`–`FR1.6.3`, `FR12.1`–`FR12.2`
- **Editable source:** [`wireframes/ui-04-customer-record.html`](wireframes/ui-04-customer-record.html)

![UI-04 Customer record all-in-one view](../img/ui-04-customer-record.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| ① | Record header | Status chip, tags, responsible staff member, temporary delegation chip (*"Delegated to L. Pérez until 20/12"*), `★` favourite toggle. | `UC-02` 11, `UC-03` |
| ② | Contextual actions | `[Edit]`, `[+ New invoice]`, `[Report issue]`, `[More ▾: Record cancellation (AD) · Deactivate]`. | Hub to `UC-05`/`10`/`16` |
| ③ | Per-currency balances | Separate EUR and USD outstanding/overdue cards — never converted or summed across currencies. | Out of Scope, `FR1.2` |
| ④ | 7 ARIA tabs | Overview · Contacts · Subscription · Invoices · Timeline · Issues · Notes & files. | `FR1.2` |
| ⑤ | Business timeline | Chronological business events with type and date-range filters. | `FR1.6.3` |
| ⑥ | Internal notes & files (`.a`) | Banner *"Internal — never sent to the customer"*; `🔒` admin-only notes; downloads re-check capability and use expiring links. | `FR12.1`, `FR12.2`, `UC-16` 4g |

- **States:** Inactive customer read-only banner (`UC-02` 11a); expired attachment download link with access re-check (`UC-16` 4g); empty Subscription tab with `[Set up subscription → UI-06]` CTA.
- **Usability & Accessibility Rationale:** Business-language timeline (`N2`), high visibility without clutter (Norman), ARIA tabs keyboard pattern & `WCAG 2.4.6`.

---

### UI-05 & UI-05.c · Customer CSV Import Wizard & Preview Gate

- **Roles:** `AD`, `SA` (`IMPORT_CUSTOMERS`) · **Use Cases:** [`UC-02`](../behavioral-diagrams/use-cases/UC-02.md) (3a/3b) · **Requirements:** `FR1.4`, `FR1.4.1`–`FR1.4.4`, `FR1.8`, `FR14`, `FR14.2.2`
- **Editable sources:** [`wireframes/ui-05-csv-import.html`](wireframes/ui-05-csv-import.html) · [`wireframes/ui-05c-csv-preview.html`](wireframes/ui-05c-csv-preview.html)

![UI-05 Customer CSV import wizard](../img/ui-05-csv-import.png)

![UI-05.c Customer CSV import preview and validate gate](../img/ui-05c-csv-preview.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| `UI-05` ① | `.a` Upload step | Drop zone, UTF-8 CSV limit notice, `[Download CSV template]`. | `FR1.4` |
| `UI-05` ② | `.b` Column mapping | Maps CSV columns to TurbineH fields; any unmapped required field blocks `Next`. | `FR1.4.1` |
| `UI-05` ③ | `.d` Result summary | Created / Updated / Rejected / Unprocessed counters + `[Download rejected rows CSV]`. | `FR1.4.4` |
| `UI-05.c` ①–③ | `.c` Preview & validate gate | Summary cards + per-row table (`Valid` / `Update` with explicit changed-field diff — no silent overwrite / `Error` with exact cell diagnostic / `Duplicate` held unprocessed per `FR1.8`) + radio choice (*Fix file* vs *Import valid rows only*). | `UC-02` 3a/3b, `FR1.4.1`–`FR1.4.3`, `FR1.8` |

- **States:** Files `>1,000` rows automatically hand off to `SH-3` background jobs tray (`FR14`); unreadable/malformed CSV error (`3a`); Back navigation preserved at every step.
- **Usability & Accessibility Rationale:** Stepper visibility (`N1`), user control via Back (`N3`), full pre-commit validation (`N5`), per-cell remediation (`N9`), `WCAG 3.3.1`, `3.3.3`, `3.3.4`.

---

### UI-06 & UI-06.d · Subscription, Annual Review & Cancellation Drawer

- **Roles:** `OU` (terms, pause, exception requests); `AD`/`SA` (`.c` annual review decision, `.d` cancellation) · **Use Cases:** [`UC-04`](../behavioral-diagrams/use-cases/UC-04.md), [`UC-10`](../behavioral-diagrams/use-cases/UC-10.md), [`UC-11`](../behavioral-diagrams/use-cases/UC-11.md) (internal include), [`UC-17`](../behavioral-diagrams/use-cases/UC-17.md) · **Requirements:** `FR2.2`, `FR3.3`, `FR4`–`FR4.3`, `FR5.1`–`FR5.5`, `FR10.1`–`FR10.3`, `C4`
- **Editable sources:** [`wireframes/ui-06-subscription.html`](wireframes/ui-06-subscription.html) · [`wireframes/ui-06d-cancellation-drawer.html`](wireframes/ui-06d-cancellation-drawer.html)

![UI-06 Subscription and annual review](../img/ui-06-subscription.png)

![UI-06.d Subscription cancellation drawer](../img/ui-06d-cancellation-drawer.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| `UI-06` ①–② | Header & terms | `SubscriptionStatus` chip, revenue-band pre-filled monthly rate (monthly only), recurring concepts, payment terms. | `FR10.1.1`, Out of Scope |
| `UI-06` ③–④ | Billing start & proration | Choice between prorating first month vs starting next month; live proration calculation preview before confirmation. | `FR10.1.2`, `FR2.2` |
| `UI-06` ⑤–⑦ | Exceptions (`.a`), Pause (`.b`), CTA | Unapproved exceptions never affect billing; explicit primary CTA *"Confirm subscription & issue prorated invoice (290.32 €)"* communicates irreversible `UC-04` 8a effect. Right panel `.c` manages annual revenue reviews (`AD`). | `UC-04` 1a/1c/8a, `UC-17` |
| `UI-06.d` ①–④ | Cancellation gate & `UC-11` snapshot | Origin chip (`Manual` vs `External Application — API intake`), required reason & date, live **Current Obligations** snapshot (`as of timestamp`, per currency EUR & USD), `C4` info box (*debt does not block cancellation; team decision pending client validation*), consequences box, `[Keep pending]` / `[Confirm cancellation]`. | `UC-10`, `UC-11`, `FR4.1`–`FR4.3`, `C4` |

- **States:** `UI-06`: red block on missing tax data (`2a`), pending activation for future start (`3a`), pause consequence warning (`1a`), review pending/rejected stays at current rate (`1d`/`1e`), prorated invoice retry alert (`8b`/`8c`). `UI-06.d`: **red block if `UC-11` query fails (`4a`, Principle `P7`: never show `0 €`, confirmation disabled + `[Retry query]`)**, obligations refreshed mid-review (`UC-11` 5a), closing without confirm stays Pending with `UI-01` task (`6b`).
- **Usability & Accessibility Rationale:** Transparent proration & explicit CTA naming (`N1`, `N5`), business separation of debt vs cancellation (`N2`, `BR-02`), Norman constraints (unapproved exceptions & failed debt query cannot commit), `WCAG 3.3.4`.

---

### UI-07 · Invoices List

- **Roles:** `OU`, `AD`, `SA` (scoped by portfolio & capabilities) · **Use Cases:** [`UC-05`](../behavioral-diagrams/use-cases/UC-05.md), [`UC-06`](../behavioral-diagrams/use-cases/UC-06.md) (outputs), [`UC-09`](../behavioral-diagrams/use-cases/UC-09.md), [`UC-19`](../behavioral-diagrams/use-cases/UC-19.md), [`UC-20`](../behavioral-diagrams/use-cases/UC-20.md) · **Requirements:** `FR2.3`, `FR2.3.1`, `FR2.7.3`, `FR8.3`, `FR8.4`, `FR14.1`
- **Editable source:** [`wireframes/ui-07-invoices.html`](wireframes/ui-07-invoices.html)

![UI-07 Invoices list](../img/ui-07-invoices.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| ① | Header | `[+ New invoice]` only — **no "Run monthly invoicing" button** (`UC-06` has no human actor, `P3`). | `UC-05`, `UC-06`, `P3` |
| ②–④ | Search, workflow tabs & filters | Tabs: Drafts · Pending approval · Issued · Overdue · All; filters on `InvoiceStatus`, `InvoiceType`, date, `DeliveryStatus`, saved views. | `UC-09` 2/2a, `FR8.3` |
| ⑤ | Table with dual status chips | Unnumbered drafts (`— not assigned`), `UC-06` origin tags (`Auto · run 01/12`), **Lifecycle (`InvoiceStatus`) and Delivery (`DeliveryStatus`) chips side by side**, direct PDF download. | `UC-19`/`UC-20` split, `P5` |
| ⑥ | Bulk actions | Export CSV & Generate report only — never bulk "Mark as paid" (`FR14.1.2`). | `FR14.1.2` |

- **States:** Per-tab empty state with contextual CTA; no-results scope hint for `OU`.
- **Usability & Accessibility Rationale:** Side-by-side status chips make the `UC-19`/`UC-20` architectural split immediately visible (`N1`), consistent table/filter pattern (`N4`), saved views (`N7`), `WCAG 1.4.1`.

---

### UI-08 · Invoice Composer (Draft Mode & Corrective Mode)

- **Roles:** `OU`, `AD` (`CREATE_INVOICES`); corrective mode `AD`/`SA` (`CORRECT_INVOICES`) · **Use Cases:** [`UC-05`](../behavioral-diagrams/use-cases/UC-05.md), [`UC-15`](../behavioral-diagrams/use-cases/UC-15.md) · **Requirements:** `FR2`, `FR2.3.2`–`FR2.3.3`, `FR2.5.1`–`FR2.5.2`, `FR2.9`–`FR2.11`, `FR3.3`, `FR11`, `FR14.2.1`–`FR14.2.5`
- **Editable source:** [`wireframes/ui-08-invoice-composer.html`](wireframes/ui-08-invoice-composer.html)

![UI-08 Invoice composer draft and corrective mode](../img/ui-08-invoice-composer.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| ① | Draft header & stepper | Explicitly states *"Draft · No number assigned"*, `Draft → Issue → Send` stepper, 30 s autosave indicator. | `UC-05`, `P1`, `FR14.2.3` |
| ②–③ | Customer, type & terms | Recent-first customer combobox, single pre-filled currency, pre-filled due date (`+5d` or agreed terms; unusual date flags approval). | `NFR-01`, `FR2.9`, `FR11` |
| ④–⑤ | Lines & totals | Concept catalogue autocomplete (`FR2.10`), configured tax list, live base/VAT/total calculation. | `FR2.9`, `FR2.10` |
| ⑥–⑦ | Readiness & watermarked preview | Amber non-blocking deviation warning (`+62% vs 6-invoice avg`, `FR2.5.2`) vs red missing-tax block (`FR2.5.1`); live preview watermarked *"DRAFT — NOT A VALID INVOICE"*. | `P6`, `UC-05` 4a/5b |
| ⑧ | Action bar & corrective mode | `[Delete draft (.a)]`, `[Save draft]`, `[Save & continue to issue →]`. Corrective mode (`UC-15`) adds reference banner, read-only original lines, mandatory reason, Series `R`, balance impact, and explicit *"creates no refund or payment"* notice (`8a`). | `UC-05` 9b/9c, `UC-15` 1–5/8a |

- **States:** Missing customer tax data red block with `[Complete customer data]` while preserving draft (`4a`); delete-draft confirmation stating *"No invoice number was used"* (`9b`); closed-period block in corrective mode (`UC-15` 4c); concurrency conflict (`6a`); edit attempt on issued invoice redirects to corrective mode (`9d`).
- **Usability & Accessibility Rationale:** Reuses one composer because `UC-15` `<<include>>`s `UC-05` (Norman consistency + `N4`), catalogue & defaults drive `<60 s` speed (`N6`), live side-by-side mapping (Norman), amber vs red clarity (`N5`/`N9`), `WCAG 1.4.1`, `3.3.1`, `4.1.3`.

---

### UI-09 · Issue Gate (Final Preview & Legal Confirmation)

- **Roles:** `OU`, `AD`, `SA` (`ISSUE_INVOICES`) · **Use Cases:** [`UC-19`](../behavioral-diagrams/use-cases/UC-19.md), [`UC-17`](../behavioral-diagrams/use-cases/UC-17.md) (4a) · **Requirements:** `FR2.4.1`, `FR2.5`, `FR2.6`, `FR11`, `FR11.2`, `FR13.2.1`, `FR14.2.4`, `FR14.4`
- **Editable source:** [`wireframes/ui-09-issue-gate.html`](wireframes/ui-09-issue-gate.html)

![UI-09 Issue gate final preview and confirmation](../img/ui-09-issue-gate.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| ① | Gate header & stepper | Marks Step 2 of `Draft → Issue → Send` and Click #3 of `NFR-01` standard issuance flow. | `P1`, `P2`, `NFR-01` |
| ② | Final A4 preview | Displays *"Series A · number assigned on issue"* — **never predicts a number** (concurrent issuance could shift the sequence). | `UC-19`, `FR2.4.1` |
| ③ | Validation checklist | Access ✓, tax data ✓, totals & single currency ✓, approval status, Open period ✓, non-blocking deviation warning (`3c`). | `UC-19` steps 2–5 |
| ④ | Irreversible consequences | Explicitly states sequential numbering, immutable PDF preservation, email queuing (`ES v3`), and permanent prohibition on editing/deleting afterwards. | `FR14.2.4`, `FR2.3.4` |
| ⑤ | Action bar | `[← Back to draft]` + `[Issue invoice]` (disables as *"Issuing…"* on click; idempotent repeat returns existing invoice per `FR14.4` / `8a`). | `UC-19` step 8, `8a`, `FR14.4` |

- **States:** Approval threshold exceeded swaps CTA to `[Submit for approval]` (`4a`), pending approval (`4b`), rejected with comment (`4c`); closed-period red block (`5a`); stale draft changed (`3b` → `[Reload preview]`); success redirects to `UI-10` with toast.
- **Usability & Accessibility Rationale:** Classic **Norman forcing-function constraint** before an irreversible legal/financial commit (`P2` Level `L2`), `N1`, `N3` (Back to draft), `N5`, and direct satisfaction of **`WCAG 3.3.4` (Error Prevention — Legal, Financial, Data)**.

---

### UI-10 · Invoice Record (Issued — Read-Only)

- **Roles:** `OU`, `AD`, `SA` (in scope; `Create corrective invoice` requires `CORRECT_INVOICES`) · **Use Cases:** [`UC-19`](../behavioral-diagrams/use-cases/UC-19.md), [`UC-20`](../behavioral-diagrams/use-cases/UC-20.md), [`UC-08`](../behavioral-diagrams/use-cases/UC-08.md) (results), [`UC-07`](../behavioral-diagrams/use-cases/UC-07.md), [`UC-15`](../behavioral-diagrams/use-cases/UC-15.md) / [`UC-16`](../behavioral-diagrams/use-cases/UC-16.md) entry · **Requirements:** `FR2.3.4`, `FR2.4.2`, `FR2.6`, `FR2.7.1`–`FR2.7.5`, `FR3.1.5`, `FR3.2.1`–`FR3.2.5`, `FR13.1.4`
- **Editable source:** [`wireframes/ui-10-invoice-record.html`](wireframes/ui-10-invoice-record.html)

![UI-10 Invoice record issued read-only](../img/ui-10-invoice-record.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| ① | Header with 3 independent chips | Lifecycle (`InvoiceStatus`), PDF (`DocumentStage`), Last delivery (`DeliveryStatus`) + `🔒 Issued invoices are read-only`. | `UC-19` step 12, `P5` |
| ② | Permitted actions only | `[Download original PDF]`, `[Resend (.a)]`, `[Report issue / pause follow-up]`, `[Create corrective invoice (AD)]`. **No Edit and no Delete buttons exist.** | `FR2.3.4`, `C2`, `UC-20` |
| ③ & ⑦ | Summary & linked docs | Read-only financial totals, outstanding balance, and bidirectional links between original and corrective invoices. | `UC-15` |
| ④ | Delivery attempts log | Immutable list of every dispatch attempt (timestamp, channel, recipient, template version, `DeliveryStatus`). | `UC-20`, `FR2.7` |
| ⑤ | Automatic reminders (read-only) | Day 3 / Due date / Overdue every 2–3d (`ReminderStatus`), noting working-day shift never alters legal due date. **No "Send reminder now".** | `UC-08`, `FR3.2`, `P3` |
| ⑥ & ⑧ | Verified payments & internal notes | Explicit evidence explanation (*"Paid because TX-88213 · 544.50 EUR · 05/12"*); internal notes/files never sent to customer. | `FR3.1.5`, `UC-07`, `FR12.1` |

- **States:** `.a` Resend dialog (*"Same number, same original PDF"*, WhatsApp selectable only with consent + valid number); red bounce banner (`UC-20` 7a/7b: *"Not marked as notified"* + `[Fix contact]` / `[Resend]` / `[Report issue]`); PDF pending (`2a`); provider without delivery receipt stays **Sent** and never invents "Delivered" (`7c`); follow-up paused banner (*"still unpaid"*).
- **Usability & Accessibility Rationale:** Three independent chips reflect `UC-19` step 12 accurately (`N1`), absence of Edit/Delete enforces immutability by construction (Norman constraints, `N5`), business-language payment proof (`N2`), `WCAG 1.4.1`.

---

### UI-11 · Payment Reconciliation

- **Roles:** `OU` / `AD` / `SA` with `RECONCILE_PAYMENTS` (`.b` reversal requires `REVERSE_RECONCILIATIONS`) · **Use Cases:** [`UC-07`](../behavioral-diagrams/use-cases/UC-07.md), [`UC-16`](../behavioral-diagrams/use-cases/UC-16.md) (1b) · **Requirements:** `FR3.1.1`–`FR3.1.5`, `FR14.1.2`, `FR14.4`
- **Editable source:** [`wireframes/ui-11-reconciliation.html`](wireframes/ui-11-reconciliation.html)

![UI-11 Payment reconciliation](../img/ui-11-reconciliation.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| ① | Read-only provider strip | Displays *"Payment provider (Stripe · simulated) · last check 10:30 ✓"* — **no "Check now" button** (`P3`). | `UC-07`, `P3` |
| ②–③ | Tabs & review queue | Needs review · Discrepancies · Allocated · All; explicit reason chips (`No reference`, `Several candidates`, `Currency mismatch`, `Underpaid`, `Overpaid`). | `FR3.1.2`, `FR3.1.3` |
| ④–⑤ | Evidence & candidate radios | Immutable provider reference & memo; candidate invoice radio list with **nothing pre-selected** (`FR3.1.2`). | `FR3.1.2`, `FR3.1.5` |
| ⑥–⑦ | Reason, preview & actions | Mandatory allocation reason + balance effect preview (`.a`); `[Open issue → UI-12.a]`, `[Reverse allocation… (.b)]`, `[Allocate payment]`. | `UC-07` steps 4–6, `FR14.2.2` |

- **States:** `.b` Reversal requires mandatory reason and preserves original payment evidence; amber provider failure banner (`UC-07` 1b: *"retry scheduled · no invoice marked paid"*); underpaid keeps the invoice `Sent`/`Overdue` with a ⚠ Discrepancy flag (`4d`/`5a`; `Invoice.hasDiscrepancy()`, class-diagram decision 14); overpaid excess retained without auto-refund (`4e`); idempotent already-allocated view (`3a`/`3b`); empty queue (*"12 matched automatically today"*).
- **Usability & Accessibility Rationale:** Norman constraints (zero "Mark as paid" bypass; nothing pre-selected prevents rubber-stamping), side-by-side evidence-to-invoice mapping, `N5`, `WCAG 3.3.4`.

---

### UI-12 · Billing & Delivery Issues

- **Roles:** `OU`, `AD`, `SA` (`MANAGE_ISSUES`; pause requires `PAUSE_FOLLOW_UP`; admin-only notes `AD`/`SA`) · **Use Cases:** [`UC-16`](../behavioral-diagrams/use-cases/UC-16.md), [`UC-08`](../behavioral-diagrams/use-cases/UC-08.md) (3a suppression) · **Requirements:** `FR3.4.1`–`FR3.4.3`, `FR12`, `FR12.1.1`–`FR12.1.3`, `FR12.2.1`–`FR12.2.2`, `FR12.3`
- **Editable source:** [`wireframes/ui-12-billing-issues.html`](wireframes/ui-12-billing-issues.html)

![UI-12 Billing and delivery issues](../img/ui-12-billing-issues.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| ①–② | Queue & detail header | `IssueType`, customer, linked invoice, `Priority`, owner, `IssueStatus`, and review date (mandatory when pausing reminders per `UC-16` 5a / `FR3.4.1`). | `FR12`, `FR3.4.1` |
| ③ | Reminder pause card | Shows pause expiry, reason, and explicit reminder *"Debt remains unpaid"* (`UC-08` 3a suppression); `[Resume reminders]`. | `FR3.4.2`, `UC-08` 3a |
| ④–⑤ | Internal thread & attachments | `@mention` notifications, *"Internal — never sent to customer"*, `🔒` admin-only notes; attachments display allowed formats/10 MB limit before upload. | `FR12.1.2`, `FR12.2` |
| ⑥–⑦ | Corrective actions & close | Deep links to `UI-11`, `UI-10.a`, `UI-08` (corrective); `[Close issue]` requires non-empty resolution text. | `UC-16` steps 6–8 |

- **States:** `.a` New-issue drawer opens pre-filled from `UI-04`/`UI-10`/`UI-11` with optional pause (reason + review date required); missing `PAUSE_FOLLOW_UP` disables pause with explicit explanation (`5b`); rejected file type/size (`4e`/`4f`); expired link (`4g`); review-date notification (`8a`).
- **Usability & Accessibility Rationale:** Natural collaboration vocabulary (`N2`), Norman feedback (`@mention`) and constraints (cannot close without resolution), `WCAG 3.3.2`.

---

### UI-13 · Approvals

- **Roles:** `AD` (up to threshold), `SA` (above threshold); requesters see *"My requests"* only · **Use Cases:** [`UC-17`](../behavioral-diagrams/use-cases/UC-17.md) · **Requirements:** `FR3.5`, `FR11`, `FR11.1.1`–`FR11.1.2`, `FR11.2`, `FR11.3`, `FR5.2.1`
- **Editable source:** [`wireframes/ui-13-approvals.html`](wireframes/ui-13-approvals.html) (mobile companion: `UI-13-M`)

![UI-13 Approvals](../img/ui-13-approvals.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| ①–② | Tabs & pending queue | Tabs: To decide · My requests · All pending (`AD`/`SA`); table shows `ApprovalType`, requester, impact, age, and explicit **"Why pending"** chip (`FR11.3`). | `FR11.3`, `UC-17` |
| ③ | Versioned proposal diff | Displays proposal version (`v3`), current → proposed diff, total financial impact, and requester justification. | `UC-17` 5a |
| ④–⑤ | Policy checks & `.a` decision | Verifies authority threshold and **separation of duties (`approver ≠ requester`)** (strictly enforced in the UI whenever an approval request is triggered under `selfApprovalThreshold` / approval policy); mandatory comment required for both `[Reject]` and `[Approve]`. `.b` handles reassignment/substitution with history. | `FR11.1.1`, `FR11.1.2`, `UC-17` 1a/4a |

- **States:** Self-approval blocked (`4a`: buttons disabled with *"You submitted this request — a second person must decide"*); threshold auto-escalation to `SA` (`3a`); stale version changed to `v4` (`5a`); already decided (`5b`); write-off approval explicitly warns *"Marks debt Uncollectible — never Paid"* (`9a`, `FR3.5`).
- **Usability & Accessibility Rationale:** Strong Norman constraint on separation of duties, clear status & rationale (`N1`, `FR11.3`), `WCAG 3.3.4`.

---

### UI-14 & UI-14.e · Finance Dashboard, Reports & Accounting Period Close Gate

- **Roles:** `AD`/`SA` with `VIEW_FINANCIAL_REPORTS` (`UC-12` 1a — even `SA` requires this capability); `CLOSE_PERIODS` / `REOPEN_PERIODS` for `.d`/`.e` · **Use Cases:** [`UC-12`](../behavioral-diagrams/use-cases/UC-12.md), [`UC-18`](../behavioral-diagrams/use-cases/UC-18.md) · **Requirements:** `FR8`, `FR8.1`, `FR8.4.1`–`FR8.8`, `FR13.2.1`–`FR13.2.2`, `BR-05`
- **Editable sources:** [`wireframes/ui-14-finance.html`](wireframes/ui-14-finance.html) · [`wireframes/ui-14e-period-close-gate.html`](wireframes/ui-14e-period-close-gate.html)

![UI-14 Finance dashboard reports and periods](../img/ui-14-finance.png)

![UI-14.e Accounting period close and reopen gate](../img/ui-14e-period-close-gate.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| `UI-14` ①–② | Period/filter bar & per-currency KPIs | Week/Month/Quarter/Year + `FR8.6` filters; **one KPI row per currency (`EUR`, `USD`) — never converted or summed** (`UC-12` 3a); every metric links to `.b` drill-down (`BR-05`). No budget/target widgets (`3b`). | `UC-12` 3a/3b, `FR8.1`, `BR-05` |
| `UI-14` ③–⑤ | Chart, exports (`.c`) & periods (`.d`) | Solid vs striped bars (`WCAG 1.4.1`) + `[Data table]` toggle (`WCAG 1.1.1`); top debtors; versioned accounting packages with expiring links & authorised scheduled summaries; `.d` lists `Open`/`Closed`/`Reopened` periods. | `FR8.5`, `FR8.8`, `UC-18` |
| `UI-14.e` ①–④ | Period close/reopen gate (`L2`) | Pre-close checklist (preserved PDFs, pending approvals, running jobs), explicit restrictions preview blocking `UI-08` corrective & `UI-09`, mandatory audit reason. Reopen strictly requires `REOPEN_PERIODS`. | `UC-18`, `FR13.2.1`–`FR13.2.2` |

- **States:** `SH-5` `403 Access denied` on direct URL without `VIEW_FINANCIAL_REPORTS` — **even for `SA`** (`UC-12` 1a); exports `>1,000` invoices hand off to `SH-3` (`7a`); export error generates **no partial file** (`7b`, Principle `P7`); closure rejected listing exact blocking items (`UC-18` 4a/4b).
- **Usability & Accessibility Rationale:** Drill-down mapping proves every figure is 100% explainable (`BR-05`, Norman mapping), minimalist scope free of out-of-scope budget clutter (`N8`), `WCAG 1.1.1`, `1.4.1`, `1.4.11`, `3.3.4`.

---

### UI-15 · Staff & Access

- **Roles:** `AD` (assignments, delegations; accounts only if delegated `FR6.3`); `SA` (all, incl. privileged accounts) · **Use Cases:** [`UC-03`](../behavioral-diagrams/use-cases/UC-03.md) · **Requirements:** `FR1.5`, `FR6.3.1`–`FR6.3.2`, `FR6.4.1`–`FR6.4.2`, `FR14.1.1`
- **Editable source:** [`wireframes/ui-15-staff-access.html`](wireframes/ui-15-staff-access.html)

![UI-15 Staff and access](../img/ui-15-staff-access.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| ① | `.a` Staff directory | Shows corporate email, role badge, status (`Active` / `Invite not delivered` `8a`), Edit / Deactivate. | `UC-03`, `FR6.3` |
| ② | `.b` Invite/role & deactivation gate | Domain-validated email; role dropdown lists **only roles the caller may grant** (`3c`); deactivation `L1` gate previews terminated sessions, customers & approvals needing reassignment, and audit preservation. | `UC-03` 3c, `FR6.3.2` |
| ③–④ | `.c` Assignments & `.d` Delegations | Active users only (`3b`); assignment preview clarifies *"6 pending tasks move; past actions keep their author"*; time-boxed delegations auto-expire and surface as a chip on `UI-04`. | `FR1.5`, `FR6.4.1`–`FR6.4.2` |

- **States:** Invalid delegation interval (`3a`); inactive staff unselectable (`3b`); privilege escalation absent in UI & rejected server-side (`3c`); failed invitation delivery keeps account with retry chip (`8a`).
- **Usability & Accessibility Rationale:** Norman anti-escalation constraints, impact preview before deactivation or bulk reassignment (`N5`), `WCAG 3.3.1`.

---

### UI-16 · Configuration & Templates

- **Roles:** `SA` (`CONFIGURE_SYSTEM`); `OU`/`AD` with `EDIT_TEMPLATES` see Communication & Templates section only · **Use Cases:** [`UC-13`](../behavioral-diagrams/use-cases/UC-13.md) (+ configures [`UC-06`](../behavioral-diagrams/use-cases/UC-06.md), [`UC-08`](../behavioral-diagrams/use-cases/UC-08.md), [`UC-21`](../behavioral-diagrams/use-cases/UC-21.md)) · **Requirements:** `FR5.1`, `FR6.1.4`, `FR13`, `FR13.1.1`–`FR13.1.4`, `FR13.3`
- **Editable source:** [`wireframes/ui-16-configuration.html`](wireframes/ui-16-configuration.html)

![UI-16 Configuration and templates](../img/ui-16-configuration.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| ① | Section navigation | Billing · Communication & templates (`.b`) · Working-day calendar · Access (5 tries / 15 min lockout) · Automation policies. | `UC-13`, `FR13` |
| ② | Automation policies table | Displays schedule (current → proposed), `PolicyStatus`, and observability link to `UI-17`/`UI-18` — **strictly no "Run now" button** (`P3`). | `UC-06`, `UC-08`, `UC-21`, `P3` |
| ③–⑥ | `.a` Version gate & history | Validates rules, previews prospective effect (*"issued invoices remain unchanged"*, `FR13.3`), requires effective date + reason, tracks version history. | `FR13.3`, `UC-13` |
| `.b` | ES/EN template editor | Bilingual tabs, clickable token chips (`{company}`, `{invoice_number}`, `{amount}`, `{due_date}`, `{responsible}`, `{support_email}`, `{support_phone}`), missing-token warning, `[Send test to myself]`. | `FR13.1.1`–`FR13.1.3`, `EDIT_TEMPLATES` |

- **States:** Invalid overlapping bands/rates rejected while keeping previous version Active (`4a`–`4d`); unapproved convention keeps policy `Inactive` (`4e`–`4g`); missing variable warning in `.b`.
- **Usability & Accessibility Rationale:** Versioned roll-forward (`N1`, `N3`), test-to-self feedback (Norman) prevents sending broken templates to customers (`N5`), `WCAG 3.3.4`.

---

### UI-17 · Audit & Automation Health (Read-Only)

- **Roles:** `SA` only (`INSPECT_AUDIT`) · **Use Cases:** [`UC-14`](../behavioral-diagrams/use-cases/UC-14.md) (+ visibility of `UC-06`, `UC-07`, `UC-08`, `UC-11`, `UC-21`) · **Requirements:** `FR9.1.1`–`FR9.1.2`, `FR9.2.1`–`FR9.2.2`, `FR15.2`
- **Editable source:** [`wireframes/ui-17-audit-health.html`](wireframes/ui-17-audit-health.html)

![UI-17 Audit and automation health](../img/ui-17-audit-health.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| Top | Read-only banner & handoff | Banner *"Read-only. Opening this screen never starts a job."* Sole action button: `[Go to Backup & recovery → UI-18]` (`UC-14` 6a/6b). | `P1`, `P3`, `UC-14` 6a/6b |
| ① | `.a` Four health cards | Last recurring generation (`412 created · 3 skipped · 2 failed`), pending dispatch queue, recent integration errors (Provider / Comm / External API) with issue IDs, last successful backup (`≤24 h` RPO). | `FR9.2.2` |
| ② | `.b` Automation runs | `JobType`, `RunStatus` (`Completed with errors` — never labelled successful if any item failed, `5b`), per-item counts & failed stage. No "Run now". | `UC-14` 5b, `P7` |
| ③–④ | `.c` Audit trail & `.d` Event drawer | Filterable append-only audit log including critical External API calls (`FR15.2`); detail drawer with correlation ID & hash. **No edit or delete controls exist (`5a`).** | `FR9.1.1`, `FR15.2`, `UC-14` 5a |

- **States:** Strictly immutable rows (`5a`); honest partial-failure reporting (`5b`).
- **Usability & Accessibility Rationale:** High Norman **visibility without accidental affordances** (impossible to mutate audit records or trigger jobs from an observation screen), `N1`, `N8`, `WCAG 1.3.1`.

---

### UI-18 & UI-18.b · Backup & Recovery + L3 Restore Wizard

- **Roles:** `SA` only (`CREATE_BACKUPS`, `RESTORE_BACKUPS`) · **Use Cases:** [`UC-21`](../behavioral-diagrams/use-cases/UC-21.md), [`UC-22`](../behavioral-diagrams/use-cases/UC-22.md) · **Requirements:** `FR9`, `FR9.2`, `NFR-05` (`RPO ≤ 24 h`, `RTO ≤ 4 h`)
- **Editable sources:** [`wireframes/ui-18-backup-recovery.html`](wireframes/ui-18-backup-recovery.html) · [`wireframes/ui-18b-restore-wizard.html`](wireframes/ui-18b-restore-wizard.html)

![UI-18 Backup and recovery](../img/ui-18-backup-recovery.png)

![UI-18.b Backup restoration wizard L3 gate](../img/ui-18b-restore-wizard.png)

| # | Element / Region | Contract & Interaction Rule | Trace |
| :---: | :--- | :--- | :--- |
| `UI-18` ①–③ | Status, inventory & `.a` manual gate | Shows `RPO ≤ 24 h` status, verified backups table (`Restore…` enabled **only on `Valid` rows**, disabled on `Invalid` rows per `2b`), and `[+ Create manual backup… (.a)]` (`UC-21` 1a: *"Creating a backup never restores anything"*). | `UC-21` 1a, `UC-22` 2b, `NFR-05` |
| `UI-18.b` ①–③ | Level `L3` typed confirmation | 4-step wizard: (1) valid backup & approved target → (2) scope preview (*"billing stays blocked until validation passes"*) → (3) mandatory reason + **typed exact target name** to unlock `[Restore backup]`. | `P2` Level `L3`, `UC-22` step 4 |
| `UI-18.b` ④ | Post-restore validation & RTO | Live checklist (restore snapshot → invoice/PDF link integrity → balances → RBAC/audit → release billing block) with elapsed timer against the `4 h RTO`. | `UC-22` steps 6–10, `NFR-05` |

- **States:** `UC-21` backup failure preserves previous valid backup (`3a`/`4a`); `UC-22` Cancel before Step 3 leaves target untouched (`4a`), validation failure leaves **billing blocked** (`6a`–`9a`), and exceeding 4 h RTO is reported honestly (`10a`).
- **Usability & Accessibility Rationale:** Strongest **Norman forcing-function constraint** reserved exclusively for system-wide restoration (`P2` Level `L3`), live stage feedback (`WCAG 4.1.3`), `WCAG 3.3.4`.

---

### UI-01-M & UI-13-M · Responsive `360×800` Mobile Variants (`NFR-02`)

- **Roles:** All staff (`UI-01-M` daily operations); `AD`/`SA` (`UI-13-M` approval workflows) · **Use Cases:** [`UC-09`](../behavioral-diagrams/use-cases/UC-09.md), [`UC-17`](../behavioral-diagrams/use-cases/UC-17.md) · **Requirements:** `NFR-02`, `WCAG 1.4.10`
- **Editable sources:** [`wireframes/ui-01-m-workspace-mobile.html`](wireframes/ui-01-m-workspace-mobile.html) · [`wireframes/ui-13-m-approval-mobile.html`](wireframes/ui-13-m-approval-mobile.html)

![UI-01-M Daily workspace mobile 360x800](../img/ui-01-m-workspace-mobile.png)

![UI-13-M Approval decision mobile 360x800](../img/ui-13-m-approval-mobile.png)

- **Design-Time Reflow Proof:** Both `360×800` viewports reflow strictly into a single column with **zero horizontal overflow** (verified programmatically during rendering, satisfying `WCAG 1.4.10` Reflow at `320 px`, which is stricter than `NFR-02`'s `360 px`). Primary actions and list items use `≥ 44 px` touch heights (usability best practice; noted accurately as `WCAG 2.5.5` AAA rather than claimed as AA). `UI-13-M` keeps `[Reject]` / `[Approve]` pinned in a sticky bottom bar and enforces the same separation-of-duties disabled state (`UC-17` 4a).

---

## 6. Application Navigation Model (Screens, Transitions & Guard Conditions)

Aligned with *Session 3.0 (Slide 43 — Navigation Modeling)*, this section formalizes how every screen, nested sub-view, and global shell state in TurbineH is interconnected using the three core navigation elements:

1. **Screens / Views (Nodes):** All 19 top-level screens (`UI-00`–`UI-18`), their nested sub-views (`UI-nn.x`), responsive mobile reflows (`UI-01-M`, `UI-13-M`), global shell guards/overlays (`SH-1`–`SH-5`), and the initial `Unauthenticated` state.
2. **Links (Transitions):** Directed arrows labeled with the exact triggering control, menu item, queue card, or system event using the frozen button vocabulary in §8.2.
3. **Conditions (Guard Conditions):** Explicit `[guard]` expressions expressing `Capability` enum permissions (`class-diagram.pu`), validation checks, approval authority/separation of duties, period status, external obligations availability (`UC-11`), and confirmation thresholds.

**Single-Source Modular Structure (`navigation-model.pu`):** Following the same modular pattern as `class-diagram.pu`, [`navigation-model.pu`](navigation-model.pu) maintains a single canonical PlantUML source rendered (via `node scripts/render-navigation-model.cjs`) into six legible A4-landscape views: an **Overview Global Map (`Nav-0`)** plus five focused workflow views (**`Nav-1a`** Auth, Recovery, Global Shell & Workspace, **`Nav-1b`** Customers, CSV Import & Subscriptions, **`Nav-2a`** Invoicing Lifecycle, Issue Gate & Delivery, **`Nav-2b`** Reconciliation, Billing Issues, Approvals & Mobile `UI-13-M`, and **`Nav-3`** Finance, Period Closing, Staff Access, Configuration, Audit & Recovery).

### Nav-0 · Global Navigation Map (Overview: UI-00 to UI-18)

- **Source:** [`navigation-model.pu`](navigation-model.pu) (`$VIEW = "overview"`) · **Scope:** All 19 screens (`UI-00`–`UI-18`), `Unauthenticated`, `SH-4` (Session Expiry), `SH-5` (`403` Access Denied), and capability-filtered `Global Shell Navigation` (sidebar & mobile `☰` drawer).

![Global UI Navigation Model Overview](../img/ui-navigation-model.png)

- **Node Visual Legend:** **Blue** = primary navigation hubs (`UI-01`, `UI-04`, `Global Shell Navigation`) · **Pink** = L1/L2/L3 confirmation gates (`UI-05`, `UI-06`, `UI-09`, `UI-14`, `UI-18`) · **Slate gray** = strictly read-only screens (`UI-10`, `UI-17`) · **Amber** = session/confirmation modals (`SH-4`) · **Red** = server-enforced `403` guard (`SH-5`) · **Sky** = unauthenticated states (`Unauthenticated`, `UI-00`). *(Green `SH-3` async jobs tray, teal mobile reflows `UI-01-M`/`UI-13-M`, and indigo cross-view connectors appear in Views `Nav-1a`–`Nav-3`.)*
- **Global Shell & Mandatory Contract Edges:** From any authenticated screen, `Global Shell Navigation` (capability-filtered sidebar or mobile 5-tab bar + `☰` drawer) and explicit `Home`/`Sidebar` returns connect every module symmetrically back to `UI-01` (zero sink subgraphs and zero RBAC exit traps). Idle timeout raises `SH-4` (`[Stay signed in]` resumes the active screen via history `[H]`, shown returning to `UI-01`; `[Sign out]` or timeout routes to `UI-00`); direct URL access without a required capability routes to `SH-5` (`403`, with explicit `[Back to workspace]` return to `UI-01`). Core contract chains modeled explicitly across `Nav-0` and `Nav-1b`–`Nav-3`: `UI-08 → UI-09 → UI-10` (`UC-05 → UC-19 → UC-20`), `UI-08 → UI-07` non-destructive save/cancel, `UI-10 → UI-08` corrective (`UC-15`), `UI-10 → UI-07` breadcrumb, `UI-17 → UI-18` (`UC-14` 6a/6b handoff), and all 8 `UC-09` workspace & intake shortcuts from `UI-01` (`UI-06.c`, `UI-06.d`, `UI-08`, `UI-09`, `UI-10`, `UI-11`, `UI-12`, `UI-13`).

### Nav-1a · View N1a: Authentication, Recovery, Global Shell & Daily Workspace

- **Source:** [`navigation-model.pu`](navigation-model.pu) (`$VIEW = "auth-workspace"`) · **Use Cases:** `UC-01`, `UC-09` · **Global Shell & Mobile:** `SH-1`–`SH-5`, `UI-01-M` (`360×800`).

![Navigation View N1a Authentication Recovery Global Shell and Workspace](../img/ui-nav-auth-workspace.png)

| Flow Segment | Key Transitions & Guard Conditions | Contract & UX Guarantee |
| :--- | :--- | :--- |
| **Auth & Recovery (`UI-00`, `.a`–`.c`)** | `Unauthenticated → UI-00 [no session]`; `UI-00 → UI-01` via `Sign in [valid & active]`; invalid/inactive/locked (`5 tries / 15 min`) loops cleanly on `UI-00` with a single generic error (`NFR-04`). Recovery flows `.a → .b` (neutral non-disclosing confirmation) `→ .c [token valid] → UI-00`; expired recovery links from `Unauthenticated`, `UI-00.b`, or `UI-00.c` route cleanly to `UI-00.a`. | Prevents account enumeration while guaranteeing a self-service recovery exit (`UC-01` 1a–4a). |
| **Global Shell Guards (`SH-4`, `SH-5`, `SH-3`)** | `UI-01 → SH-4` (idle timeout; `Stay signed in` resumes active screen `[H]`, `Timeout or Sign out` → `UI-00`); `UI-01 → SH-5` (`Direct URL [capability missing]`, returning via `Back to workspace`); `UI-01 ↔ SH-3` (background jobs tray for `> 1,000`-item operations). | Enforces `WCAG 2.2.1` timing adjustability (`FR6.1.3`), server-side `403` isolation (`FR6.2.5`), and async feedback (`FR14`). |
| **Workspace Settings, Mobile & Module Hubs (`UI-01.a`, `.b`, `UI-01-M`)** | `UI-01 ↔ UI-01.a` (`Preferences` / `Save or Close`); `UI-01 ↔ UI-01.b` (`Alert rules [role in {AD, SA}]` / `Save or Close`); `UI-01 ↔ UI-01-M` (`Viewport [< 768 px]` / `[>= 768 px]`). From `UI-01`, Global Shell connects symmetrically to `Nav-1b`, `Nav-2a`/`Nav-2b`, and `Nav-3`. | Preserves identical reachability and `NFR-01` click budgets across desktop, tablet, and `360×800` mobile (`NFR-02`). |

### Nav-1b · View N1b: Customers, CSV Import Wizard, Subscriptions & Cancellation

- **Source:** [`navigation-model.pu`](navigation-model.pu) (`$VIEW = "customers"`) · **Use Cases:** `UC-02`, `UC-04`, `UC-09` (customer/review/cancel shortcuts), `UC-10`, `UC-11` (internal include).

![Navigation View N1b Customers CSV Import Subscriptions and Cancellation](../img/ui-nav-customers.png)

| Flow Segment | Key Transitions & Guard Conditions | Contract & UX Guarantee |
| :--- | :--- | :--- |
| **Directory, Form & Customer Hub (`UI-02`–`UI-04`)** | `UI-01 → UI-03` (`+ New customer [MANAGE_CUSTOMERS]`, Click 1) `→ UI-04` (`Save [valid]`, Click 2) satisfies `NFR-01` (≤ 5 clicks). Duplicate tax ID blur opens amber non-blocking `UI-03.a` (`Continue as new` / `Open or Reactivate`; no auto-merge); optimistic concurrency conflict (`7a`) reloads cleanly on `UI-03`. Bulk actions `> 1,000` rows in `UI-02.a` hand off asynchronously to `SH-3`. | Enforces `P6` (amber warns, never silently merges), `UC-02` 7a/8b, and `FR14` async threshold. |
| **CSV Import Wizard (`UI-05.a`–`.d`)** | Linear 4-step wizard (`Upload → Map → Preview Gate → Result`, entered directly from `UI-01` or `UI-02`) guarded by `[IMPORT_CUSTOMERS]` with explicit `Back` and `Cancel` returns to `UI-02` (including `UI-05.c → UI-02 : Cancel import`); unmapped required columns block `.b → .c`; `> 1,000` rows hand off to `SH-3`; `.d` returns to `UI-02` with downloadable rejected-rows CSV. | Guarantees `N3` user control and zero silent overwrites (`UC-02` 3a/3b). |
| **Subscriptions, Review & Cancellation (`UI-06`, `.a`–`.d`)** | Missing tax data on `UI-06` blocks activation with remediation link `→ UI-03` (`2a`). Annual review (`UI-06.c`) is reachable from `UI-01` (`UC-09` queue) and `UI-06` under `[DECIDE_ANNUAL_REVIEWS]`, returning to `UI-06` or submitting to `UI-13` (`ExtN2`). Cancellation (`UI-06.d`, entered from `UI-01` API task `UC-10` 1a, `UI-04`, or `UI-06` under `[CANCEL_SUBSCRIPTIONS]`) queries `UC-11`: `[obligations=OK]` unlocks `Confirm cancellation` (even with amber debt warning `C4`); `[obligations=FAIL]` disables confirmation (`P7`: never `0 €`) with `[Retry query]` and `[Keep pending]`. | Enforces strict RBAC (`P4`), eliminates silent failure traps (`P7`), and separates debt from cancellation (`BR-02`, `C4`). |

### Nav-2a · View N2a: Invoicing Lifecycle, Issue Gate (L2) & Delivery

- **Source:** [`navigation-model.pu`](navigation-model.pu) (`$VIEW = "invoicing"`) · **Use Cases:** `UC-05`, `UC-15`, `UC-19`, `UC-20` (+ read-only outputs of `UC-06`/`UC-08`).

![Navigation View N2a Invoicing Lifecycle Issue Gate and Delivery](../img/ui-nav-invoicing.png)

| Flow Segment | Key Transitions & Guard Conditions | Contract & UX Guarantee |
| :--- | :--- | :--- |
| **Draft → Issue Gate → Issued (`UI-08 → UI-09 → UI-10`)** | Strictly left-to-right pipeline: `UI-01 → UI-08` (`+ New invoice [CREATE_INVOICES]`, Click 1) `→ UI-09` (`Save & continue [valid & tax OK & (!corrective \| period in {OPEN, REOPENED})]`, Click 2; domain check `AccountingPeriod.allowsFinancialChange(hasExceptionalAuthority)` per `UC-15` 4c / `UC-19` 5a) `→ UI-10` (`Issue invoice [ISSUE_INVOICES & period in {OPEN, REOPENED} & (!requiresApproval \| hasCurrentApproval)]`, Click 3), auto-queuing `UC-20` dispatch. Non-destructive exit `UI-08 → UI-07` (`Cancel or Save draft`); missing tax data links `UI-08 → ExtN1b` (`UI-03`, preserving draft `4a`); concurrency conflict (`6a`) reloads on `UI-08`; stale preview (`3b`) reloads on `UI-09`; `CLOSED` period blocks issuance (`5a`). | Enforces `P1` stage separation, `P2` L2 gate, idempotency (`FR14.4`), `PeriodStatus.REOPENED` compatibility (`UC-18` 7a), and `NFR-01` (3 clicks). |
| **Draft Deletion, Corrections & Resend (`UI-08.a`, `UI-10`, `UI-10.a`)** | `UI-08 → UI-08.a` (`Delete draft [DRAFT]`) returns to `UI-08` (`Cancel`) or `UI-07` (`Confirm delete`). `UI-10` has **no Edit/Delete** transitions (`FR2.3.4`, `C2`). Permitted exits: `Invoices breadcrumb` → `UI-07`, `Resend [SEND_INVOICES]` → `UI-10.a` (WhatsApp enabled only `[has consent & valid phone]`; bulk `> 1,000` → `SH-3` → `UI-01`), `Create corrective [CORRECT_INVOICES & period in {OPEN, REOPENED}]` → `UI-08` (`UC-15`), `Report issue [MANAGE_ISSUES]` → `ExtN2b` (`UI-12.a`), or `Fix contact [UC-20 3a/7b]` → `ExtN1b` (`UI-03`/`UI-04`). | Preserves legal immutability while providing full remediation for missing/bounced contacts and reopened-period fiscal corrections. |

### Nav-2b · View N2b: Payment Reconciliation, Billing Issues, Approvals & Mobile UI-13-M

- **Source:** [`navigation-model.pu`](navigation-model.pu) (`$VIEW = "collections-approvals"`) · **Use Cases:** `UC-07`, `UC-16` (+ `UC-08` suppression), `UC-17` · **Mobile:** `UI-13-M` (`360×800`).

![Navigation View N2b Payment Reconciliation Billing Issues Approvals and Mobile UI-13-M](../img/ui-nav-collections-approvals.png)

| Flow Segment | Key Transitions & Guard Conditions | Contract & UX Guarantee |
| :--- | :--- | :--- |
| **Reconciliation (`UI-11`, `.a`, `.b`)** | Direct workspace entry `UI-01 → UI-11 [RECONCILE_PAYMENTS]` with explicit `Home → UI-01` return and `Open invoice → ExtN2a (UI-10)`. Allocation (`UI-11.a`) requires explicit candidate selection + reason; reversal (`UI-11.b`) requires `[REVERSE_RECONCILIATIONS]`; no "Check now" or bulk "Mark as paid" transition exists (`P3`). | Prevents rubber-stamping and preserves immutable payment evidence (`FR3.1.5`). |
| **Billing Issues & Pause (`UI-12`, `.a`)** | Direct workspace entry `UI-01 → UI-12 [MANAGE_ISSUES]` with explicit `Home → UI-01`, `Linked invoice → ExtN2a (UI-10)`, `Reconcile [RECONCILE_PAYMENTS] → UI-11`, `Resend [SEND_INVOICES] → UI-10.a`, and `Corrective [CORRECT_INVOICES & period in {OPEN, REOPENED}] → UI-08`. `UI-12.a` opens from `ExtN2a (UI-10)`/`UI-11`/`UI-12` and returns to `UI-12`; pausing automated reminders (`UC-08` 3a) requires `[PAUSE_FOLLOW_UP & reason & review date]`; admin-only notes require `[role in {AD, SA}]`. | Maintains strict internal-only issue boundaries (`FR12.1`) and explicit pause governance (`FR3.4.2`). |
| **Approvals & Mobile Reflow (`UI-13`, `.a`, `.b`, `UI-13-M`)** | Entered from `UI-01` (`Approvals queue`), `ExtN2a` (`UI-09 Submit for approval [requiresApproval 4a]`), or `ExtN1b` (`UI-06` review/exception), with explicit `Home → UI-01` return. Decisions (`UI-13.a`) require `[DECIDE_APPROVALS & approver != requester & within approver authority & version current]` plus mandatory comment; self-approval (`4a`) is disabled; reassignment (`UI-13.b`, `UC-17` 1a) requires `[DECIDE_APPROVALS]`. Approved drafts route `UI-13 → UI-09 [ApprovalStatus=APPROVED]`, rejected drafts route `UI-13 → UI-08 [ApprovalStatus=REJECTED]`, and `UI-13 ↔ UI-13-M` models the `360×800` responsive reflow. | Enforces separation of duties (`FR11.1.1`), audited reassignment (`FR11.1.2`), and version currency (`UC-17` 5a) consistently on desktop and mobile (`UI-13-M`). |

### Nav-3 · View N3: Finance, Period Closing, Staff Access, Configuration, Audit & Recovery

- **Source:** [`navigation-model.pu`](navigation-model.pu) (`$VIEW = "operations"`) · **Use Cases:** `UC-03`, `UC-12`, `UC-13`, `UC-14`, `UC-18`, `UC-21`, `UC-22` (+ observability of `UC-06`/`07`/`08`/`11`).

![Navigation View N3 Finance Period Closing Staff Config Audit and Recovery](../img/ui-nav-operations.png)

| Flow Segment | Key Transitions & Guard Conditions | Contract & UX Guarantee |
| :--- | :--- | :--- |
| **Finance & Accounting Periods (`UI-14.a`–`.e`, `SH-5`)** | Financial dashboards/reports (`.a`–`.c`) require `[VIEW_FINANCIAL_REPORTS]` — direct URL access without it triggers `SH-5` (`403`) **even for `SA`** (`UC-12` 1a). Per `UC-18` & §4.1, accounting period management (`UI-14.d`) is directly reachable via `[CLOSE_PERIODS \| REOPEN_PERIODS]` (so an `SA` holding `REOPEN_PERIODS` without `VIEW_FINANCIAL_REPORTS` can still reopen a period). Both `UI-14.a` and `UI-14.d` define explicit `Home → UI-01` returns. Every KPI drills down `.a → .b → UI-10` (`BR-05`); exports `> 1,000` hand off `.c → SH-3 → UI-01` (`P7`). Period gate `.e` splits `Close [CLOSE_PERIODS & period in {OPEN, REOPENED}]` and `Reopen [REOPEN_PERIODS & period=CLOSED]` + checklist & mandatory reason. | Guarantees capability-based isolation (`P4`) across `UC-12` vs `UC-18` and atomic period-closing integrity. |
| **Staff & Configuration (`UI-15`, `UI-16`)** | `UI-15.a` enters via `[ASSIGN_CUSTOMERS \| MANAGE_ACCOUNTS]` with explicit `Home → UI-01` return, gates `.b` (`Invite/Edit/Deactivate`) on `[MANAGE_ACCOUNTS]` (grantable roles only, `UC-03` 3c), and supports direct tab switching `.a ↔ .c` and `.a ↔ .d` under `[ASSIGN_CUSTOMERS]` (matching `ui-15-staff-access.html`). `UI-16` enters via `[CONFIGURE_SYSTEM]` with explicit `Home → UI-01` return (no `EDIT_TEMPLATES` exit trap) and prospective L2 policy gate `.a`, while `UI-16.b` (ES/EN templates) is directly reachable via `UI-01 → UI-16.b [EDIT_TEMPLATES]` (`UC-13` 1b); zero "Run now" buttons (`P3`). | Enforces anti-escalation, prospective versioning (`FR13.3`), and least-privilege template editing. |
| **Read-Only Audit → Backup & L3 Restore (`UI-17`, `UI-18`)** | Both `UI-17.a` (`[INSPECT_AUDIT]`) and `UI-18` (`[CREATE_BACKUPS \| RESTORE_BACKUPS]`) are directly reachable from `UI-01` and `UI-16` and each has an explicit `Home → UI-01` return. `UI-17` (`.a`–`.d`) has **zero mutating transitions** (`UC-14` 5a); its sole operational handoff is `Go to Backup & recovery [CREATE_BACKUPS \| RESTORE_BACKUPS] → UI-18` (`UC-14` 6a/6b). `UI-18` provides the sole manual automation trigger (`Create manual backup [CREATE_BACKUPS]` → `.a`, `UC-21` 1a) and gates `UI-18.b` on `[RESTORE_BACKUPS & BackupStatus=VALID]` (`isRestorable()`, `UC-22` 2b). `Cancel [step <= 3]` leaves the target untouched (`4a`); Step 3 requires `[typed=target]`; post-restore validation ends in `RecoveryStatus=COMPLETED` or keeps billing **BLOCKED** under `RecoveryStatus=INCOMPLETE` (`UC-22` 6a–9a) with `Close [RecoveryStatus=INCOMPLETE] → UI-18` or `Inspect audit [RecoveryStatus=INCOMPLETE & INSPECT_AUDIT] → UI-17.c`. | Satisfies `P1`, `P2` Level `L3`, `P3`, and `NFR-05` (`RPO ≤ 24 h`, `RTO ≤ 4 h`). |

### 6.1 Canonical Guard Conditions & Access-Control Catalog

Every `[guard]` expression on the navigation diagrams uses the exact `Capability` and domain status enum literals from `class-diagram.pu` (verified automatically across both transition labels and state bodies by `scripts/validate-ui-traceability.cjs`) or a contract precondition from `UC-01`–`UC-22`:

| Guard Condition | Transitions Guarded | UI / Server Enforcement Behaviour | Trace |
| :--- | :--- | :--- | :--- |
| `[no session]` / `[session expired]` | `Unauth → UI-00`; `UI-01 → UI-00`; `SH-4 → UI-00` | Redirects to `UI-00` with session-expired banner (`SH-4` warns beforehand per `WCAG 2.2.1` and resumes active screen on `Stay signed in`). | `UC-01` 6b/6c, `FR6.1.3` |
| `[capability missing]` | `any direct URL → SH-5` | Navigation link hidden per `P4`; server always returns `403` (`SH-5`, incl. `SA` w/o Finance cap) with `[Back to workspace]`. | `FR6.2.5`, `UC-12` 1a |
| `[role in {AD, SA}]` | `UI-01 → UI-01.b`; `UI-12` admin-only notes | Maps directly to `User.isAdministrator()` in `class-diagram.pu`; hides alert rules and restricted notes from `OU`. | `UC-09` 1c, `UC-16` 4c, `FR7.2`, `FR12.1` |
| `[MANAGE_CUSTOMERS]` / `[IMPORT_CUSTOMERS]` | `UI-01/02/04 → UI-02`/`03`/`05.a` | `OU` scoped to assigned customers; `UI-05` hidden for `OU` and server-guarded. | `UC-02`, `FR6.2` |
| `[MANAGE_SUBSCRIPTIONS]` / `[DECIDE_ANNUAL_REVIEWS]` / `[CANCEL_SUBSCRIPTIONS]` | `UI-04 → UI-06`/`.d`; `UI-01/06 → UI-06.c`/`.d` | `OU` views read-only status / review-due alert; annual review decision & cancellation require dedicated capabilities on every entry path. | `UC-04`, `UC-10` |
| `[CREATE_INVOICES]` / `[ISSUE_INVOICES]` / `[SEND_INVOICES]` / `[CORRECT_INVOICES]` | `UI-01/04/07 → UI-08 → UI-09 → UI-10`/`.a` / `UI-08 (corr)` | Stage-specific capability enforcement across draft, legal commit, dispatch, and Series `R` corrections. | `UC-05`, `UC-15`, `UC-19`, `UC-20` |
| `[RECONCILE_PAYMENTS]` / `[REVERSE_RECONCILIATIONS]` | `UI-01/12 → UI-11`; `UI-11 → UI-11.b` | Allocation gated on payment capability; reversal separately restricted (`UI-11.b`). | `UC-07`, `FR3.1` |
| `[MANAGE_ISSUES]` / `[PAUSE_FOLLOW_UP]` | `UI-01/04/10/11 → UI-12`/`.a` | Missing `PAUSE_FOLLOW_UP` disables pause checkbox in `UI-12.a` with inline explanation (`UC-16` 5b). | `UC-16`, `UC-08` 3a |
| `[DECIDE_APPROVALS & approver != requester & within approver authority & version current]` / `[ApprovalStatus=APPROVED \| REJECTED]` | `UI-13 → UI-13.a`/`.b`; `UI-13 → UI-09` / `UI-08` | Buttons disabled on self-approval (`4a`; UI enforces strict `approver != requester` whenever an approval request is triggered under `selfApprovalThreshold` / approval policy per `FR11.1.1`); stale version prompts reload (`5a`); reassignment (`1a`) gated on `DECIDE_APPROVALS`; approved/rejected drafts route to `UI-09`/`UI-08`. | `UC-17` 1a/3a/4a/5a, `FR11.1.1`, `FR11.1.2` |
| `[VIEW_FINANCIAL_REPORTS]` / `[CLOSE_PERIODS]` / `[REOPEN_PERIODS]` | `UI-01 → UI-14.a`; `UI-01/14.a → UI-14.d`; `UI-14.d → UI-14.e` | Financial reports checked even for `SA` (`SH-5`); `UI-14.d` directly reachable for period-authority holders (`UC-18`); reopen strictly requires `REOPEN_PERIODS & period=CLOSED`. | `UC-12` 1a, `UC-18` |
| `[ASSIGN_CUSTOMERS]` / `[MANAGE_ACCOUNTS]` / `[CONFIGURE_SYSTEM]` / `[EDIT_TEMPLATES]` | `UI-01 → UI-15.a`/`UI-16`/`UI-16.b`; `UI-15.a → .b`/`.c`/`.d`; `UI-16 → .a`/`.b` | `UI-15.b` gated on `MANAGE_ACCOUNTS`, `.c`/`.d` on `ASSIGN_CUSTOMERS`; `EDIT_TEMPLATES`-only staff reach `UI-16.b` directly (`UC-13` 1b). | `UC-03`, `UC-13`, `FR6.3` |
| `[INSPECT_AUDIT]` / `[CREATE_BACKUPS]` / `[RESTORE_BACKUPS]` | `UI-01/16 → UI-17.a`/`UI-18`; `UI-17.a → UI-18`; `UI-18 → .a`/`.b`; `UI-18.b → UI-17.c` | Directly reachable from sidebar & observability links; `UI-17` never exposes execution controls (`P1`/`P3`); audit jump from `UI-18.b` requires `[INSPECT_AUDIT]`. | `UC-14`, `UC-21`, `UC-22` |
| `[valid & tax OK]` / `[!corrective \| period in {OPEN, REOPENED}]` / `[!requiresApproval \| hasCurrentApproval]` | `UI-08 → UI-09 → UI-10`; `UI-10/12 → UI-08 (corr)` | Red blocking checklist disables commit (`P6`) and links remediation (`UI-03` tax fix or `Submit for approval`); matches `AccountingPeriod.allowsFinancialChange(...)` (`UC-18` 7a). | `UC-05` 4a, `UC-15` 4c, `UC-18` 7a, `UC-19` 4a/5a |
| `[obligations=OK]` vs `[obligations=FAIL]` | `UI-06.d` confirmation & retry | `FAIL` disables `[Confirm cancellation]` (never displays `0 €`, `P7`) and enables `[Retry query]` / `[Keep pending]`. | `UC-10` 4a, `UC-11` |
| `[BackupStatus=VALID]`, `[step <= 3]`, `[typed=target]`, `[RecoveryStatus=COMPLETED \| INCOMPLETE]` | `UI-18 → UI-18.b`, cancel, complete & blocked exit | `Invalid` backups disable `Restore…` (`isRestorable()`, `UC-22` 2b); `Cancel [step <= 3]` leaves target untouched (`4a`); Step 3 locks commit until target name is typed (`P2` L3); `INCOMPLETE` keeps billing blocked (`6a`–`9a`). | `UC-22` 2b, 4a, 6a–9a |
| `[rows > 1000]` / `[items > 1000]` | `UI-02.a`, `UI-05.c`, `UI-10.a`, `UI-14.c → SH-3 → UI-01` | Hands off automatically to asynchronous `SH-3` background jobs tray and notifies `UI-01` upon completion. | `FR14`, `UC-12` 7a |
| `[has consent & valid phone]` | `UI-10.a` WhatsApp channel | WhatsApp dispatch selectable only when billing contact has explicit WhatsApp consent + valid number (`UC-20` 4a). | `FR1.1.5`, `FR2.7.1`, `UC-20` 4a |

### 6.2 Seamless User Journey Verification (Reachability, Dead-End & Loop Audit)

Per *Session 3.0 Slide 43* (*Primary Objective: Seamless User Journey*), every view of [`navigation-model.pu`](navigation-model.pu) is verified structurally by `scripts/validate-ui-traceability.cjs` (stripping PlantUML comments, normalizing `\n`, and parsing declared `state` nodes, state bodies, and non-hidden transitions per `$VIEW`):

- **1. Zero Unreachable Screens & Zero Sink Subgraphs (100% Forward & Reverse BFS Reachability):** Forward BFS from `[*]` (`Nav-0`, `Nav-1a`) and `UI-01` (`Nav-1b`, `Nav-2a`, `Nav-2b`, `Nav-3`) plus **reverse BFS back to `UI-01`** confirms **100% bidirectional reachability** across all 6 views: every top-level screen (`UI-00`–`UI-18`), nested sub-view (`UI-nn.x`), mobile reflow state (`UI-01-M`, `UI-13-M`), and global shell state (`Unauthenticated`, `SH-3`, `SH-4`, `SH-5`) is reachable from entry and can return cleanly to `UI-01` without RBAC exit traps.
- **2. Zero Dead Ends (100% Exit Coverage):** Every declared state node in all 6 views has **at least one explicit outgoing exit transition** (zero UML `/` return-packing; every modal/drawer/gate defines explicit `Cancel`, `Close`, `Back`, `Home`, or `Confirm` return arrows):
  - `SH-5` (`403 Access Denied`) → `[Back to workspace]` (`UI-01`).
  - `SH-4` (Session Expiry) → `[Stay signed in]` (resumes active screen via `[H]`, shown returning to `UI-01`) or `[Timeout or Sign out]` (`UI-00`).
  - `UI-08` (Composer) → non-destructive `[Cancel or Save draft]` (`UI-07`), `[Delete draft]` (`UI-08.a`), or `[Save & continue]` (`UI-09`).
  - `UI-10` (Read-only issued invoice) → `Invoices breadcrumb` (`UI-07`), `[Resend]` (`UI-10.a`), `[Report issue]` (`UI-12.a`), `[Create corrective]` (`UI-08`), or `[Fix contact]` (`ExtN1b`).
  - `UI-17` (Read-only audit) → `Home` (`UI-01`), tab cycling (`.a → .b → .c → .a`), event drawer open/close (`.c ↔ .d`), or `[Go to Backup & recovery]` (`UI-18`).
  - Blocking validation states (`UI-06`/`UI-08` missing tax → `UI-03`; `UI-06.d` `UC-11` failure → `[Retry query]` or `[Keep pending]`; `UI-09` closed period → `[Back to draft]` (`UI-08`); `UI-18.b` `RecoveryStatus=INCOMPLETE` keeps billing blocked and exits via `[Close → UI-18]` or `[Inspect audit [INSPECT_AUDIT] → UI-17.c]`).
- **3. Zero Infinite Loop Traps:** Every cycle in the graph has an explicit exit or convergence condition:
  - Login lockout (`UI-00`, 5 failed tries) expires automatically after 15 minutes or resolves via password recovery (`.a → .b → .c → UI-00`, with expired-link entries from `Unauthenticated`/`UI-00.b`/`UI-00.c` returning to `.a`).
  - Optimistic concurrency / stale-version self-loops (`UI-03` 7a, `UI-08` 6a, `UI-09` 3b, `UI-13` 5a) refresh server state on reload and permit `Cancel` / `Back` at all times.
  - Approval rejection (`UI-13 → UI-08 [ApprovalStatus=REJECTED]` or `UI-09 → UI-08`) carries a mandatory rejection reason so the requester can modify the draft, resubmit, or delete the unnumbered draft (`UI-08.a → UI-07`).
- **4. Desktop ↔ Mobile Responsive Equivalence (`NFR-02`):** On desktop (`≥ 1280 px`) and tablet (`768–1279 px`), `Global Shell Navigation` exposes all capability-filtered sidebar destinations. On mobile (`< 768 px`, `360×800`), declared responsive reflow states `UI-01-M` (`Nav-1a`) and `UI-13-M` (`Nav-2b`) transition bidirectionally on viewport width (`[< 768 px]` / `[>= 768 px]`), exposing the 4 highest-frequency hubs directly in the 5-item bottom tab bar and all remaining permitted routes in the `☰` drawer — preserving identical reachability and `NFR-01` click budgets across all viewports.

---

## 7. Out-of-Scope Guardrails ("What Is Deliberately Absent and Why") & Open Points

The controls below were intentionally omitted from all wireframes to preserve strict boundary fidelity with `requirements.md` and the use case contracts:

| Deliberately Absent from UI | Contract / Out-of-Scope Justification |
| :--- | :--- |
| Public sign-up link, customer portal, customer chat | Out of Scope (internal staff application only); `FR6.1.1`. |
| "Pay now" button, payment links, checkout gateway | Out of Scope: TurbineH only queries/reconciles payments, never processes checkout. |
| Payment receipt email to customer | Out of Scope; payment alerts are internal staff notifications only (`FR7`). |
| Currency conversion / "Total in EUR" rollup | Out of Scope; `UC-12` 3a keeps currencies strictly separate (`EUR` vs `USD`). |
| "Merge customers" button | `FR1.8` & Out of Scope; amber duplicate warning + explicit open/reactivate/new only. |
| Instalment plans or recurring cycles other than monthly | Out of Scope (`UC-04` / `UC-06` are monthly recurring only). |
| Marketing segments or campaign exports | Constraint `C11` & Out of Scope. |
| "Refund" trigger on corrective invoices | `UC-15` 8a & Out of Scope: corrective invoices adjust accounting balance only. |
| Manual or bulk "Mark as paid" button | `FR14.1.2`, `FR3.1.5`: `Paid` status comes strictly from verified payment allocations. |
| Edit or Delete controls on issued invoices | `FR2.3.4`, `C2`: immutability enforced by construction; changes go through `UC-15`. |
| "Run now" for monthly billing, reminders, or payment queries | `use-cases/README.md` §1 & #27: `UC-06`/`UC-08` have no primary actor (`P3`). |
| Scheduled restore or restore without typed confirmation | `UC-22`: a schedule never authorises restoration; Level `L3` typed gate required. |
| Edit or Delete controls on audit trail rows | `FR9.1.1`: append-only immutable audit log. |
| Budget or target comparison widgets on Finance dashboard | Out of Scope; `UC-12` 3b. |
| Quotations, e-signature, Verifactu, multi-issuer switcher, cost centres, historical-invoice import, anonymisation, Brain sync, simplified invoices, AI assistant, mandatory 2FA | Explicitly listed as Out of Scope in `requirements.md` (form defaults are deterministic rules, not AI). |
| API-client / credential provisioning UI | No use case defines it (`UC-11` assumes external client credentials are pre-provisioned). |

### 7.1 Open Contract Points (Flagged Honestly, Not Invented)

1. **Default responsible user on `OU` customer creation** (`FR1.5` / `UC-03`): whether a customer created by an `OU` is automatically assigned to that `OU` or requires `AD` assignment.
2. **Default holder of `REOPEN_PERIODS`** (`UC-18` / `UI-14.e`): whether restricted exclusively to `SA` or delegable to `AD`.
3. **External API credential provisioning** (`UC-11`): provisioned out-of-band in infrastructure until an administrative UC is specified.
4. **Policy `C4` (cancellation allowed with outstanding debt)** (`UI-06.d`): documented team decision pending formal client validation.

---

## 8. Handoff Contracts & Traceability to `#95` and `#97`

### 8.1 Navigation Model Integration Status (`#95` — Completed)

- **Integrated deliverable:** [`navigation-model.pu`](navigation-model.pu) has been authored and rendered (reproducibly via `node scripts/render-navigation-model.cjs`) into six A4-landscape figures — `doc/src/img/ui-navigation-model.png` (Overview) plus five modular workflow views (`ui-nav-auth-workspace.png`, `ui-nav-customers.png`, `ui-nav-invoicing.png`, `ui-nav-collections-approvals.png`, `ui-nav-operations.png`) — and integrated directly in §6 of this specification and `doc/ui-design/ui-design.pdf`.
- **Automated AST & graph verification:** `scripts/validate-ui-traceability.cjs` strips PlantUML comments, normalizes `\n`, parses all declared states, state bodies, and non-hidden transitions across all 6 `$VIEW` blocks, and verifies 100% forward BFS reachability, 100% reverse BFS reachability back to `UI-01` (zero sink subgraphs), 0 dead ends (no UML `/` return-packing), every uppercase guard token against `class-diagram.pu` `Capability` and domain status enums, declared mobile reflow states (`UI-01-M`, `UI-13-M`), global shell guards (`SH-3`, `SH-4`, `SH-5`), and per-view mandatory contract edges.

### 8.2 Handoff to `#97` — User Manual (`doc/src/user-manual/user-manual.md` → `doc/user-manual/user-manual.pdf`)

- **Current integration status:** Completed and on `main` — initial User Manual deliverable merged in PR `#102`, with final navigation-path alignment against §6 and second-reviewer sign-off completed in PR `#107` (`doc/src/user-manual/user-manual.md` → `doc/user-manual/user-manual.pdf`).
- **Image & ID reuse:** Reuse `doc/src/img/ui-*.png` directly; every page header's `? Help · Manual §UI-nn` links to the matching chapter. Chapters follow the sidebar sections, split by role (`OU`, `AD`, `SA`).
- **Frozen canonical button & action labels:** `Save & continue to issue` · `Issue invoice` · `Submit for approval` · `Resend` · `Create corrective invoice` · `Record cancellation` · `Confirm cancellation` · `Allocate payment` · `Reverse allocation` · `Approve` / `Reject` · `Close period` / `Reopen period` · `Create manual backup` · `Restore backup`.
- **FAQ seeds (directly from wireframe error states):** generic login & lockout (`UI-00`), reading vs resolving overdue alerts (`UI-01`), duplicate tax IDs without auto-merge (`UI-03.a`), CSV row errors (`UI-05.c`), obligations unavailable (`UI-06.d`), closed period blocks (`UI-09`/`UI-14.e`), bounced deliveries (`UI-10`), self-approval separation of duties (`UI-13`), and `403 Access denied` on Finance (`UI-14` / `SH-5`).
