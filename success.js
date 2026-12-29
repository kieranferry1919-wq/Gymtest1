const eyebrow = document.getElementById("statusEyebrow");
const title = document.getElementById("statusTitle");
const text = document.getElementById("statusText");

function show(eyebrowText, titleText, bodyText) {
  eyebrow.textContent = eyebrowText;
  title.textContent = titleText;
  text.textContent = bodyText;
}

async function checkStatus() {
  const sessionId = new URLSearchParams(window.location.search).get("session_id");
  if (!sessionId) {
    show("NO PAYMENT FOUND", "Nothing to confirm", "We couldn't find a checkout session. Head back and pick a plan.");
    return;
  }

  try {
    const res = await fetch(`/api/checkout-status?session_id=${encodeURIComponent(sessionId)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    if (data.paymentStatus === "paid") {
      show("PAYMENT CONFIRMED", "Welcome to the forge.", `Your ${data.planName ?? "purchase"} is confirmed. A receipt is on its way to your inbox.`);
    } else if (data.status === "complete") {
      show("PAYMENT PROCESSING", "Almost there.", "Your payment is still processing. We'll email you once it's confirmed.");
    } else {
      show("NOT COMPLETED", "Checkout wasn't finished", "No payment was taken. You can try again from the membership section.");
    }
  } catch {
    show("SOMETHING WENT WRONG", "We couldn't confirm your payment", "If you were charged, contact hello@ironforge.fit and we'll sort it out.");
  }
}

checkStatus();
