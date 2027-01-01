/* =====================================================================
   BAKERY MONGIINIS STORE PRIVATE LIMITED
   Franchise Partner Portal — Interactive Fit Checker & Application Desk
   ===================================================================== */

const FRANCHISE_PHONE = "919519554714";
const FRANCHISE_EMAIL = "sawvinod6778@gmail.com";

const FORMAT_PROFILES = {
  kiosk: {
    optionValue: "Express Cake Kiosk (150–250 sq. ft.)",
    title: "Express Cake Kiosk",
    area: "Recommended Space: 150–250 sq. ft.",
    image: "assets/pastries-display.jpg",
    desc: "Fast-moving takeaway counter best suited for malls, busy transit points, hospitals, and compact high-footfall markets focused on celebration cakes and pastries.",
    checklist: [
      "Applicant ID & address proof (KYC)",
      "Kiosk / shop allotment letter or rent agreement",
      "Counter front dimensions & power availability",
      "Basic compliance readiness (GST / FSSAI guided)"
    ]
  },
  boutique: {
    optionValue: "Signature Pink Boutique (250–500 sq. ft.)",
    title: "Signature Pink Boutique",
    area: "Recommended Space: 250–500 sq. ft.",
    image: "assets/cake-rose-velvet.jpg",
    desc: "Ideal flagship pink cake retail shop with chilled showcase counters, custom wedding/birthday order desk, cupcakes, gifting boxes, and memorable storefront branding.",
    checklist: [
      "Applicant ID & address proof (KYC)",
      "Shop ownership proof or rent agreement",
      "Front-elevation photo & floor dimensions",
      "GST / FSSAI compliance readiness (guided)"
    ]
  },
  flagship: {
    optionValue: "Flagship Bakery & Dairy Hub (500–900+ sq. ft.)",
    title: "Flagship Bakery & Dairy Hub",
    area: "Recommended Space: 500–900+ sq. ft.",
    image: "assets/dairy-fresh.jpg",
    desc: "Full neighborhood destination combining celebration & wedding cakes with daily bakery loaves, croissants, milk, dairy essentials, and eggs (NIC 47214).",
    checklist: [
      "Applicant / entity KYC & bank verification",
      "Commercial property papers / long-term lease",
      "Detailed floor plan (storage + chilled display)",
      "GST, FSSAI & local trade license readiness"
    ]
  }
};

const finderState = {
  area: "medium",
  property: "owned",
  location: "market",
  focus: "boutique",
  city: ""
};

let currentRecommendation = FORMAT_PROFILES.boutique;

/* ---------- Toast ---------- */
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2700);
}

/* ---------- Format Recommendation Engine ---------- */
function computeRecommendation() {
  let profile = FORMAT_PROFILES.boutique;
  let score = 84;

  if (finderState.area === "small" || finderState.location === "mall") {
    profile = finderState.focus === "full" && finderState.area !== "small"
      ? FORMAT_PROFILES.boutique
      : FORMAT_PROFILES.kiosk;
    score = finderState.area === "small" && finderState.location === "mall" ? 95 : 86;
  } else if (finderState.area === "large" || (finderState.focus === "full" && finderState.area !== "small")) {
    profile = FORMAT_PROFILES.flagship;
    score = finderState.area === "large" ? 94 : 88;
  } else {
    profile = FORMAT_PROFILES.boutique;
    score = finderState.location === "market" ? 92 : 89;
  }

  if (finderState.property === "owned") score = Math.min(98, score + 4);
  if (finderState.property === "searching") score = Math.max(72, score - 9);

  return { profile, score };
}

function renderRecommendation() {
  const { profile, score } = computeRecommendation();
  currentRecommendation = profile;

  const titleEl = document.getElementById("fitTitle");
  const areaEl = document.getElementById("fitAreaMeta");
  const imgEl = document.getElementById("fitPreviewImg");
  const descEl = document.getElementById("fitDesc");
  const scoreEl = document.getElementById("fitScoreLabel");
  const barEl = document.getElementById("fitBarFill");
  const listEl = document.getElementById("fitChecklist");

  if (titleEl) titleEl.textContent = profile.title;
  if (areaEl) areaEl.textContent = profile.area;
  if (imgEl) imgEl.src = profile.image;
  if (descEl) descEl.textContent = profile.desc;

  const readinessLabel = score >= 90 ? "High Fit" : score >= 82 ? "Good Fit" : "Discovery Stage";
  if (scoreEl) scoreEl.textContent = `${readinessLabel} • ${score}%`;
  if (barEl) barEl.style.width = `${score}%`;

  if (listEl) {
    listEl.innerHTML = profile.checklist.map((item) => `<li>${item}</li>`).join("");
  }
}

function prefillApplicationFormat(formatValue, noteText) {
  const select = document.getElementById("appFormat");
  if (select) {
    select.value = formatValue;
  }
  if (noteText) {
    const notes = document.getElementById("appNotes");
    if (notes && !notes.value.trim()) {
      notes.value = noteText;
    }
  }
  const cityInput = document.getElementById("appCity");
  if (finderState.city && cityInput && !cityInput.value.trim()) {
    cityInput.value = finderState.city;
  }
  document.getElementById("apply")?.scrollIntoView({ behavior: "smooth" });
  showToast(`Selected "${formatValue.split(" (")[0]}" in application form`);
}

