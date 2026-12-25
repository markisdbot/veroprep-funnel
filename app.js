/* VeroPrep™ Interactive Offer Funnel Logic
   Swap CHECKOUT_URLS with your live Stripe Payment Links or Shopify Cart Permalinks. */

const CHECKOUT_URLS = {
  starter: "",         // e.g. "https://buy.stripe.com/..." or "https://yourstore.myshopify.com/cart/VARIANT_ID:1"
  starter_upsell: "",  // 1x Starter + 1x $29.99 Add-on
  duo: "",             // 2x Chef Duo ($99.99)
  duo_upsell: "",      // 2x Duo + 1x $29.99 Add-on ($129.98)
  trio: "",            // 3x Trio ($129.99)
  trio_upsell: "",     // 3x Trio + 1x $29.99 Add-on ($159.98)
};

const UPSELL_PRICE = 29.99;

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
    const targetUrl = CHECKOUT_URLS[key];
    if (targetUrl) {
      window.location.href = targetUrl;
      return;
    }
    const finalPrice = includeUpsell
      ? (current.price + UPSELL_PRICE).toFixed(2)
      : (current.price + current.ship).toFixed(2);
    checkoutStatus.textContent =
      `Preview Mode: Ready to redirect to Stripe/Shopify checkout for "${key}" ($${finalPrice}). Add your live link in web/app.js -> CHECKOUT_URLS.${key}.`;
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
