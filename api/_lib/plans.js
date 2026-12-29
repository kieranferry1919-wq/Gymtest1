// Server-side source of truth for prices. The client only sends a plan ID.
export const PLANS = {
  "day-pass": {
    name: "Iron Forge Day Pass",
    description: "Full gym access for one day, locker and showers included.",
    amountInCents: 1200,
    mode: "payment",
  },
  monthly: {
    name: "Iron Forge Monthly Membership",
    description: "Unlimited 24/7 access, all group classes, 1 free PT session.",
    amountInCents: 3900,
    mode: "subscription",
    interval: "month",
  },
  annual: {
    name: "Iron Forge Annual Membership",
    description: "Everything in Monthly, 2 months free, 4 guest passes, priority booking.",
    amountInCents: 39000,
    mode: "subscription",
    interval: "year",
  },
};

export const CURRENCY = "eur";
