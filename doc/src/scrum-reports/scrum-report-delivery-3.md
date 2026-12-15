# Scrum Report: Delivery 3

## 1. Team Identification

**Team Atrévete**

| Full Name | GitHub User | Role |
| --- | --- | --- |
| Encinas García, Héctor | `@HecTPlay` | Scrum Master |
| Ehmidi Álvarez, Adam Antonio | `@Toosahic` | Member |
| Inan, Deniz Klaastjerk | `@DenizUMA` | Member |
| Navas Ramos, Víctor | `@victornr1` | Member |
| Pérez Arcas, Pablo | `@ByCur` | Member |

### Scrum Master election

For Submission 3 the team elected Héctor Encinas García as Scrum Master, continuing the rotational system established across the project (Adam in Submission 1 → Deniz in Submission 2 → Héctor in Submission 3). The decision is based on the following criteria and evidence:

- **Role rotation and shared leadership:** Rotating the Scrum Master role across team members ensures that another member gains direct Scrum facilitation experience and prevents concentrating coordination overhead on the previous Scrum Masters (Adam and Deniz), freeing them to focus on complex technical deliverables (`#80`, `#81`, `#83`, `#94`, `#96`).
- **Immediate ownership of the Submission 2 feedback:** On `03/12/2026`, the day Submission 3 started, Héctor translated the entire Submission 2 evaluation report (grade **5.9**) into structured GitHub issues (`#78`–`#91`) with clear scopes, acceptance criteria, labels, priorities, and milestone assignments, and updated `README.md` (`#85`, PR `#92`) to establish the new team governance.
- **Schedule and review discipline:** Héctor guided the sprint cadence to finish technical deliverables before the deadline while keeping review checks in place—reorganizing the repository structure first (`#78`, PR `#93`), reviewing peer pull requests (`#98`, `#100`, `#102`, `#103`, `#105`, `#106`), and coordinating the two-reviewer cross-diagram consistency audit (`#84`, PR `#108`).
- **Consistent attendance and availability:** Héctor attended the in-person Sprint 6 working session (`08/12/2026`) and maintained continuous asynchronous follow-up across GitHub Projects and the team WhatsApp group throughout Sprints 6 and 7.

## 2. Work Organization

The team retained its weekly Scrum cadence on GitHub Projects (board **ADAP - Atrévete**, milestone **Submission 3: User Interface Design, Design Patterns, and Documentation**, delivery date **15/12/2026**) with branch protection enforced on `main` (every change must enter via a pull request reviewed and approved by at least one teammate).

Three concrete process changes were introduced specifically to address Section 1 (*Scrum Report*) of the Submission 2 evaluation feedback:

1. **Repository organization by architectural and diagram views (`#78`, PR `#93`):** Both `doc/` (final PDF deliverables) and `doc/src/` (editable Markdown, PlantUML, and wireframe sources) were reorganized into eight dedicated view folders (`architectural-view/`, `behavioral-diagrams/`, `data-design/`, `requirements/`, `scrum-reports/`, `structure-diagrams/`, `ui-design/`, and `user-manual/`), with all relative links and validation scripts updated so every artifact is easy to locate.
2. **Structured accountability beyond WhatsApp for asynchronous attendance:** In Submission 2, simply notifying Pablo via WhatsApp after missed meetings was insufficient and led to reassigning his sequence diagram (`#47`). In Submission 3, the team complemented active WhatsApp coordination with three operational safeguards:
   - **Self-contained Sprint Backlog issues** with explicit acceptance criteria, target files, and dependencies on GitHub Projects so tasks could be executed unambiguously without relying on informal chat summaries.
   - **Paired co-ownership** on `#97` (*User Manual*, assigned jointly to Pablo and Víctor) to encourage collaborative review and shared responsibility.
   - **Mandatory pull-request review gates** on `main` with multi-round feedback before merging.
   - *Outcome and residual issue:* Pablo did not attend the in-person session on `08/12`, but participated in the team WhatsApp group and delivered his assigned tasks (`#82` in PR `#102` and `#97` in PRs `#102` and `#107`) on time with no task revocations or reassignments. However, on PR `#102`, he allowed an AI coding agent (**Codex**) to author commits under a non-personal agent identity instead of retaining personal commit authorship. The team flagged this as a review issue, applied Squash & Merge after human review, and agreed on stricter commit-authorship rules (see Section 4).
