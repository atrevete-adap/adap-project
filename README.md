# TurbineH — Internal Invoicing & Payment Tracking System

> **Course:** Application Analysis and Design (Grado en Ingeniería Informática, Plan 2023)  
> **Institution:** E.T.S. de Ingeniería Informática — Universidad de Málaga (UMA)  
> **Academic Year:** 2026/2027  
> **Team:** Atrévete  
> **Current submission:** Submission 3: User Interface Design, Design Patterns, and Documentation (delivery date: December 15, 2026)  
> **Previous submissions:** Submission 2 — System Design (delivered, November 17, 2026); Submission 1 — Requirements Analysis and Use Cases (delivered, week of October 20, 2026)  

---

## 1. Project Overview (Case Study)
**TurbineH** is an early-stage Artificial Intelligence startup developing the *Brain Operative System*, an intelligence orchestration platform for enterprises. Currently, TurbineH manages its B2B customer subscriptions, one-off services, invoice generation, and payment collection manually.

This project models and designs an **independent, internal responsive web application** for TurbineH's administrative staff to:
- Register and manage corporate customers and their contact persons (via manual entry or CSV import) with logical deletion policies.
- Generate and issue standard corporate **PDF invoices** (both **one-off** and **monthly recurring** subscriptions tiered by customer annual revenue) in under one minute.
- Automate **payment tracking and reconciliation** by querying a payment source and receiving its payment events (Stripe, simulated), with other sources such as Revolut or a bank account addable later.
- Execute automated **payment reminder workflows** (a reminder on day 3 after issuance, another on the due date, then every 2–3 days while overdue, by email and by WhatsApp when the contact consents) and notify the responsible internal user.
- Enforce **role-based access control** (*Super Administrator*, *Administrator*, and *Operational User* limited to their assigned customers), protect issued invoices through corrective invoices and administrative period closing, and stop recurring billing on cancellation while collection of previous debt continues (outstanding obligations can be queried through an API).

---

## 2. Team Members — Group "Atrévete"

| Full Name | GitHub User | Submission 1 | Submission 2 | Submission 3 |
| :--- | :--- | :--- | :--- | :--- |
| **Adam Antonio Ehmidi Álvarez** | `@Toosahic` | Scrum Master | Team Member | Team Member |
| **Héctor Encinas García** | `@HecTPlay` | Team Member | Team Member | Scrum Master |
| **Deniz Klaastjerk Inan** | `@DenizUMA` | Team Member | Scrum Master | Team Member |
| **Víctor Navas Ramos** | `@victornr1` | Team Member | Team Member | Team Member |
| **Pablo Pérez Arcas** | `@ByCur` | Team Member | Team Member | Team Member |

