import { PLANS } from "./_lib/plans.js";
import { getStripe, json } from "./_lib/stripe.js";

const PAID_STATUSES = new Set(["paid", "no_payment_required"]);

export async function POST(request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("Stripe webhook rejected: STRIPE_WEBHOOK_SECRET is not configured");
    return json({ error: "Webhook not configured" }, 503);
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) return json({ error: "Missing signature" }, 400);

  const stripe = getStripe();
  // Signature verification requires the exact, unparsed request body.
  const rawBody = await request.text();

  let event;
  try {
    event = await stripe.webhooks.constructEventAsync(rawBody, signature, secret);
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error.message);
    return json({ error: "Invalid signature" }, 400);
  }

  const liveKey = process.env.STRIPE_SECRET_KEY.startsWith("sk_live_");
  if (event.livemode !== liveKey) {
    console.warn(`Ignoring ${event.livemode ? "live" : "test"} event ${event.id} in the other environment`);
    return json({ received: true, ignored: true });
  }

  try {
    await handleEvent(event);
  } catch (error) {
    console.error(`Stripe webhook handler failed for ${event.type} (${event.id}):`, error.message);
    // A non-2xx response makes Stripe retry the delivery.
    return json({ error: "Handler failed" }, 500);
  }

  return json({ received: true });
}

async function handleEvent(event) {
  const object = event.data.object;

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      // Card payments are usually paid at completion; delayed methods (e.g. SEPA)
      // arrive later as async_payment_succeeded.
      if (!PAID_STATUSES.has(object.payment_status)) {
        console.log(`Checkout ${object.id} completed, awaiting payment (${object.payment_status})`);
        return;
      }
      await fulfillCheckout(object.id);
      return;
    }
    case "checkout.session.async_payment_failed":
      console.warn(`Checkout ${object.id} payment failed`);
      return;
    case "invoice.paid":
      console.log(`Membership renewal paid: invoice ${object.id}, subscription ${object.parent?.subscription_details?.subscription ?? "n/a"}`);
      return;
    case "invoice.payment_failed":
      console.warn(`Membership renewal failed: invoice ${object.id}, customer ${object.customer}`);
      return;
    case "customer.subscription.deleted":
      console.log(`Membership cancelled: subscription ${object.id}, customer ${object.customer}`);
      return;
    default:
      return;
  }
}

// Re-reads the session from Stripe so fulfillment relies on Stripe's current
// state rather than the event payload. Keyed by session ID so duplicate or
// concurrent deliveries describe the same purchase.
async function fulfillCheckout(sessionId) {
  const session = await getStripe().checkout.sessions.retrieve(sessionId);
  if (!PAID_STATUSES.has(session.payment_status)) return;

  const planId = session.metadata?.planId;
  const plan = Object.hasOwn(PLANS, planId ?? "") ? PLANS[planId] : null;
  if (!plan) {
    console.error(`Checkout ${session.id} has unknown plan "${planId}"`);
    return;
  }
  if (session.amount_total !== plan.amountInCents) {
    console.error(`Checkout ${session.id} amount ${session.amount_total} does not match ${plan.name}`);
    return;
  }

  console.log(
    `Purchase confirmed: ${plan.name} for ${session.customer_details?.email ?? "unknown email"} (session ${session.id})`,
  );
}