3. **Human peer review over blind AI reliance (`#79`–`#84`):** Submission 2 feedback highlighted basic UML modeling errors and cross-diagram inconsistencies caused by unreviewed AI output despite having `scripts/check-design-consistency.py`. In Submission 3, automated validators were treated strictly as a minimum floor rather than a substitute for human inspection:
   - Every Submission 2 defect (`#79`–`#83`) was resolved in its own focused pull request and checked manually against course UML notation rules.
   - Complex pull requests (`#102`, `#103`, `#104`, `#106`, `#108`) underwent multiple peer-review rounds before approval.
   - Once all diagrams, patterns, UI artifacts, and documentation were merged, the team executed a **manual two-reviewer cross-diagram consistency audit (`#84`, PR `#108`)** covering ERD, Class, Component, Sequence, Architecture, UI Wireframes, Navigation Model, Design Patterns, and User Manual, and hardened `scripts/check-design-consistency.py` and `scripts/validate-class-diagram.cjs` (verified against 9/9 injected mutation tests).

### Follow-up on Delivery 2 Actions

Delivery 2 closed with five improvement actions for Submission 3. Their status during Sprints 6 and 7 was:

| Delivery 2 Action | Status | Evidence in Submission 3 |
| --- | --- | --- |
| Plan Sprint 6 with tasks small enough to open a PR within two days | Partly met | PR `#92` opened on `03/12`, but most Sprint 6 PRs (`#93`, `#98`–`#102`) opened on `08/12`–`09/12`, causing `#82`, `#83`, and `#84` to carry over to Sprint 7. |
| Review every PR within 24 hours and merge once approved | Mostly met | Most PRs (`#92`, `#93`, `#98`–`#101`, `#105`–`#110`) were reviewed and merged within 24 hours; multi-round reviews (`#102`, `#104`) spanned 2 days. |
| Share one PlantUML setup and export images in the same PR as the source | Partly met | Diagram images and PDFs were exported in each PR, but some exported artifacts remained outdated until rebuilt in PR `#108` (`er-diagram.pdf`) and PR `#110` (Submission 1 PDFs). |
| Keep running `check-design-consistency.py` and trace UI screens to UCs and classes | Met | `check-design-consistency.py` was kept running and extended in PR `#108` (`9/9` mutation tests); UI wireframes (`#94`) and navigation (`#95`) were traced to `UC-01`–`UC-22` and checked with `validate-ui-traceability.cjs`. |
| Name a backup owner for each task | Partly met | Paired co-ownership was used on `#97` (Pablo and Víctor), while other tasks kept a single owner; no task had to be reassigned. |

### Meetings and Coordination

Because the Submission 3 window overlapped with early-December holidays and intensive parallel diagramming, most day-to-day coordination ran asynchronously via GitHub pull requests, GitHub Projects, and the team WhatsApp group (where all five members, including Pablo, participated actively), anchored by one focused in-person working session:

**03/12/2026** (Submission 3 kickoff & Sprint 6 planning — asynchronous via GitHub Projects & WhatsApp)

* **Participants:** Héctor (facilitator) with feedback and confirmation from Adam, Deniz, Víctor, and Pablo via WhatsApp.
* **Topic:** Analysis of the Submission 2 evaluation report (grade **5.9**) and backlog setup for Submission 3.
* **Results:** Héctor decomposed the Submission 2 feedback and Submission 3 governance needs into issues `#78`–`#91` under Milestone *Submission 3*, updated `README.md` with the new Scrum Master assignment (`#85`, PR `#92`), and opened Sprint 6 (`03/12`–`09/12`) with `#78`–`#85`.

**08/12/2026 – 10:45 to 12:30** (In-person Sprint 6 working and progress session)

