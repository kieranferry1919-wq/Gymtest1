import { PLANS, CURRENCY } from "./_lib/plans.js";
import { getStripe, json } from "./_lib/stripe.js";

export async function POST(request) {
  let planId;
  try {
    ({ planId } = await request.json());
  } catch {
    return json({ error: "Invalid request body" }, 400);
  }

  if (typeof planId !== "string" || !Object.hasOwn(PLANS, planId)) {
    return json({ error: "Unknown plan" }, 400);
  }

  const plan = PLANS[planId];
  const origin = new URL(request.url).origin;

  const priceData = {
    currency: CURRENCY,
    unit_amount: plan.amountInCents,
    product_data: { name: plan.name, description: plan.description },
  };
  if (plan.mode === "subscription") {
    priceData.recurring = { interval: plan.interval };
  }

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: plan.mode,
      line_items: [{ price_data: priceData, quantity: 1 }],
      metadata: { planId },
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/#pricing`,
    });
    return json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout error:", error.message);
    return json({ error: "Could not start checkout. Please try again." }, 500);
  }
}
