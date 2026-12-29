// Mobile menu toggle
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");

hamburger.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => navLinks.classList.remove("open"));
});

// Sticky header shadow on scroll
const header = document.getElementById("header");
window.addEventListener("scroll", () => {
  if (window.scrollY > 10) {
    header.style.boxShadow = "0 6px 20px rgba(0,0,0,0.4)";
  } else {
    header.style.boxShadow = "none";
  }
});

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Stripe Checkout for membership plans
const checkoutMsg = document.getElementById("checkoutMsg");
const planButtons = document.querySelectorAll("[data-plan]");

planButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    const label = button.textContent;
    planButtons.forEach((b) => (b.disabled = true));
    button.textContent = "Redirecting…";
    checkoutMsg.classList.remove("is-error");

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: button.dataset.plan }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Checkout failed");

      // Stripe Checkout can't render inside an iframe (e.g. an embedded preview).
      if (window.self !== window.top) {
        window.open(data.url, "_blank", "noopener");
        button.textContent = label;
        planButtons.forEach((b) => (b.disabled = false));
        checkoutMsg.textContent = "Checkout opened in a new tab.";
      } else {
        window.location.href = data.url;
      }
    } catch (error) {
      button.textContent = label;
      planButtons.forEach((b) => (b.disabled = false));
      checkoutMsg.classList.add("is-error");
      checkoutMsg.textContent = error.message || "Could not start checkout. Please try again.";
    }
  });
});

// Trial form (demo handler)
const form = document.getElementById("trialForm");
const msg = document.getElementById("formMsg");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = form.name.value.trim();
  msg.style.color = "var(--accent-2)";
  msg.textContent = `Thanks ${name || "athlete"}! Your free trial request was received. We'll be in touch soon.`;
  form.reset();
});