- **Project Board (GitHub Projects):** [ADAP - Atrévete](https://github.com/orgs/atrevete-adap/projects)
- **Workflow:** every change reaches `main` through a pull request reviewed by another member (branch protection on `main`).

---

## 3. Repository Structure

- `doc/` — Final deliverables in PDF format, organized by view:
  - `doc/architectural-view/` — `architecture.pdf`, `component-diagram.pdf` (runtime boundaries, application contracts, integration ports and repositories).
  - `doc/user-manual/` — `user-manual.pdf` (role-based guidance with annotated wireframes).
  - `doc/structure-diagrams/` — `domain-model.pdf`, `class-diagram.pdf` (View Map, complete Overview and eight modular views V1–V8, V8 = design patterns), `class-diagram-traceability.pdf` (Reading Guide and Traceability), `design-patterns.pdf` (the four GoF patterns: State, Observer, Strategy, Adapter).
  - `doc/behavioral-diagrams/` — `use-case-diagram.pdf`, `use-case-specification.pdf`, `sequence-diagrams.pdf` (four scenarios).
  - `doc/data-design/` — `er-diagram.pdf`.
  - `doc/ui-design/` — `ui-design.pdf` (annotated GUI wireframes traced to `UC-01`–`UC-22`, role/capability matrix, `NFR-01`/`NFR-02` rationale, UML navigation model with Overview + modular views N1a, N1b, N2a, N2b, N3 on A4-landscape pages, guard catalog, AST forward/reverse reachability verification, and out-of-scope guardrails).
  - `doc/requirements/` — `requirements.pdf`.
  - `doc/scrum-reports/` — `scrum-report.pdf`, `scrum-report-delivery-2.pdf`, `scrum-report-delivery-3.pdf`.
- `doc/src/` — Editable source files, mirroring the same view folders:
  - `doc/src/architectural-view/` — `architecture.md`, `component-diagram.pu` and `component-allocation.md` (workflow modules, classes and ports).
  - `doc/src/user-manual/` — `user-manual.md` (editable user manual aligned with the UI screen IDs).
  - `doc/src/structure-diagrams/` — `domain-model.pu`, `class-diagram-view-map.pu`, `class-diagram.pu` (one source, Overview + V1–V8 modular views), `class-diagram-traceability.md` (Reading Guide and Traceability) and `design-patterns.md` (pattern rationale and code examples).
  - `doc/src/behavioral-diagrams/` — `use-case-diagram.pu`, [`use-cases/`](doc/src/behavioral-diagrams/use-cases/README.md) (Cockburn contracts UC-01 to UC-22 with index and traceability; `use-case-specification.md` redirects to this index), and `sequence-*.pu`.
  - `doc/src/data-design/` — `er-diagram.pu`.
  - `doc/src/ui-design/` — [`ui-design.md`](doc/src/ui-design/ui-design.md), [`navigation-model.pu`](doc/src/ui-design/navigation-model.pu) (single-source PlantUML navigation model: Overview + Views N1a, N1b, N2a, N2b, N3), and `wireframes/` (25 editable mid-fidelity HTML wireframes sharing `wireframe.css`).
  - `doc/src/requirements/` — `requirements.md` (Business, User, Functional with sub-requirements and MoSCoW priorities, Non-Functional Requirements, contradictions and out-of-scope items).
  - `doc/src/scrum-reports/` — `scrum-report.md` (Submission 1), `scrum-report-delivery-2.md` (Submission 2), and `scrum-report-delivery-3.md` (Submission 3).
  - `doc/src/img/` — Exported diagram images (including the `pattern-*.svg` figures), rendered UI wireframes (`ui-*.png`), and GitHub Projects board screenshots.
- `notes/` — Coordination and review notes; not part of the deliverables.
- `scripts/validate-use-cases.cjs` — `node scripts/validate-use-cases.cjs` checks the use case contracts' structure, links and traceability against the requirements.
- `scripts/validate-class-diagram.cjs` — `node scripts/validate-class-diagram.cjs` checks the class diagram's consistency with the domain model and the use cases.
- `scripts/validate-ui-traceability.cjs` — `node scripts/validate-ui-traceability.cjs` checks `UC-01`–`UC-22` ↔ `UI-00`–`UI-18` bidirectional traceability, wireframe HTML/PNG completeness, navigation-model AST reachability/dead-ends/RBAC guards, relative links and `doc/ui-design/ui-design.pdf`.
- `scripts/render-navigation-model.cjs` — `node scripts/render-navigation-model.cjs` renders all 6 `$VIEW` navigation diagrams from `doc/src/ui-design/navigation-model.pu` into `doc/src/img/ui-nav*.png`.
- `scripts/render-wireframes.cjs` — `node scripts/render-wireframes.cjs` renders all `doc/src/ui-design/wireframes/ui-*.html` files to 2x PNGs in `doc/src/img/` and verifies zero horizontal overflow on `360×800` mobile captures.
- `scripts/export-ui-pdf.cjs` — `node scripts/export-ui-pdf.cjs` exports `doc/src/ui-design/ui-design.md` to `doc/ui-design/ui-design.pdf`.
- `scripts/check-design-consistency.py` — `python3 scripts/check-design-consistency.py` checks class, component and sequence contracts, dependencies and ports.
- `scripts/export-design-pdfs.py` — regenerates `architecture.pdf`, `component-diagram.pdf`, `sequence-diagrams.pdf`, `domain-model.pdf`, `class-diagram.pdf`, `class-diagram-traceability.pdf`, `design-patterns.pdf`, `er-diagram.pdf`, and `user-manual.pdf`. Run `python3 scripts/export-design-pdfs.py --help` for the required tools and options.
- `README.md` — Project overview and documentation index.
- `.gitignore` — Git ignore rules.

---

## 4. Submission 3: User Interface Design, Design Patterns, and Documentation (delivery date: December 15, 2026)

Status as of 15/12/2026. Work addresses the Submission 2 evaluation feedback (#78–#84) alongside the Submission 3 mandatory deliverables and Scrum tracking (#85–#91, #94–#97).

| Work Item | Issue | Status |
| :--- | :--- | :--- |
| Reorganize repository folders by architectural and diagram views | #78 | Done (PR #93) |
| Fix physical ER diagram constraints (`invoice_number` uniqueness) | #79 | Done (PR #100) |
| UML class diagram: remove invalid stereotypes, fix enums, and redesign `AnnotationTarget` | #80 | Done (PR #99) |
| UML class diagram: complete core classes, fix bidirectional associations, and document views | #81 | Done (PR #98) |
| Architecture & component diagram: split God components, fix interfaces, client/server boundary, and intra-layer links | #82 | Done (PR #102) |
| UML sequence diagrams: add missing activation boxes and review UML notation | #83 | Done (PR #105, updated in PR #106) |
| Manual cross-diagram consistency audit (ERD, Class, Component, Sequence) | #84 | Done (PR #108) |
| UI: graphical user interface wireframes traced to use cases (UC-01 to UC-22) | #94 | Done (PR #101, Decision 14 in PR #103) |
| UI: navigation modeling diagram (screens, transitions, and guard conditions) | #95 | Done (PR #104) |
| Design Patterns: integrate >=4 GoF patterns into UML class diagram and document rationale | #96 | Done (PR #106) |
| Documentation: create User Manual for TurbineH (`.pdf`) | #97 | Done (PR #102, PR #107) |
| Update README for Submission 3 | #85 | Done (PR #92, updated in PR #103, PR #108) |
| Scrum Report – Submission 3 | #86 | Done (PR #109, revised 15/12) |
| Export Submission 3 artifacts to PDF in `doc/` | #87 | Done (PR #110) |
| Presentation – Submission 3 slides | #88 | Done |
| Presentation – rehearsal with timer | #89 | Open |
| Balls method peer evaluation – Submission 3 | #90 | Open |
| Submit `.zip` + repo URL to Campus Virtual – Submission 3 | #91 | Open |

| Sprint | Dates | Goal |
| :--- | :--- | :--- |
| Sprint 6 | 03/12 – 09/12 | Reorganize repository folders, resolve Submission 2 feedback on core models, update README, and start UI wireframes. |
| Sprint 7 | 10/12 – 14/12 | Complete architecture/sequence refactors, navigation model, GoF patterns, User Manual, cross-diagram consistency audit, and Scrum Report. |

---

## 5. Submission 2 — System Design (delivered)

Status as of 15/11/2026. Each artifact is tracked as an issue on the project board.

| Artifact | Source (`doc/src/`) | Issue | Status |
| :--- | :--- | :--- | :--- |
| Domain model | `structure-diagrams/domain-model.pu` | #42 | Done |
| Architecture pattern and rationale | `architectural-view/architecture.md` | #43 | Done |
| Physical Entity-Relationship diagram | `data-design/er-diagram.pu` | #44 | Done (PR #73) |
| UML class diagram | `structure-diagrams/class-diagram.pu`, `structure-diagrams/class-diagram-traceability.md` | #45 | Done |
| UML component diagram | `architectural-view/component-diagram.pu` | #46 | Done |
| UML sequence diagram: monthly invoice generation | `behavioral-diagrams/sequence-monthly-generation.pu` | #48 | Done |
| UML sequence diagram: prepare, issue and send an invoice | `behavioral-diagrams/sequence-issue-invoice.pu` | #47 | Done |
| UML sequence diagram: reconcile a payment | `behavioral-diagrams/sequence-reconcile-payment.pu` | #49 | Done |
| UML sequence diagram: cancellation with debt query | `behavioral-diagrams/sequence-cancellation.pu` | #50 | Done (PR #75) |
| Consistency check across the design artifacts | `scripts/check-design-consistency.py`, decisions in `structure-diagrams/class-diagram-traceability.md` (Section 4) | #51 | Done (final check 15/11: 0 problems) |
| Scrum Report (Markdown + PDF) | `scrum-reports/scrum-report-delivery-2.md` and `doc/scrum-reports/scrum-report-delivery-2.pdf` | #53 | Final version in PR #39 |

The feedback on Submission 1 that affects the design was applied first, in Sprint 3 (#27–#38): Functional Requirements consolidated into 80 parent FRs with sub-requirements and MoSCoW priorities on the parents, User Requirements in standard format with UR → FR traceability, measurable NFRs, use case diagram notation fixes, and the Time actor replaced by the system Scheduler.

| Sprint | Dates | Goal |
| :--- | :--- | :--- |
| Sprint 3 | 28/10 – 04/11 | Apply the Submission 1 feedback that the design builds on. |
| Sprint 4 | 04/11 – 11/11 (extended during 11/11) | Complete the design core: domain model, architecture, ER, class and component diagrams. |
| Sprint 5 | 11/11 – 17/11 | Sequence diagrams, consistency check, PDFs, presentation and submission. |

---

## 6. Submission 1 — Requirements Analysis and Use Cases (delivered)

Requirements document, UML use case diagram, use case specifications and Scrum Report, exported to `doc/` and submitted in the week of October 20, 2026.