* **Participants:** Héctor, Adam, Deniz, Víctor.
* **Absent:** Pablo (coordinated asynchronously via his assigned Sprint Backlog issues and the team WhatsApp group).
* **Topic:** Executing and reviewing the Submission 2 feedback fixes and planning the core Submission 3 deliverables.
* **Results:** The team completed and cross-reviewed the bulk of the Submission 2 remediation (`#78` folder reorganization in PR `#93`, `#79` physical ER uniqueness in PR `#100`, `#80` class diagram notation/enums/`AnnotationTarget` in PR `#99`, and `#81` core classes/navigability/views in PR `#98`), and defined the four core Submission 3 deliverable issues (`#94`–`#97`, formally added to the backlog on `09/12`).

**09/12/2026 – 10/12/2026** (Sprint 6 review & retrospective / Sprint 7 planning — asynchronous via WhatsApp & GitHub Projects)

* **Participants:** All five members asynchronously (Héctor, Adam, Deniz, Víctor, Pablo).
* **Topic:** Closing Sprint 6, recording carry-over items, and scoping Sprint 7.
* **Results:** Sprint 6 closed with **6 of 9** tasks completed (`#78`, `#79`, `#80`, `#81`, `#85`, and `#94`, pulled into Sprint 6 and merged via PR `#101` on `09/12`). Three tasks carried over into Sprint 7: `#82` (component/architecture refactor, PR `#102` opened `09/12` and undergoing review), `#83` (sequence diagram activation boxes, sequenced after `#82`), and `#84` (manual cross-diagram consistency audit, intentionally held until all diagrams and patterns were merged). Sprint 7 (`10/12`–`15/12`) was planned with seven tasks (`#82`, `#83`, `#84`, `#86`, `#95`, `#96`, `#97`). Following the same policy as Submission 2, post-sprint packaging and presentation tasks (`#87`–`#91`) were kept on the Product Backlog outside sprint iterations.

**10/12/2026 – 13/12/2026** (Sprint 7 execution, multi-round PR reviews & retrospective — asynchronous via WhatsApp & GitHub PRs)

* **Participants:** All five members asynchronously (Héctor, Adam, Deniz, Víctor, Pablo).
* **Topic:** Delivering and peer-reviewing all remaining Submission 3 technical artifacts and completing the final consistency audit.
* **Results:** All six technical Sprint 7 tasks were reviewed across multiple rounds and merged to `main` by `13/12` (`PR #103` on `10/12`, `PR #102` on `11/12`, `PRs #104`–`#107` on `12/12`, and `PR #108` on `13/12`). On `14/12`, the Scrum Report (`#86`, PR `#109`) and the refresh of stale Submission 1 PDFs (`#87`, PR `#110`) were reviewed and merged ahead of the `15/12` delivery date.

### Product Backlog

Project board: **ADAP - Atrévete** (GitHub Projects). Milestone for all tasks: **Submission 3: User Interface Design, Design Patterns, and Documentation**.

