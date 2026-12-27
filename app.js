/* VeroPrep™ Interactive Offer Funnel Logic & Meta Pixel Hooks
   Swap CHECKOUT_URLS with your live Stripe Payment Links when moving out of Sandbox.
   Paste your Meta Pixel ID below (e.g. "123456789012345") to activate ViewContent, InitiateCheckout, and Purchase events. */

const META_PIXEL_ID = "1485337013793048";

const CHECKOUT_URLS = {
  starter: "https://buy.stripe.com/test_14AaEYc8q6C46vyezaafS00",
  starter_upsell: "https://buy.stripe.com/test_28EcN63BU7G8f24aiUafS01",
  duo: "https://buy.stripe.com/test_dRmeVe3BUf8A9HKezaafS02",
  duo_upsell: "https://buy.stripe.com/test_28E3cw0pId0s5ru62EafS03",
  trio: "https://buy.stripe.com/test_bJe28s8We3pS4nq1MoafS04",
  trio_upsell: "https://buy.stripe.com/test_8x2bJ2c8q3pScTWezaafS05",
};

const UPSELL_PRICE = 29.99;

function trackMeta(eventName, params) {
  if (typeof window.fbq === "function") {
    window.fbq("track", eventName, params || {});
  }
}

(function initMetaPixel() {
  if (!META_PIXEL_ID) return;
  !(function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    t = b.createElement(e);
    t.async = true;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  window.fbq("init", META_PIXEL_ID);
  window.fbq("track", "PageView");

  const page = document.body?.dataset?.page || "";
  if (page === "listicle") {
    trackMeta("ViewContent", { content_name: "VeroPrep 9-Reasons Listicle" });
  } else if (page === "offer") {
    trackMeta("ViewContent", { content_name: "VeroPrep Hybrid Board Offer", currency: "USD", value: 99.99 });
  } else if (page === "thank-you") {
    const p = new URLSearchParams(window.location.search);
    const val = parseFloat(p.get("val") || "99.99");
    trackMeta("Purchase", { content_name: "VeroPrep Hybrid Board", currency: "USD", value: isNaN(val) ? 99.99 : val });
  }
})();

(function initOfferPage() {
  // 1. Gallery thumbnails
  const mainImg = document.getElementById("main-gallery-img");
  document.querySelectorAll(".thumb-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".thumb-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (mainImg) mainImg.src = btn.dataset.img;
    });
  });

  // 2. Bundle selection state
  let current = {
    tier: "duo",
    qty: 2,
    price: 99.99,
    compare: 179.98,
    ship: 0,
    label: "2x Chef Duo Pack",
  };

  const claimBtn = document.getElementById("claim-btn");
  const mobileClaimBtn = document.getElementById("mobile-claim-btn");
  const stackBoardName = document.getElementById("stack-board-name");
  const stackBoardCmp = document.getElementById("stack-board-cmp");
  const stackBoardPrice = document.getElementById("stack-board-price");
  const stackTotalVal = document.getElementById("stack-total-val");
  const stackYouPay = document.getElementById("stack-you-pay");

  function syncUI() {
    const shipNote = current.ship === 0 ? "FREE Ship" : "+$4.95 Ship";
    if (claimBtn) {
      claimBtn.textContent = `Claim ${current.label} — $${current.price.toFixed(2)} (${shipNote}) ➜`;
    }
    if (mobileClaimBtn) {
      mobileClaimBtn.textContent = `Claim ${current.label} — $${current.price.toFixed(2)} ➜`;
    }
    if (stackBoardName) {
      stackBoardName.textContent = `${current.qty}x VeroPrep™ Hybrid Board${current.qty > 1 ? "s" : ""} (15.2" × 10.5")`;
    }
    if (stackBoardCmp) stackBoardCmp.textContent = `$${current.compare.toFixed(2)}`;
    if (stackBoardPrice) stackBoardPrice.textContent = `$${current.price.toFixed(2)}`;
    // Bonus guides ($90) + 1-yr warranty ($29) = $119 extra value
    const totalVal = current.compare + 119.0;
    if (stackTotalVal) stackTotalVal.textContent = `$${totalVal.toFixed(2)}`;
    if (stackYouPay) stackYouPay.textContent = `You Pay $${current.price.toFixed(2)} Today`;
  }

  document.querySelectorAll(".bundle-card").forEach((card) => {
    card.addEventListener("click", () => {
      document.querySelectorAll(".bundle-card").forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      current = {
        tier: card.dataset.tier,
        qty: parseInt(card.dataset.qty, 10),
        price: parseFloat(card.dataset.price),
        compare: parseFloat(card.dataset.compare),
        ship: parseFloat(card.dataset.ship),
        label: card.dataset.label,
      };
      syncUI();
    });
  });
  syncUI();

  // 3. 1-Click Upsell Modal
  const modal = document.getElementById("upsell-modal");
  const closeModal = document.getElementById("close-modal");
  const acceptUpsell = document.getElementById("accept-upsell");
  const declineUpsell = document.getElementById("decline-upsell");
  const modalTierLabel = document.getElementById("modal-tier-label");
  const modalBaseDesc = document.getElementById("modal-base-desc");
  const modalBasePrice = document.getElementById("modal-base-price");
  const checkoutStatus = document.getElementById("checkout-status");

  function openUpsellModal() {
    if (!modal) return;
    const baseTotal = current.price + current.ship;
    const withUpsell = current.price + UPSELL_PRICE; // Free combined shipping when upsell accepted
    modalTierLabel.textContent = current.label;
    modalBaseDesc.textContent = `${current.label} + 3 Free Guides`;
    modalBasePrice.textContent = `$${baseTotal.toFixed(2)}`;
    acceptUpsell.textContent = `Yes! Add Extra Board & Go to Checkout ($${withUpsell.toFixed(2)})`;
    declineUpsell.textContent = `No thanks, continue to checkout ($${baseTotal.toFixed(2)})`;
    checkoutStatus.style.display = "none";
    modal.classList.add("open");
  }

  function routeCheckout(includeUpsell) {
    const key = includeUpsell ? `${current.tier}_upsell` : current.tier;
    const finalPrice = includeUpsell
      ? +(current.price + UPSELL_PRICE).toFixed(2)
      : +(current.price + current.ship).toFixed(2);
    trackMeta("InitiateCheckout", { content_name: key, currency: "USD", value: finalPrice });
    const targetUrl = CHECKOUT_URLS[key];
    if (targetUrl) {
      window.location.href = targetUrl;
      return;
    }
    checkoutStatus.textContent =
      `Preview Mode: Ready to redirect to Stripe/Shopify checkout for "${key}" ($${finalPrice.toFixed(2)}). Add your live link in web/app.js -> CHECKOUT_URLS.${key}.`;
    checkoutStatus.style.display = "block";
  }

  if (claimBtn) claimBtn.addEventListener("click", openUpsellModal);
  if (mobileClaimBtn) mobileClaimBtn.addEventListener("click", openUpsellModal);
  if (closeModal) closeModal.addEventListener("click", () => modal.classList.remove("open"));
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("open");
    });
  }
  if (acceptUpsell) acceptUpsell.addEventListener("click", () => routeCheckout(true));
  if (declineUpsell) declineUpsell.addEventListener("click", () => routeCheckout(false));

  // 4. FAQ Accordions
  document.querySelectorAll(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.parentElement.classList.toggle("open");
    });
  });

  // 5. Tasteful 10-minute session reservation countdown
  const timerEl = document.getElementById("countdown-timer");
  if (timerEl) {
    let secs = 599;
    setInterval(() => {
      if (secs > 0) secs -= 1;
      const m = String(Math.floor(secs / 60)).padStart(2, "0");
      const s = String(secs % 60).padStart(2, "0");
      timerEl.textContent = `${m}:${s}`;
    }, 1000);
  }
})();
