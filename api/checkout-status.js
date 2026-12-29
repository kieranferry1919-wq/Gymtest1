import { PLANS } from "./_lib/plans.js";
import { getStripe, json } from "./_lib/stripe.js";

export async function GET(request) {
  const sessionId = new URL(request.url).searchParams.get("session_id");
  if (!sessionId || !/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) {
    return json({ error: "Invalid session" }, 400);
  }

  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    const planId = session.metadata?.planId;
    return json({
      status: session.status,
      paymentStatus: session.payment_status,
      planName: Object.hasOwn(PLANS, planId ?? "") ? PLANS[planId].name : null,
    });
  } catch {
    return json({ error: "Session not found" }, 404);
  }
}
