(function (global) {
  const config = global.WeddingConfig;
  let countdownTimer = null;

  function fillWelcomeDate() {
    const date = new Date(config.weddingDateISO);
    const month = date.toLocaleString("en-US", { month: "long" });
    const weekday = config.weddingDayLabel || date.toLocaleString("en-US", { weekday: "long" });
    const lockup = document.getElementById("welcome-date");

    document.getElementById("welcome-weekday").textContent = weekday;
    document.getElementById("welcome-month").textContent = month;
    document.getElementById("welcome-day").textContent = String(date.getDate());
    document.getElementById("welcome-year").textContent = String(date.getFullYear());
    document.getElementById("welcome-time").textContent = config.weddingTime;
    if (lockup) {
      lockup.setAttribute(
        "aria-label",
        weekday + ", " + config.weddingDateDisplay + ", " + config.weddingTime
      );
    }
  }

  function fillStaticCopy() {
    document.getElementById("welcome-groom").textContent = config.groomName;
    document.getElementById("welcome-bride").textContent = config.brideName;
    fillWelcomeDate();
    document.getElementById("welcome-message").textContent = config.copy.welcomeMessage;

    document.getElementById("thanks-couple").textContent = config.coupleShort;
    document.getElementById("thanks-date").textContent =
      config.weddingDateDisplay + " · " + config.weddingTime;
    document.getElementById("thanks-venue").textContent = config.venueName;
    document.getElementById("thanks-address").textContent = config.venueAddress;

    const maps = document.getElementById("btn-maps");
    maps.href = config.mapsUrl;
  }

  function updateThanksCopy() {
    const rsvp = global.WeddingRsvp.getState();
    const title = document.getElementById("thanks-title");
    const body = document.getElementById("thanks-body");
    const declined = rsvp.attendance === "declined";

    title.textContent = declined
      ? config.copy.thanksDeclineTitle
      : config.copy.thanksAcceptTitle;
    body.textContent = declined
      ? config.copy.thanksDeclineBody
      : config.copy.thanksAcceptBody;
  }

  function tickCountdown() {
    const target = new Date(config.weddingDateISO).getTime();
    const now = Date.now();
    let diff = Math.max(0, target - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    diff -= days * 1000 * 60 * 60 * 24;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    diff -= hours * 1000 * 60 * 60;
    const mins = Math.floor(diff / (1000 * 60));
    diff -= mins * 1000 * 60;
    const secs = Math.floor(diff / 1000);

    document.getElementById("cd-days").textContent = String(days);
    document.getElementById("cd-hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("cd-mins").textContent = String(mins).padStart(2, "0");
    document.getElementById("cd-secs").textContent = String(secs).padStart(2, "0");
  }

  function startCountdown() {
    tickCountdown();
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = setInterval(tickCountdown, 1000);
  }

  function showThanksEffects() {
    updateThanksCopy();
    startCountdown();
    global.WeddingAnimations.launchConfetti(document.getElementById("confetti-layer"));
  }

  function init() {
    fillStaticCopy();
    global.WeddingMusic.init();
    global.WeddingRsvp.init();
    global.WeddingWishes.init();

    const stepBack = document.getElementById("btn-step-back");

    function updateStepBack(step) {
      if (!stepBack) return;
      const show = step !== "welcome";
      stepBack.classList.toggle("is-hidden", !show);
      stepBack.disabled = false;
    }

    document.getElementById("btn-start-rsvp").addEventListener("click", () => {
      global.WeddingMusic.unlockAndPlay();
      // When localStorage guard is on and this device already RSVP'd, skip to thanks
      if (
        config.rsvpLocalStorageGuard &&
        global.WeddingRsvp.loadSubmittedFlag()
      ) {
        global.WeddingNav.goTo("thanks");
        return;
      }
      global.WeddingNav.goTo("rsvp");
    });

    if (stepBack) {
      stepBack.addEventListener("click", () => {
        global.WeddingNav.back();
      });
    }

    updateStepBack(global.WeddingNav.getCurrent());

    global.WeddingNav.onChange((step) => {
      updateStepBack(step);
      if (step === "thanks") {
        showThanksEffects();
      }
    });

    // Ensure non-active steps are hidden for a11y
    document.querySelectorAll(".step").forEach((step) => {
      if (!step.classList.contains("is-active")) {
        step.hidden = true;
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
