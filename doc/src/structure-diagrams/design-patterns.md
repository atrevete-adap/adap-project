# Design Patterns

Submission 3 asks for at least four design patterns integrated into the Submission 2 class diagram, with a justification for each, a complete overview diagram and code where it helps. TurbineH uses four GoF patterns from Sessions 3.3 and 3.4:

| # | Pattern | Type | Problem it solves in TurbineH | Requirements | Course |
| --- | --- | --- | --- | --- | --- |
| P1 | **State** | Behavioral | What an invoice may do depends on its status | BR-06, FR2.3, FR2.3.1, FR2.8, FR3.5 | Session 3.4, slides 26–34 |
| P2 | **Observer** | Behavioral | Many business events must reach users and alert rules | FR7, FR7.1, FR7.2 | Session 3.4, slides 4–15 |
| P3 | **Strategy** | Behavioral | A commercial exception changes how a recurring invoice is priced | FR5.2, FR5.2.2 | Session 3.4, slides 16–25 |
| P4 | **Adapter** | Structural | External providers have APIs the domain cannot use directly | FR3, FR2.7.1, NFR-07 | Session 3.3, slides 4–12 |

**Where to find them.** All four are in [class-diagram.pu](class-diagram.pu): view **V8 Design Patterns** (page 10 of `class-diagram.pdf`) shows them with notes containing code, and the **Overview** (page 2) shows the complete system with the patterns in place. Each pattern is described below with the anatomy from Session 3.1 (slide 11): intent, motivation, structure and a code example. Design decisions 15–18 in the [reading guide](class-diagram-traceability.md) summarise them.

---

## P1 State: the invoice lifecycle

**Intent.** Let an object change its behaviour when its internal state changes, so that it looks as if it changed its class (Session 3.4, slide 34).

**Motivation.** An invoice moves through `DRAFT`, `PENDING_APPROVAL`, `ISSUED`, `SENT`, `OVERDUE`, `PAID`, `UNCOLLECTIBLE` and `RECTIFIED` (FR2.3). The same operation means different things in each state:

- A draft can be edited; an issued invoice cannot, because issued fiscal data is frozen (BR-06).
- `refreshPaymentStatus()` must move an issued invoice to `OVERDUE` or `PAID` automatically (FR2.3.1), and back again when a reconciliation is reversed (B2), but must do nothing on a draft.
- A correction can start from any issued invoice, but never from a corrective invoice (FR2.8, decision 1).

Without the pattern, each of these `Invoice` methods needs its own `if (status == ...)` chain. That is the "conditional state-handling" problem of slide 27: the checks are scattered, and adding a state means editing every method.

#### Structure

![State pattern in V8](../img/pattern-state.svg)

*Preview. The full-size vector figure is at the end of the PDF; the same classes are on page 10 of `class-diagram.pdf`.*

| Course role (slide 29) | TurbineH class |
| --- | --- |
| Context | `Invoice`, with `- state: InvoiceState` and `changeState(next)` |
| State interface | `InvoiceState`, with default behaviour (below) |
| Shared intermediate classes (slide 31) | `IssuedInvoiceState` (one balance rule for every issued state) and `OpenInvoiceState` (the invoice can still be collected) |
| Concrete states | `DraftState`, `PendingApprovalState`, `IssuedState`, `SentState`, `OverdueState`, `PaidState`, `UncollectibleState`, `RectifiedState` |

**Default behaviour.** `InvoiceState` gives every operation a Java default method. An operation that a state does not override throws `IllegalStateException`. Four defaults are harmless instead: `recordSent`, `refreshPaymentStatus` and `correctionIssued` do nothing, and `isCollectible` returns false. So a state class only lists what it allows. For example, `editDraft` and `issue` are refused in every issued state without any code there (BR-06).

**Who triggers each transition.**

