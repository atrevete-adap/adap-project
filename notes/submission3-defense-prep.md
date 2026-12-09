# Presentation and rehearsal contribution (#88, #89)

Suggested architecture segment for Pablo. Recheck labels and images after the final team merge.

| Slide | Visual | Spoken point |
|---|---|---|
| Architecture at a glance | Deployment and ingress view | Browser displays; server makes authorised decisions. Staff, Brain and provider events have different entry contracts. |
| Modularity through one example | Application collaboration: Subscription Lifecycle → Debt Inquiry | Cancelling stops recurrence. Checking old obligations stays a separate read-only service. |
| Why the design matters | Issuance → Delivery, using the class and sequence diagrams | Number and original PDF are preserved; an email retry does not issue another invoice. |

Aim for about 90 seconds for this segment, then adapt it to the team's actual time limit. Rehearsal 1: time each section and check slide labels against final artifacts. Rehearsal 2: answer questions without reading, including why the Scheduler is internal, who provides each interface, and how the class and component views describe different levels of the same design.

No rehearsal, team sign-off or evaluation submission is recorded here. #90 requires individual teammate evaluations for Submission 3 during the course session; do not reuse Submission 1 points as if they were current assessments.
