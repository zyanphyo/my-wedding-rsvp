(function (global) {
  const config = global.WeddingConfig;

  const state = {
    guestName: "",
    attendance: "accepted",
    guestCount: 1,
    message: "",
    submitted: false,
  };

  function isGuardEnabled() {
    return Boolean(config.rsvpLocalStorageGuard);
  }

  function loadSubmittedFlag() {
    if (!isGuardEnabled()) return false;
    const value = localStorage.getItem(config.storageKeys.rsvpSubmitted);
    // Demo-mode saves used "demo" — allow a real Sheets submit once apiUrl is set
    if (value === "demo" && config.apiUrl) {
      localStorage.removeItem(config.storageKeys.rsvpSubmitted);
      state.submitted = false;
      return false;
    }
    return value === "1";
  }

  function saveGuestName(name) {
    const guestName = String(name || "").trim();
    if (!guestName) return;
    state.guestName = guestName;
    try {
      localStorage.setItem(config.storageKeys.guestName, guestName);
    } catch (e) {
      /* ignore quota / private mode */
    }
  }

  function getGuestName() {
    if (state.guestName) return state.guestName;
    try {
      return String(localStorage.getItem(config.storageKeys.guestName) || "").trim();
    } catch (e) {
      return "";
    }
  }

  function markSubmitted(isDemo) {
    state.submitted = true;
    saveGuestName(state.guestName);
    if (!isGuardEnabled()) return;
    localStorage.setItem(
      config.storageKeys.rsvpSubmitted,
      isDemo ? "demo" : "1"
    );
  }

  function els() {
    return {
      form: document.getElementById("rsvp-form"),
      name: document.getElementById("guest-name"),
      nameError: document.getElementById("error-guest-name"),
      attendanceError: document.getElementById("error-attendance"),
      accept: document.getElementById("btn-accept"),
      decline: document.getElementById("btn-decline"),
      guestGroup: document.getElementById("guest-count-group"),
      guestValue: document.getElementById("guest-count-value"),
      guestMinus: document.getElementById("guest-minus"),
      guestPlus: document.getElementById("guest-plus"),
      guestConfirm: document.getElementById("guest-confirm"),
      message: document.getElementById("guest-message"),
      messageCount: document.getElementById("message-count"),
      submit: document.getElementById("btn-rsvp-submit"),
      status: document.getElementById("rsvp-status"),
    };
  }

  function setAttendance(value) {
    state.attendance = value;
    const { accept, decline, guestGroup, attendanceError } = els();
    accept.classList.toggle("is-selected", value === "accepted");
    decline.classList.toggle("is-selected", value === "declined");
    attendanceError.textContent = "";

    if (value === "accepted") {
      guestGroup.classList.add("is-visible");
      if (state.guestCount < 1) state.guestCount = 1;
      updateGuestCountUI();
    } else {
      guestGroup.classList.remove("is-visible");
      state.guestCount = 0;
    }
  }

  function updateGuestCountUI() {
    const { guestValue, guestMinus, guestPlus, guestConfirm } = els();
    guestValue.textContent = String(state.guestCount);
    guestMinus.disabled = state.guestCount <= 1;
    guestPlus.disabled = state.guestCount >= config.maxGuests;

    if (state.attendance === "accepted") {
      const n = state.guestCount;
      guestConfirm.textContent =
        n === 1
          ? "Wonderful — we'll save a seat for you."
          : "Wonderful — we'll save seats for " + n + " guests.";
    } else {
      guestConfirm.textContent = "";
    }
  }

  function updateMessageCount() {
    const { message, messageCount } = els();
    const len = message.value.length;
    const max = config.messageMaxLength;
    if (len > max) {
      message.value = message.value.slice(0, max);
    }
    const current = message.value.length;
    messageCount.textContent = current + " / " + max;
    messageCount.classList.toggle("is-near-limit", current > max * 0.9);
    state.message = message.value.trim();
  }

  function validate() {
    const { name, nameError, attendanceError } = els();
    let ok = true;

    const guestName = name.value.trim();
    state.guestName = guestName;
    if (!guestName) {
      nameError.textContent = "Please enter your name.";
      ok = false;
    } else {
      nameError.textContent = "";
    }

    if (!state.attendance) {
      attendanceError.textContent = "Please choose whether you can attend.";
      ok = false;
    } else {
      attendanceError.textContent = "";
    }

    if (state.attendance === "accepted") {
      if (state.guestCount < 1 || state.guestCount > config.maxGuests) {
        ok = false;
      }
    }

    updateMessageCount();
    return ok;
  }

  function setStatus(text, type) {
    const { status } = els();
    status.textContent = text || "";
    status.classList.remove("is-error", "is-success", "loading-dots");
    if (type === "error") status.classList.add("is-error");
    if (type === "success") status.classList.add("is-success");
    if (type === "loading") status.classList.add("loading-dots");
  }

  function setSubmitting(isSubmitting) {
    const { submit } = els();
    const stepBack = document.getElementById("btn-step-back");
    submit.disabled = isSubmitting;
    if (stepBack) stepBack.disabled = isSubmitting;
    submit.textContent = isSubmitting ? "Sending..." : "Submit RSVP";
    if (isSubmitting) {
      setStatus("", null);
    }
  }

  function clearFormAfterSuccess() {
    const { name, message, accept, decline, guestGroup } = els();
    name.value = "";
    message.value = "";
    state.message = "";
    // Keep guestName + attendance in state for thank-you copy
    setAttendance("accepted");
    updateMessageCount();
  }

  function hasSubmittedUnderGuard() {
    return isGuardEnabled() && (state.submitted || loadSubmittedFlag());
  }

  function showAlreadySubmittedState() {
    if (!hasSubmittedUnderGuard()) return;
    const { submit } = els();
    state.submitted = true;
    setStatus(
      "You've already sent your RSVP from this device.",
      "success"
    );
    submit.textContent = "Submit RSVP";
  }

  async function handleSubmit(event) {
    event.preventDefault();

    // Guard on + already submitted → skip sheet write and open thank you
    if (hasSubmittedUnderGuard()) {
      await global.WeddingNav.goTo("thanks");
      return;
    }

    if (!validate()) return;

    const payload = {
      guest_name: state.guestName,
      attendance: state.attendance,
      guest_count: state.attendance === "accepted" ? state.guestCount : 0,
      message: state.message,
    };

    setSubmitting(true);
    const result = await global.WeddingApi.submitRsvp(payload);

    if (!result || !result.ok) {
      setSubmitting(false);
      setStatus((result && result.error) || "Something went wrong. Please try again.", "error");
      return;
    }

    markSubmitted(Boolean(result.demo));

    if (payload.message) {
      const wishResult = await global.WeddingApi.submitWish({
        guest_name: payload.guest_name,
        wish_message: payload.message,
        status: "approved",
      });
      if (wishResult && wishResult.ok && global.WeddingWishes) {
        global.WeddingWishes.addLocalWish({
          guest_name: payload.guest_name,
          wish_message: payload.message,
          submitted_at: new Date().toISOString(),
        });
      }
    }

    setSubmitting(false);
    saveGuestName(payload.guest_name);
    setStatus(
      result.demo
        ? "RSVP saved locally (demo mode — configure apiUrl for Google Sheets)."
        : "RSVP sent successfully!",
      "success"
    );
    clearFormAfterSuccess();
    await global.WeddingNav.goTo("thanks", { fromRsvp: true });
  }

  function init() {
    const {
      form,
      name,
      accept,
      decline,
      guestMinus,
      guestPlus,
      guestValue,
      message,
    } = els();

    if (loadSubmittedFlag()) {
      state.submitted = true;
    }

    document.getElementById("label-guest-name").textContent = config.copy.namePrompt;
    document.getElementById("label-attendance").textContent = config.copy.attendancePrompt;
    document.getElementById("label-accept").textContent = config.copy.acceptLabel;
    document.getElementById("label-decline").textContent = config.copy.declineLabel;
    document.getElementById("label-guest-count").textContent = config.copy.guestCountPrompt;
    document.getElementById("label-message").textContent = config.copy.messagePrompt;
    message.maxLength = config.messageMaxLength;

    accept.addEventListener("click", () => setAttendance("accepted"));
    decline.addEventListener("click", () => setAttendance("declined"));

    guestMinus.addEventListener("click", () => {
      if (state.guestCount > 1) {
        state.guestCount -= 1;
        updateGuestCountUI();
        global.WeddingAnimations.bumpNumber(guestValue);
      }
    });

    guestPlus.addEventListener("click", () => {
      if (state.guestCount < config.maxGuests) {
        state.guestCount += 1;
        updateGuestCountUI();
        global.WeddingAnimations.bumpNumber(guestValue);
      }
    });

    name.addEventListener("input", () => {
      state.guestName = name.value.trim();
      if (state.guestName) els().nameError.textContent = "";
    });

    message.addEventListener("input", updateMessageCount);
    message.addEventListener("change", updateMessageCount);
    updateMessageCount();
    setAttendance("accepted");
    updateGuestCountUI();

    form.addEventListener("submit", handleSubmit);

    global.WeddingNav.onChange((step) => {
      if (step === "rsvp") {
        showAlreadySubmittedState();
      }
    });
  }

  function getState() {
    return Object.assign({}, state);
  }

  global.WeddingRsvp = {
    init,
    getState,
    getGuestName,
    loadSubmittedFlag,
  };
})(window);