| # | Task | Assignee | Priority | Labels | Sprint | Status (15/12/2026) | Depends on |
| --- | --- | --- | --- | --- | --- | --- | --- |
| #78 | Scrum: reorganize repository folders by architectural and diagram views | Héctor | High | `feedback`, `scrum` | Sprint 6 | Done (PR #93, 09/12) | – |
| #79 | Design: fix physical ER diagram constraints (`invoice_number` uniqueness) | Víctor | High | `feedback`, `design` | Sprint 6 | Done (PR #100, 09/12) | #78 |
| #80 | UML: class diagram – remove invalid stereotypes, fix enums, and redesign `AnnotationTarget` | Deniz | High | `feedback`, `design`, `uml` | Sprint 6 | Done (PR #99, 09/12) | #78 |
| #81 | UML: class diagram – complete core classes, fix bidirectional associations, and document views | Adam | High | `feedback`, `design`, `uml` | Sprint 6 | Done (PR #98, 09/12) | #78 |
| #82 | Design: architecture & component diagram – split God components, fix interfaces, client/server boundary, and intra-layer links | Pablo | High | `feedback`, `design`, `uml` | Sprint 6 → Sprint 7 | Done (PR #102, 11/12) | #78, #81 |
| #83 | UML: sequence diagrams – add missing activation boxes and review UML notation | Deniz | High | `feedback`, `design`, `uml` | Sprint 6 → Sprint 7 | Done (PR #105, updated PR #106, 12/12) | #82 |
| #84 | Review: manual cross-diagram consistency audit (ERD, Class, Component, Sequence) | All members (led by Héctor) | High | `feedback`, `design`, `review` | Sprint 6 → Sprint 7 | Done (PR #108, 13/12) | #79–#83, #94–#97 |
| #85 | Update README for Submission 3 | Héctor | Low | `scrum` | Sprint 6 | Done (PR #92, 03/12; updated PR #103, #108) | – |
| #94 | UI: graphical user interface wireframes traced to use cases (`UC-01` to `UC-22`) | Adam | High | `design`, `use-case` | Sprint 6 | Done (PR #101, 09/12; Decision 14 in PR #103) | #78 |
| #95 | UI: navigation modeling diagram (screens, transitions, and guard conditions) | Héctor | High | `design`, `uml` | Sprint 7 | Done (PR #104, 12/12) | #94 |
| #96 | Design Patterns: integrate >=4 GoF patterns into UML class diagram and document rationale | Deniz | High | `design`, `uml` | Sprint 7 | Done (PR #106, 12/12) | #80, #81, #83 |
| #97 | Documentation: create User Manual for TurbineH (`.pdf`) | Pablo, Víctor | High | `design` | Sprint 7 | Done (PR #102 & PR #107, 12/12) | #94, #95 |
| #86 | Scrum Report – Submission 3 | Héctor | High | `feedback`, `scrum` | Sprint 7 | Done (PR #109, 14/12; revised 15/12) | #78–#84, #94–#97 |
| #87 | Export Submission 3 artifacts to PDF in `doc/` | Héctor | Medium | `scrum` | After Sprint 7 | Done (PR #110, 14/12) | #84, #86 |
| #88 | Presentation – Submission 3 slides | All members | Medium | `scrum` | After delivery | Done (15/12) | #87 |
| #89 | Presentation – rehearsal with timer | All members | Medium | `scrum` | After delivery | Planned (presentation session) | #88 |
| #90 | Balls method peer evaluation – Submission 3 | All members | High | `scrum` | After delivery | Planned (presentation session) | – |
| #91 | Submit `.zip` + repo URL to Campus Virtual – Submission 3 | Héctor | High | `scrum` | After Sprint 7 | Planned (15/12) | #86, #87 |

## 3. Sprints Performed

### Sprint 6

* **Start date:** 03/12/2026
* **End date:** 09/12/2026
* **Sprint Goal:** Reorganize the repository by architectural/diagram views, resolve the Submission 2 evaluation feedback on core design models, update `README.md`, and start the Submission 3 UI wireframes.
* **Planned tasks:** Initially eight tasks on `03/12` (`#78`–`#85`). On `09/12`, the four core Submission 3 deliverable issues (`#94`–`#97`) were created and `#94` (UI wireframes) was pulled into Sprint 6 (`9` tasks total in Sprint 6).
* **Completed tasks (6/9):** `#85` README update for Submission 3 (PR `#92`, `03/12`), `#78` repository folder reorganization (PR `#93`, `09/12`), `#81` class diagram core classes, navigability, and views (PR `#98`, `09/12`), `#80` class diagram stereotypes, enums, and `AnnotationTarget` redesign (PR `#99`, `09/12`), `#79` physical ER diagram `invoice_number` uniqueness fix (PR `#100`, `09/12`), and `#94` GUI wireframes traced to `UC-01`–`UC-22` (PR `#101`, `09/12`). In addition, follow-up PR `#103` was opened on `09/12` (merged `10/12`) to align `UI-11` discrepancy wording with Decision 14 and refresh `README.md`.
* **Carried over to Sprint 7 (3/9):** `#82` architecture and component diagram refactor (PR `#102` opened `09/12`, requiring review fixes), `#83` sequence diagram activation boxes (dependent on stabilized components/interfaces from `#82`), and `#84` manual cross-diagram consistency audit (dependent on completing all diagram refactors and Submission 3 patterns).
* **Meetings held:** `03/12/2026` (async kickoff & planning), `08/12/2026` (`10:45`–`12:30`, in-person working session), and `09/12`–`10/12` (async review & retrospective). See Section 2.
* **Issues encountered:**
  - Moving `use-cases/` into `doc/src/behavioral-diagrams/` in PR `#93` left 26 outdated relative links in `notes/delivery2-use-case-handoff.md`, causing `node scripts/validate-use-cases.cjs` to fail during peer review.
  - Pablo missed the `08/12` in-person session, and PR `#102` (`#82`) required multi-round revisions after Adam's architectural review.
  - Sequence diagrams (`#83`) and the final consistency audit (`#84`) could not close before the component refactor (`#82`) and Submission 3 deliverables (`#95`–`#97`) were ready.