- `DRAFT → PENDING_APPROVAL`: UC-17. When issuance needs an approval, `InvoicingController` stops before `issue()` (see the issue-invoice sequence diagram) and `ApprovalController.requestApproval` calls `invoice.submitForApproval()`. `issue()` itself never asks for approval.
- `→ ISSUED`: `issue()` in Draft (no approval needed) or in Pending approval (with a current approval).
- `ISSUED → SENT`: `InvoicingController.sendInvoice` calls `invoice.markSent()` after the first dispatch (FR2.7). A failed delivery does not change the state (FR2.7.4).
- Balance changes: `refreshPaymentStatus(now)`, called after an allocation, after `reverseReconciliation` (B2) and by the daily overdue check (FR2.3.1).
- Corrections: `createCorrection` only creates a linked corrective draft; the original does not change (§5.2). When that correction is issued, `linkCorrection` calls `correctionIssued(now)` on the original.

What each state allows ("refused" = the default exception):

| Operation | Draft | Pending approval | Issued | Sent / Overdue | Paid | Uncollectible | Rectified |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `editDraft` | yes | yes (back to Draft, approval no longer valid) | refused (BR-06) | refused | refused | refused | refused |
| `submitForApproval` | to Pending approval (UC-17) | refused | refused | refused | refused | refused | refused |
| `issue` | yes, if no approval is needed | yes, with a current approval | refused | refused | refused | refused | refused |
| `recordSent` | no effect | no effect | to Sent | no effect | no effect | no effect | no effect |
| `refreshPaymentStatus` | no effect | no effect | balance 0 → Paid; past due → Overdue | same as Issued | balance > 0 again (reversal, B2) → Issued, Sent or Overdue | no effect | balance > 0 again → Issued, Sent or Overdue; balance 0 → stays Rectified |
| `correctionIssued` | no effect | no effect | balance 0 → Rectified, otherwise Issued, Sent or Overdue (decision 13) | same as Issued | same as Issued | no effect | same as Issued |
| `createCorrection` | refused | refused | linked corrective draft (FR2.8) | same | same | same | same (a further correction of the same original, decision 1) |
| `markUncollectible` | refused | refused | yes, with approval (FR3.5, FR11) | yes, with approval | refused | refused | refused |

`createCorrection` is refused in every state when the invoice is itself corrective (decision 1). Recovering an uncollectible invoice is not a requirement, so no transition leaves `UNCOLLECTIBLE`.

#### Code example

```java
public class Invoice {                         // Context
    private InvoiceStatus status;              // persisted (ER invoices.status)
    private InvoiceState state = new DraftState();

    public void applyDraftEdit(InvoiceProposal p, int expectedVersion) {
        state.editDraft(this, p, expectedVersion);
    }
    void changeState(InvoiceState next) {      // called only by the states
        state = next;
        status = next.status();
    }
}

public interface InvoiceState {
    InvoiceStatus status();
    default boolean isCollectible() { return false; }
    default void editDraft(Invoice i, InvoiceProposal p, int v) { throw refused("editDraft"); }
    default void recordSent(Invoice i) { }                        // no effect
    default void refreshPaymentStatus(Invoice i, DateTime now) { } // no effect
    default void correctionIssued(Invoice i, DateTime now) { }    // no effect
    // ... issue, submitForApproval, createCorrection, markUncollectible: refused
}

abstract class IssuedInvoiceState implements InvoiceState {
    public void refreshPaymentStatus(Invoice i, DateTime now) {   // FR2.3.1, B2
        if (i.outstandingBalance().isZero()) settled(i);
        else reopen(i, now);
    }
    public void correctionIssued(Invoice i, DateTime now) {       // decision 13
        if (i.outstandingBalance().isZero()) i.changeState(new RectifiedState());
        else reopen(i, now);
    }
    public Invoice createCorrection(Invoice i, String reason, InvoiceProposal p) {
        if (i.isCorrective()) throw new CorrectionOfCorrectionException(); // decision 1
        return Invoice.createDraft(p);  // linked draft; the original is unchanged
    }
    protected void settled(Invoice i) { i.changeState(new PaidState()); }
    private void reopen(Invoice i, DateTime now) {
        if (now.toDate().isAfter(i.getDueDate())) i.changeState(new OverdueState());
        else i.changeState(i.isNotified() ? new SentState() : new IssuedState());
    }
}

class RectifiedState extends IssuedInvoiceState {
    public InvoiceStatus status() { return InvoiceStatus.RECTIFIED; }
    protected void settled(Invoice i) { }  // balance 0 keeps it Rectified
}
```

