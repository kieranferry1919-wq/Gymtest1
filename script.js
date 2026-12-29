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