* **Solutions applied:**
  - All 26 relative links in `notes/delivery2-use-case-handoff.md` were updated in PR `#93` so `validate-use-cases.cjs` passed before merging.
  - Every feedback PR (`#98`, `#99`, `#100`, `#101`) was reviewed and merged on `09/12` so Sprint 7 could start on top of the reorganized repository and updated class/ER diagrams.
  - `#82`, `#83`, and `#84` were moved to Sprint 7 alongside `#95`, `#96`, `#97`, and `#86`.

#### Board Status at Sprint Planning

No capture of the Sprint Backlog board view was taken at Sprint 6 planning; the Product Backlog table below shows the initial Sprint 6 tasks (`#78`–`#85`), followed by the mid-sprint capture when `#94`–`#97` were added.

![Sprint 6 planning: Product Backlog table](../img/sprint6-planning-product-backlog.jpg)

![Sprint 6 mid-sprint: Submission 3 core deliverables added to backlog](../img/sprint6-s3-deliverables-added.png)

#### Board Status at Sprint Retrospective

![Sprint 6 retrospective: Sprint Backlog board (Done column)](../img/sprint6-retrospective-board-done.png)

![Sprint 6 retrospective: Sprint Backlog board (Todo carry-over column)](../img/sprint6-retrospective-board-todo.png)

![Sprint 6 retrospective: Product Backlog table](../img/sprint6-retrospective-product-backlog.jpg)

### Sprint 7

* **Start date:** 10/12/2026
* **End date:** 14/12/2026 (technical deliverables completed `13/12/2026`; Scrum Report finalized `14/12/2026` ahead of the `15/12/2026` delivery deadline)
* **Sprint Goal:** Finish the carried-over architecture and sequence diagram fixes (`#82`, `#83`), deliver the Submission 3 navigation model (`#95`), GoF design patterns (`#96`), and User Manual (`#97`), complete the manual cross-diagram consistency audit (`#84`), and finalize the Scrum Report (`#86`).
* **Planned tasks (7):** `#82`, `#83`, `#84` (carried over from Sprint 6), plus `#86`, `#95`, `#96`, and `#97`. Post-sprint PDF packaging (`#87`), final submission (`#91`), and presentation/peer-evaluation tasks (`#88`, `#89`, `#90`) remained outside Sprint 7 on the Product Backlog.
* **Completed tasks (status on 15/12/2026):**
  - `#82` architecture & component diagram refactor (PR `#102`, merged `11/12`, approved by Héctor) — split God components, fixed client/server boundary and intra-layer links, and drafted initial `#97`/`#84` notes.
  - `#95` UML navigation modeling diagrams & guard catalog (PR `#104`, merged `12/12`, approved by Deniz and Adam) — single-source PlantUML model with Overview + 5 modular views (`N1a`, `N1b`, `N2a`, `N2b`, `N3`) on A4-landscape pages, RBAC guard catalog, and AST forward/reverse reachability verification.
  - `#83` sequence diagram activation boxes & UML notation review (PR `#105`, merged `12/12`, approved by Héctor) — added activation bars to every receiving lifeline across all four sequence diagrams.
  - `#96` GoF design patterns integration & rationale (PR `#106`, merged `12/12`, approved by Héctor) — integrated **State**, **Observer**, **Strategy**, and **Adapter** into Class Diagram View `V8`, updated the sequence diagrams, class-diagram traceability, and `scripts/export-design-pdfs.py`, and authored `design-patterns.md` / `design-patterns.pdf`.
  - `#97` TurbineH User Manual (PR `#102` initial draft + PR `#107` merged `12/12`, approved by Adam) — role-based user manual aligned with `UI-00`–`UI-18` screen IDs and the navigation model.
  - `#84` manual cross-diagram consistency audit (PR `#108`, merged `13/12`, approved by Adam after reviews by Adam and Deniz) — resolved post-PR-`#106` drifts across ERD (`er-diagram.pu` + regenerated `er-diagram.png`/`er-diagram.pdf`), Class, Component (`component-allocation.md` V8 allocation), Sequence, and UI docs; hardened consistency validators (9/9 mutation tests caught, `0 problems` across all validators).
  - `#86` Scrum Report – Submission 3 (shown *In Progress* in the Sprint 7 retrospective board capture on `13/12`, merged via PR `#109` on `14/12` and revised on `15/12` following peer review). After Sprint 7, `#87` regenerated the two stale Submission 1 PDFs (`requirements.pdf` and `use-case-specification.pdf`, PR `#110`, merged `14/12`).