function getApplicationPayload() {
  const name = document.getElementById("appName")?.value.trim() || "";
  const phone = document.getElementById("appPhone")?.value.trim() || "";
  const email = document.getElementById("appEmail")?.value.trim() || "Not provided";
  const city = document.getElementById("appCity")?.value.trim() || "";
  const format = document.getElementById("appFormat")?.value || "Need Guidance";
  const shop = document.getElementById("appShop")?.value || "Not specified";
  const budget = document.getElementById("appBudget")?.value || "Please Share Official Sheet";
  const notes = document.getElementById("appNotes")?.value.trim() || "None";

  return { name, phone, email, city, format, shop, budget, notes };
}

function formatApplicationMessage(d) {
  return (
    `Hello Bakery Mongiinis Store Private Limited Franchise Desk!\n\n` +
    `New Franchise Application Inquiry:\n` +
    `Name: ${d.name}\n` +
    `Mobile/WhatsApp: ${d.phone}\n` +
    `Email: ${d.email}\n` +
    `City & State: ${d.city}\n` +
    `Preferred Format: ${d.format}\n` +
    `Shop Status: ${d.shop}\n` +
    `Planned Investment: ${d.budget}\n` +
    `Notes: ${d.notes}\n\n` +
    `Please share the official franchise proposal, fee sheet & next steps.`
  );
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  renderRecommendation();

  // Sticky header shadow
  const header = document.getElementById("siteHeader");
  window.addEventListener("scroll", () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 18);
  });

  // Mobile menu toggle
  const mobileBtn = document.getElementById("mobileMenuBtn");
  const mainNav = document.getElementById("mainNav");
  mobileBtn?.addEventListener("click", () => {
    const open = mainNav?.classList.toggle("is-open");
    mobileBtn.setAttribute("aria-expanded", String(Boolean(open)));
  });
  mainNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("is-open");
      mobileBtn?.setAttribute("aria-expanded", "false");
    });
  });

  // Format card CTA buttons -> prefill form
  document.querySelectorAll("[data-select-format]").forEach((btn) => {
    btn.addEventListener("click", () => {
      prefillApplicationFormat(btn.dataset.selectFormat);
    });
  });

  // Interactive Fit Checker controls
  document.querySelectorAll("[data-finder]").forEach((group) => {
    const key = group.dataset.finder;
    group.addEventListener("click", (e) => {
      const chip = e.target.closest(".option-chip");
      if (!chip) return;
      group.querySelectorAll(".option-chip").forEach((c) => c.classList.remove("is-selected"));
      chip.classList.add("is-selected");
      finderState[key] = chip.dataset.value;
      renderRecommendation();
    });
  });

  document.getElementById("finderCity")?.addEventListener("input", (e) => {
    finderState.city = e.target.value.trim();
  });

  document.getElementById("fitApplyBtn")?.addEventListener("click", () => {
    const citySuffix = finderState.city ? ` in ${finderState.city}` : "";
    prefillApplicationFormat(
      currentRecommendation.optionValue,
      `Matched via Fit Checker (${currentRecommendation.title}${citySuffix}). Property status: ${finderState.property}.`
    );
  });

  document.getElementById("fitWhatsappBtn")?.addEventListener("click", () => {
    const msg =
      `Hello Bakery Mongiinis Store Private Limited!\n` +
      `I completed your Franchise Fit Checker:\n` +
      `Recommended Format: ${currentRecommendation.title}\n` +
      `City/District: ${finderState.city || "To be discussed"}\n` +
      `Shop Area: ${finderState.area}\n` +
      `Property Status: ${finderState.property}\n` +
      `Location Type: ${finderState.location}\n\n` +
      `Please share the franchise fee sheet & proposal details.`;
    window.open(
      `https://wa.me/${FRANCHISE_PHONE}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  });

  // Click-to-copy corporate IDs
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast(value);
      }
    });
  });

  // Application form -> WhatsApp
  document.getElementById("franchiseForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = getApplicationPayload();
    const msg = formatApplicationMessage(d);
    window.open(
      `https://wa.me/${FRANCHISE_PHONE}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
    showToast("Opening WhatsApp with your franchise application!");
  });

  // Application form -> Email fallback
  document.getElementById("submitEmailBtn")?.addEventListener("click", () => {
    const d = getApplicationPayload();
    if (!d.name || !d.phone || !d.city) {
      showToast("Please fill Name, Mobile Number, and City first.");
      document.getElementById("appName")?.focus();
      return;
    }
    const consent = document.getElementById("appConsent");
    if (consent && !consent.checked) {
      showToast("Please accept the Privacy Policy & Terms checkbox first.");
      consent.focus();
      return;
    }
    const subject = encodeURIComponent(`Franchise Application — ${d.name} (${d.city})`);
    const body = encodeURIComponent(formatApplicationMessage(d));
    window.location.href = `mailto:${FRANCHISE_EMAIL}?subject=${subject}&body=${body}`;
    showToast("Opening email client with your franchise inquiry...");
  });

  // Cookie Consent Banner
  const cookieBanner = document.getElementById("cookieBanner");
  if (cookieBanner) {
    let savedConsent = null;
    try {
      savedConsent = localStorage.getItem("mongiinis_cookie_consent_v1");
    } catch {
      savedConsent = null;
    }
    if (!savedConsent) {
      cookieBanner.hidden = false;
    }
    document.getElementById("cookieAcceptBtn")?.addEventListener("click", () => {
      try { localStorage.setItem("mongiinis_cookie_consent_v1", "accepted"); } catch {}
      cookieBanner.hidden = true;
      showToast("Cookie preferences saved.");
    });
    document.getElementById("cookieDeclineBtn")?.addEventListener("click", () => {
      try { localStorage.setItem("mongiinis_cookie_consent_v1", "declined"); } catch {}
      cookieBanner.hidden = true;
      showToast("Optional cookies declined.");
    });
  }
});