**Why it is a good fit.** Each rule lives in one place: refusals in the interface defaults, the balance rule (Paid, Overdue, Rectified and back) in `IssuedInvoiceState`, and collection actions in `OpenInvoiceState`. A new state is a new class, so the existing ones are not edited (open/closed principle). It also uses the clean lifecycle from decision 14: "with discrepancy" and "disputed" are conditions, not states, so they do not become state classes.

**Limits.** `InvoiceStatus` is still stored. The database keeps the enum value, and the state object is rebuilt from it when an invoice is loaded. Each state class adds a box to the diagram, which is why V8 shows the anchors `Invoice` and `Subscription` with attributes only and `Notification` without methods.

---

## P2 Observer: business events to notifications and alert rules

**Intent.** Define a one-to-many dependency, so that when one object changes state, all its dependents are notified automatically (Session 3.4, slide 15).

**Motivation.** FR7 and the `NotificationEvent` enumeration define twelve events: invoice paid, follow-up sent, overdue, bounced delivery, dispute opened, annual review pending, approval rejected, and others. Different controllers raise them: collections, invoicing, subscriptions, approvals and automation. Each event must:

- notify the right users on the channel each one chose (FR7, FR7.1, FR7.1.2), and
- be checked against the administrators' event-driven alert rules (FR7.2).

If every controller creates notifications and evaluates rules itself, each new event or new kind of recipient means editing several controllers.

#### Structure

![Observer pattern in V8](../img/pattern-observer.svg)

*Preview. The full-size vector figure is at the end of the PDF; the same classes are on page 10 of `class-diagram.pdf`.*

| Course role (slide 13) | TurbineH class |
| --- | --- |
| Publisher (subject) | `DomainEventPublisher` (`subscribe`, `unsubscribe`, `publish`) |
| Subscriber interface | `DomainEventListener` (`update(event)`) |
| Concrete subscribers | `StaffNotifier` (FR7, FR7.1, FR7.1.2), `AlertRuleEvaluator` (FR7.2, event-driven rules) |
| State passed to subscribers | `DomainEvent` (event type, time, and optional customer, invoice, actor and recipient) |
| Clients that publish | `CollectionsController`, `InvoicingController`, `CustomerSubscriptionController`, `ApprovalController`, `AuditBackupController` |

#### Code example

```java
public class DomainEventPublisher {                      // Subject
    private final List<DomainEventListener> listeners = new ArrayList<>();
    public void subscribe(DomainEventListener l) { listeners.add(l); }
    public void publish(DomainEvent e) {
        for (DomainEventListener l : listeners) l.update(e);
    }
}

public class StaffNotifier implements DomainEventListener {
    public void update(DomainEvent e) {                  // FR7, FR7.1, FR7.1.2
        for (User u : recipientsOf(e))
            work.saveNotification(Notification.create(
                u, e.getType(), priorityOf(e), u.channelFor(e.getType())));
    }
    private List<User> recipientsOf(DomainEvent e) {
        if (e.getRecipient() != null)                    // MENTION, APPROVAL_REJECTED
            return List.of(e.getRecipient());
        if (e.getCustomer() != null)                     // customer events
            return List.of(e.getCustomer().getResponsible());
        return users.findAdministrators();               // AUTOMATION_FAILURE, unmatched payment
    }
}

// CollectionsController, after a verified automatic allocation (UC-07).
// Arguments: type, occurredAt, customer, invoice, actor, recipient.
events.publish(new DomainEvent(INVOICE_PAID, now, customer, invoice, null, null));
```

**Why it is a good fit.** Controllers depend only on the publisher, not on who reacts to an event. Adding a listener (for example a future daily digest) does not change any controller (open/closed principle), and each listener has one job (single responsibility).