* **Meetings held:** Asynchronous daily coordination via WhatsApp and structured GitHub PR reviews (`10/12`–`13/12`). See Section 2.
* **Issues encountered:**
  - PR `#102` contained commits authored under a **Codex** AI-agent identity rather than Pablo's own Git identity.
  - PR `#106` (`#96`, GoF patterns) branched from PR `#105` (`#83`, sequence activation boxes), creating a merge-order dependency where merging `#106` first would have duplicated `#105`'s diff.
  - Multi-round reviews of PR `#104` (`#95`) surfaced navigation graph edge cases (`UI-04 -> UI-02` back-path, `ExtN1b -> UI-01` entry reachability, capability-free reverse BFS validation, and PlantUML label clipping).
  - The `#84` audit (PR `#108`) caught cross-diagram drifts after PR `#106`: a stale `er-diagram.pdf` missing `invoices.disputed`, a missing `notifications.channel` column, `audit_entries` drawn with mandatory `||` cardinality despite nullable `user_id`/`api_client_id` foreign keys, `AutomationRun.recordItem` called with 3 arguments in `sequence-monthly-generation.pu` instead of the 4 declared, an unguarded `Inv.markSent()` call in `sequence-issue-invoice.pu`, and V8 pattern classes not yet allocated in `component-allocation.md`.
* **Solutions applied:**
  - Enforced Squash & Merge on PR `#102` after human review and flagged commit authorship as a team rule.
  - Requested changes on PR `#106` until PR `#105` was approved and merged first, then verified `#106` against updated `main` before approving.
  - Iterated PR `#104` across three review rounds with Adam and Deniz until every navigation guard, reachability check, and landscape PDF page rendered without issues.
  - Executed three review passes on PR `#108` (`#84`), regenerating all affected diagram assets and PDFs and verifying the validator with 9/9 mutation tests (`0 problems`).

#### Board Status at Sprint Planning

![Sprint 7 planning: Sprint Backlog board](../img/sprint7-planning-board.jpg)

![Sprint 7 planning: Product Backlog table](../img/sprint7-planning-product-backlog.png)

#### Board Status at Sprint Retrospective

![Sprint 7 retrospective: Sprint Backlog board](../img/sprint7-retrospective-board.png)

![Sprint 7 retrospective: Product Backlog table](../img/sprint7-retrospective-product-backlog.png)

## 4. Issues and Risks

**Sprint 6**

* **Broken relative links after repository reorganization (`#78`).**
  * **Impact:** Moving `use-cases/` into `doc/src/behavioral-diagrams/` left 26 broken relative links in `notes/delivery2-use-case-handoff.md`, failing `node scripts/validate-use-cases.cjs`.
  * **Solution:** Peer review by Adam caught the failure before merging; Héctor updated all 26 links and re-verified the validator in PR `#93`.
  * **Status:** Resolved.
* **Reworking Submission 2 modeling errors caused by unreviewed AI output.**
  * **Impact:** Submission 2 scored **5.9** due to basic UML and ERD mistakes (`invoice_number` uniqueness, invalid stereotypes, `AnnotationTarget`, God components, missing activation boxes) that slipped past automated checks.
  * **Solution:** Decomposed every evaluation point into isolated, peer-reviewed issues (`#79`–`#83`) and planned a dedicated manual two-reviewer audit (`#84`) after all updates landed.
  * **Status:** Resolved.
* **Absence from the `08/12` in-person session.**
  * **Impact:** Pablo did not attend the in-person Sprint 6 working session (`10:45`–`12:30`), risking misalignment on `#82` and `#97`.
  * **Solution:** Applied the strengthened asynchronous workflow (self-contained GitHub issue specifications, paired co-ownership with Víctor on `#97`, mandatory PR review gates, and active WhatsApp coordination). Pablo completed both assigned deliverables on time without any task revocation.
  * **Status:** Mitigated.
* **Sprint 6 carry-over of `#82`, `#83`, and `#84`.**
  * **Impact:** Three of nine Sprint 6 tasks remained open on `09/12`, increasing Sprint 7 workload.
  * **Solution:** `#82` already had an open PR (`#102`), while `#83` and `#84` had technical dependencies on `#82` and `#96`. Moving them to Sprint 7 preserved execution order and avoided redundant rework.
  * **Status:** Resolved.

**Sprint 7**

* **Non-personal AI-agent (Codex) commit authorship in PR `#102`.**
  * **Impact:** Allowing Codex to author commits under its own identity obscured personal contribution records and risked weak manual verification of architectural changes.
  * **Solution:** Flagged urgently during PR `#102` review, resolved for integration via human review + Squash & Merge, and established an explicit team norm requiring personal commit authorship and manual verification of any AI-assisted edits.
  * **Status:** Mitigated.
* **Stacked PR dependency between `#83` (PR `#105`) and `#96` (PR `#106`).**
  * **Impact:** Merging PR `#106` before PR `#105` would have polluted the history and bypassed review sequencing on sequence diagram activation boxes.
  * **Solution:** Issued a `Request Changes` review on PR `#106` blocking it until PR `#105` was approved and merged first; once `#105` landed, `#106` was re-verified and merged the same day.
  * **Status:** Resolved.
* **Navigation model reachability edge cases and diagram rendering layout (`#95`).**
  * **Impact:** Early revisions of `navigation-model.pu` had subtle reachability gaps (`UI-04 -> UI-02`, `ExtN1b -> UI-01`) and cramped portrait rendering that risked unreadability in `ui-design.pdf`.
  * **Solution:** Multi-round reviews with Adam and Deniz refined the graph, added capability-free reverse BFS validation to `scripts/validate-ui-traceability.cjs`, and exported navigation views onto dedicated A4-landscape pages.
  * **Status:** Resolved.
* **Cross-diagram drifts and stale exported assets caught during `#84`.**
  * **Impact:** After merging PR `#106`, mismatches remained across the ER diagram (stale `er-diagram.png`/`er-diagram.pdf` missing `invoices.disputed`, missing `notifications.channel`, and `audit_entries` drawn as `||` with nullable FKs), sequence diagrams (`recordItem` called with 3 vs. 4 arguments and unguarded `markSent()`), and `component-allocation.md` (missing V8 pattern allocation).
  * **Solution:** Executed a manual two-reviewer cross-diagram audit (PR `#108`), aligned all affected diagrams and PDFs, and hardened `scripts/check-design-consistency.py` and `scripts/validate-class-diagram.cjs` (9/9 mutation tests caught; `0 problems`).
  * **Status:** Resolved.
* **Remaining packaging and oral presentation risk (`#89`–`#91`).**
  * **Impact:** Submission 2 feedback (§6) noted over-reliance on reading a script during the oral presentation. Separately, two stale Submission 1 PDFs (`doc/requirements/requirements.pdf` and `doc/behavioral-diagrams/use-case-specification.pdf`) were flagged during `#84` and regenerated in `#87` (PR `#110`, merged `14/12`), and the visual presentation slides (`#88`) were finalized on `15/12`.
  * **Solution:** Packaging and submission (`#91`) are scheduled for `15/12`, followed by a script-free timed rehearsal (`#89`) where each member defends their artifacts and design decisions, and the Balls method peer evaluation (`#90`).
  * **Status:** Open (mitigation scheduled).

## 5. Final Assessment

### Review and Retrospective