**Two kinds of alert rule (FR7.2).** `AlertCondition` has three conditions, and only two react to an event. `AlertRuleEvaluator` handles `SENDING_FAILED_TIMES` (on `DELIVERY_BOUNCED`) and `OUTSTANDING_BALANCE_ABOVE` (on events that carry a customer; it reads the customer's `DebtSnapshot` through `AlertRule.matchesCustomer`) and creates the alert `Notification`. `INVOICE_OVERDUE_DAYS` depends on time passing, not on an event, so it stays where it was: the `Scheduler` calls `ReportingOperationsController.evaluateAlertRules` once a day.

**A deliberate exception: audit.** The audit trail (FR9.1) is not a listener. NFR-05 requires an audit record for 100% of the critical operations in FR9.1. We guarantee that by writing the entry in the same transaction as the change, so a change can never be saved without its entry. With Observer, the entry would be written afterwards by a separate object, and could be lost if that step failed. Controllers therefore keep calling `AuditRepository.append` directly.

---

## P3 Strategy: pricing commercial exceptions

**Intent.** Define a family of algorithms, put each one in its own class and make them interchangeable (Session 3.4, slide 25).

**Motivation.** FR5.2 allows three temporary commercial exceptions on a subscription: a time-limited discount, a free period and an extra service with an agreed price. Each one changes the price of the monthly recurring invoice in a different way, and a discount stops applying when it ends (FR5.2.2). This is the course's own example (slide 17): a price that depends on a discount policy. Without the pattern, `Subscription.buildRecurringProposal` would need a `switch` on `ExceptionType`, and every new exception type would change it.

#### Structure

![Strategy pattern in V8](../img/pattern-strategy.svg)

*Preview. The full-size vector figure is at the end of the PDF; the same classes are on page 10 of `class-diagram.pdf`.*

| Course role (slide 18) | TurbineH class |
| --- | --- |
| Context | `Subscription` (uses the strategy in `buildRecurringProposal`) |
| Strategy interface | `PricingStrategy` (`price(baseRate, period)`) |
| Concrete strategies | `StandardPricing` (no exception), `TimeLimitedDiscountPricing`, `FreePeriodPricing`, `ExtraServicePricing` |
| Who chooses | `CommercialException.pricingStrategy(currency)`, one class per `ExceptionType`; the currency turns the stored extra amount into `Money` |

#### Code example

```java
// Subscription.buildRecurringProposal(period)
CommercialException ex = activeException(period);        // isActiveOn(), FR5.2.2
PricingStrategy pricing = (ex == null) ? new StandardPricing()
                                       : ex.pricingStrategy(agreedRate.getCurrency());
Money price = pricing.price(agreedRate, period);

class TimeLimitedDiscountPricing implements PricingStrategy {
    private BigDecimal percent;
    public Money price(Money baseRate, YearMonth period) {
        return baseRate.multiply(BigDecimal.ONE.subtract(percent.movePointLeft(2)));
    }
}
class FreePeriodPricing implements PricingStrategy {
    public Money price(Money baseRate, YearMonth period) {
        return baseRate.multiply(BigDecimal.ZERO);   // nothing to pay
    }
}
```

**Why it is a good fit.** Each pricing rule is a small class that can be tested on its own. A new exception type means a new strategy and a new `ExceptionType` value, and `Subscription` does not change (open/closed principle). The approval flow (FR11) is unchanged: an exception only applies after `CommercialException.activate(approval)`.

---

## P4 Adapter: simulated external providers

**Intent.** Let classes with incompatible interfaces work together by converting the interface of one class into the interface the client expects (Session 3.3, slide 12).

**Motivation.** The payment provider is a simulated Stripe (FR3), and the email and WhatsApp providers may be simulated too (FR2.7.1). They must be replaceable by real providers without touching the domain, which also supports external API integration (NFR-07). Each has its own API: the payment provider returns JSON movements and signs its notifications; SMTP sends raw mail and reports bounces; WhatsApp sends template messages. The domain must not know any of this. It only needs `PaymentGateway` (check payments) and `CommunicationService` (send messages and read delivery reports).

#### Structure

![Adapter pattern in V8](../img/pattern-adapter.svg)

*Preview. The full-size vector figure is at the end of the PDF; the same classes are on page 10 of `class-diagram.pdf`.*

| Course role (slide 10) | TurbineH classes |
| --- | --- |
| Target (interface the client expects) | `PaymentGateway`, `CommunicationService` |
| Adapter | `PaymentProviderAdapter`, `EmailAdapter`, `WhatsAppAdapter` |
| Adaptee (incompatible existing API) | `PaymentProviderApi`, `SmtpClient`, `WhatsAppCloudApi` |
| Client | `AccessController`, `CollectionsController`, `InvoicingController`, `ReportingOperationsController`, `ConfigurationController` (through the target interfaces) |

#### Code example

```java
public class PaymentProviderAdapter implements PaymentGateway {   // Adapter
    private final PaymentProviderApi api;                          // Adaptee

    public List<TransactionEvidence> queryTransactions(DateTime since) {
        String json = api.fetchMovements(since.toIsoDate());  // provider format
        return mapMovements(json);                                 // domain's format
    }
    public TransactionEvidence verifyNotification(String rawEvent) {
        if (!api.checkSignature(payload(rawEvent), signature(rawEvent)))
            throw new InvalidNotificationException();
        return mapEvent(rawEvent);
    }
    // The translation stays in the adapter, so the domain DTO knows no JSON:
    private List<TransactionEvidence> mapMovements(String json) { /* ... */ }
    private TransactionEvidence mapEvent(String rawEvent) { /* ... */ }
}
```

**Why it is a good fit.** The domain depends on the target interfaces, not on any provider (dependency inversion). Changing provider means writing a new adapter. The Submission 2 diagram already had the targets and the adapters; what was missing were the adaptees and the translation. Without them the pattern was incomplete, so this submission adds both.

---

## Patterns considered and not used

| Pattern | Where it could apply | Why it is not used |
| --- | --- | --- |
| Template Method (Session 3.4, slides 35–41) | The scheduled jobs all open a run, select items, process them and close the run | The jobs share only the run bookkeeping, and that already lives in `AutomationRun` (open, record items, close). Their steps differ in what matters: transaction boundaries, how items are selected and the retry rules (FR2.7.3). An abstract job hierarchy would add classes to the application layer for little shared code, and the `Scheduler` would stop being a simple dispatcher. Worth revisiting if more scheduled jobs are added. |
| Factory Method (Session 3.2, slides 9–19) | Creating a sender per delivery channel (the slide 10 notification example) | Overlaps with Adapter: each channel already has one adapter behind `CommunicationService`. |
| Builder (Session 3.2, slides 31–39) | Building invoice proposals | `InvoiceProposal` is already a simple value object; a builder would add classes without removing complexity. |
| Singleton (Session 3.2, slides 4–8) | `DomainEventPublisher`, `Scheduler` | One instance is enough, but it is created once by the application. A global access point would hide dependencies and make testing harder. |

## Effect on the other design artifacts

- **Class diagram:** new view V8 (page 10). The overview shows the new classes in package `V8: Design Patterns`. `Invoice` gains `state`, `changeState`, `submitForApproval` and `markSent`; `CommercialException` gains `pricingStrategy(currency)`; `Subscription` declares `activeException`; `Money` gains `multiply`; `Notification` stores the chosen channel; `NotificationEvent` gains `PAYMENT_NEEDS_REVIEW`; `UserRepository` gains `findAdministrators`.
- **Physical ER diagram:** `notifications.channel`, `notification_preferences` (for `User.channelFor`) and `issued_snapshots` (for fiscal recovery) were added to `er-diagram.pu`. The invoice still stores `status`; V8 state, strategy, observer and adaptee classes are not persisted.
- **Sequence diagrams:** with Observer, the reconciliation and monthly-generation diagrams publish a `DomainEvent` instead of creating a `Notification` directly. The issue-invoice diagram calls `markSent()` after a successful dispatch.
- **Component diagram & allocation:** `DomainEventPublisher`, `StaffNotifier` and `AlertRuleEvaluator` belong to `Workflow Services` (documented in `component-allocation.md` and annotated in View 4b of `component-diagram.pu`), and V8 adaptees are mapped to their adapter components.