**Delivered.** By `13/12/2026` (two days before the `15/12` delivery deadline), all Submission 2 remediation items (`#78`–`#84`) and all mandatory Submission 3 technical deliverables (`#94`–`#97`) were peer-reviewed and merged into `main`:
- Reorganized repository by architectural and diagram views (`#78`).
- Corrected physical ER diagram (`#79`), UML class diagram (`#80`, `#81`), layered architecture & component diagram (`#82`), and four UML sequence diagrams with activation boxes (`#83`).
- Complete GUI wireframes (`UI-00`–`UI-18`, 25 responsive HTML/PNG captures) traced bidirectionally to `UC-01`–`UC-22` (`#94`), plus the UML navigation model (Overview + 5 modular views `N1a`–`N3`, RBAC guard catalog, AST reachability verification) (`#95`).
- Four GoF design patterns (**State**, **Observer**, **Strategy**, **Adapter**) integrated into Class Diagram View `V8`, sequence diagrams, class-diagram traceability, and `design-patterns.pdf` (`#96`).
- Role-based **User Manual** aligned with UI wireframes and navigation paths (`#97`).
- Manual two-reviewer cross-diagram consistency audit (`#84`) — including V8 pattern allocation in `component-allocation.md` and hardened validators passing with `0 problems` (9/9 mutation tests caught).

On `14/12/2026`, this Scrum Report (`#86`, PR `#109`; revised on `15/12`) and the refreshed Submission 1 PDFs (`#87`, PR `#110`) were reviewed and merged into `main`. On `15/12/2026`, the Submission 3 presentation slides (`#88`) were finalized.

**What went well.**

* **Multi-round human peer reviews:** All 15 Submission 3 pull requests (`#92`–`#93`, `#98`–`#110`) were reviewed and approved before merging to `main`. Reviews caught defects before integration (26 broken links in `#93`, component boundary issues in `#102`, navigation edge cases in `#104`, stacked-PR ordering in `#106`, and ERD/sequence drifts in `#108`).
* **No task revocations and improved asynchronous delivery:** Unlike Submission 2, self-contained backlog issues, paired co-ownership on `#97`, and continuous WhatsApp coordination kept all five members delivering on schedule with no reassignments.
* **Early technical completion:** Finishing all technical deliverables and the cross-diagram audit by `13/12` avoided the last-minute crunch seen in Submission 2 and left buffer time (`14/12`–`15/12`) for the Scrum Report (`#86`), PDF refresh (`#87`), and submission packaging (`#91`).
* **Stronger automated checks:** Hardening `check-design-consistency.py`, `validate-class-diagram.cjs`, and `validate-ui-traceability.cjs` (verified with mutation testing) made cross-artifact validation a repeatable complement to manual peer review.

**What did not go well.**

* **Commit authorship lapse on PR `#102`:** Allowing Codex to author commits under a non-personal identity created an avoidable authorship/accountability risk that had to be caught and corrected during PR review.
* **Persistent in-person meeting absence:** Pablo missed the single in-person working session (`08/12`), meaning synchronous alignment remained limited to four members even though asynchronous execution improved.
* **Late carry-over from Sprint 6:** Concentrating PR openings around `08/12`–`09/12` caused three tasks (`#82`, `#83`, `#84`) to roll into Sprint 7, compressing review cycles between `11/12` and `13/12`.
* **Stale PDF exports from earlier iterations:** Some exported PDFs (`er-diagram.pdf` before PR `#108`, and Submission 1 `requirements.pdf` / `use-case-specification.pdf` rebuilt in PR `#110`) lagged behind their Markdown/PlantUML sources until explicitly audited.

### Actions for Remaining Delivery Steps and Presentation

To close Submission 3 and address the remaining evaluation points (including Submission 2 Feedback §6 on the oral presentation), the team will:

1. **Finalize this Scrum Report revision and submit on time (`#86`, `#91`, `15/12`):** Merge this revised Scrum Report PDF, run all validation scripts one final time (`0 problems`), build the `.zip` archive mirroring the reorganized `doc/` structure, and submit the archive and repository URL to Campus Virtual before the `15/12/2026` deadline.
2. **Run a timed rehearsal without reading a script (`#89`):** Practice the delivery using the finalized visual slides (`#88`) with a timer so each member can explain and defend their own artifacts and design decisions in response to questions.
3. **Complete the Balls method peer evaluation (`#90`):** Reflect each member's technical contributions, review effort, and adherence to team norms (including authorship and attendance) during the presentation session.
