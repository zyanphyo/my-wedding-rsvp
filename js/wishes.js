(function (global) {
  let lastFocus = null;
  let escapeHandler = null;
  let cachedWishes = [];
  let localWishes = [];
  let floatItems = [];
  let floatRaf = null;
  let floatStartedAt = 0;

  const FLOAT_LAYOUTS = [
    { x: 14, y: 18, r: -8, s: 1 },
    { x: 42, y: 12, r: 6, s: 0.92 },
    { x: 72, y: 20, r: -4, s: 1.05 },
    { x: 24, y: 42, r: 10, s: 0.88 },
    { x: 54, y: 40, r: -12, s: 1 },
    { x: 80, y: 48, r: 5, s: 0.95 },
    { x: 16, y: 68, r: -6, s: 1.08 },
    { x: 46, y: 66, r: 8, s: 0.9 },
    { x: 74, y: 74, r: -10, s: 1 },
    { x: 32, y: 28, r: 3, s: 0.85 },
    { x: 62, y: 16, r: -7, s: 1.1 },
    { x: 86, y: 34, r: 9, s: 0.9 },
  ];

  function els() {
    return {
      list: document.getElementById("wishes-list"),
      empty: document.getElementById("wishes-empty"),
      heading: document.getElementById("wishes-heading"),
      sendForm: document.getElementById("wish-send-form"),
      sendNameGroup: document.getElementById("wish-send-name-group"),
      sendName: document.getElementById("wish-send-name"),
      sendNameError: document.getElementById("error-wish-send-name"),
      sendMessage: document.getElementById("wish-send-message"),
      sendMessageError: document.getElementById("error-wish-send-message"),
      sendCount: document.getElementById("wish-send-count"),
      sendButton: document.getElementById("btn-wish-send"),
      sendStatus: document.getElementById("wish-send-status"),
      modal: document.getElementById("wish-modal"),
      modalName: document.getElementById("wish-modal-name"),
      modalMessage: document.getElementById("wish-modal-message"),
      modalClose: document.getElementById("wish-modal-close"),
      modalBackdrop: document.getElementById("wish-modal-backdrop"),
    };
  }

  function stopFloatLoop() {
    if (floatRaf) {
      cancelAnimationFrame(floatRaf);
      floatRaf = null;
    }
    floatItems = [];
  }

  function startFloatLoop() {
    stopFloatLoop();
    const { list } = els();
    const nodes = list ? list.querySelectorAll(".wish-float") : [];
    if (!nodes.length) return;

    floatItems = Array.prototype.map.call(nodes, (el, index) => {
      const baseX = parseFloat(el.dataset.baseX || "50");
      const baseY = parseFloat(el.dataset.baseY || "50");
      const baseR = parseFloat(el.dataset.baseR || "0");
      const scale = parseFloat(el.dataset.scale || "1");
      return {
        el: el,
        baseX: baseX,
        baseY: baseY,
        baseR: baseR,
        scale: scale,
        phase: index * 0.85,
        speedX: 0.35 + (index % 5) * 0.08,
        speedY: 0.28 + (index % 4) * 0.09,
        speedR: 0.22 + (index % 3) * 0.06,
        ampX: 10 + (index % 6) * 3,
        ampY: 12 + (index % 5) * 3,
        ampR: 6 + (index % 4) * 2,
      };
    });

    floatStartedAt = performance.now();

    function tick(now) {
      const t = (now - floatStartedAt) / 1000;
      floatItems.forEach((item) => {
        if (!item.el.isConnected) return;
        const dx = Math.sin(t * item.speedX + item.phase) * item.ampX;
        const dy = Math.cos(t * item.speedY + item.phase * 1.3) * item.ampY;
        const rot =
          item.baseR + Math.sin(t * item.speedR + item.phase) * item.ampR;
        item.el.style.left = item.baseX + "%";
        item.el.style.top = item.baseY + "%";
        item.el.style.transform =
          "translate(-50%, -50%) translate(" +
          dx.toFixed(2) +
          "px, " +
          dy.toFixed(2) +
          "px) rotate(" +
          rot.toFixed(2) +
          "deg) scale(" +
          item.scale +
          ")";
      });
      floatRaf = requestAnimationFrame(tick);
    }

    floatRaf = requestAnimationFrame(tick);
  }

  function openWishModal(wish, trigger) {
    const { modal, modalName, modalMessage, modalClose } = els();
    if (!modal) return;

    lastFocus = trigger || document.activeElement;
    modalName.textContent = wish.guest_name || "Guest";
    modalMessage.textContent = wish.wish_message || "";
    modal.hidden = false;
    document.body.classList.add("wish-modal-open");
    modalClose.focus();

    escapeHandler = (event) => {
      if (event.key === "Escape") closeWishModal();
    };
    document.addEventListener("keydown", escapeHandler);
  }

  function closeWishModal() {
    const { modal } = els();
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("wish-modal-open");
    if (escapeHandler) {
      document.removeEventListener("keydown", escapeHandler);
      escapeHandler = null;
    }
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
    lastFocus = null;
  }

  function renderWishes(wishes) {
    const { list, empty } = els();
    stopFloatLoop();
    list.innerHTML = "";
    const items = Array.isArray(wishes) ? wishes : [];

    if (!items.length) {
      empty.classList.remove("is-hidden");
      list.classList.remove("has-wishes");
      return;
    }

    empty.classList.add("is-hidden");
    list.classList.add("has-wishes");

    items.forEach((wish, index) => {
      const layout = FLOAT_LAYOUTS[index % FLOAT_LAYOUTS.length];
      const layer = Math.floor(index / FLOAT_LAYOUTS.length);
      const baseX = Math.min(90, Math.max(10, layout.x + (layer % 2 === 0 ? 0 : 5)));
      const baseY = Math.min(88, Math.max(12, layout.y + layer * 7));
      const button = document.createElement("button");
      button.type = "button";
      button.className = "wish-float";
      button.dataset.baseX = String(baseX);
      button.dataset.baseY = String(baseY);
      button.dataset.baseR = String(layout.r);
      button.dataset.scale = String(layout.s);
      button.style.left = baseX + "%";
      button.style.top = baseY + "%";
      button.style.transform =
        "translate(-50%, -50%) rotate(" + layout.r + "deg) scale(" + layout.s + ")";
      button.setAttribute(
        "aria-label",
        "Open wish from " + (wish.guest_name || "Guest")
      );

      button.innerHTML =
        '<span class="wish-float__glow" aria-hidden="true"></span>' +
        '<img class="wish-float__icon" src="assets/love/letter-heart.svg" alt="" />' +
        '<span class="wish-float__name"></span>';

      button.querySelector(".wish-float__name").textContent =
        wish.guest_name || "Guest";

      button.addEventListener("click", () => openWishModal(wish, button));
      list.appendChild(button);
    });

    startFloatLoop();
  }

  async function loadWishes(options) {
    const keepStatus = Boolean(options && options.keepStatus);
    const { list, empty } = els();
    if (!keepStatus) {
      stopFloatLoop();
      list.innerHTML = "";
      list.classList.remove("has-wishes");
      empty.textContent = "Loading wishes...";
      empty.classList.remove("is-hidden");
    }
    const result = await global.WeddingApi.getApprovedWishes();
    if (!result || !result.ok) {
      empty.textContent = "No wishes yet — be the first to share yours.";
      cachedWishes = mergeWishes([]);
      renderWishes(cachedWishes);
      return;
    }
    empty.textContent = "No wishes yet — be the first to share yours.";
    const wishes = (result.data && result.data.wishes) || [];
    cachedWishes = mergeWishes(wishes);
    renderWishes(cachedWishes);
  }

  function wishKey(wish) {
    return String((wish && wish.guest_name) || "") + "\n" + String((wish && wish.wish_message) || "");
  }

  function mergeWishes(serverWishes) {
    const seen = {};
    const merged = [];
    localWishes.concat(Array.isArray(serverWishes) ? serverWishes : []).forEach((wish) => {
      const key = wishKey(wish);
      if (!key.trim() || seen[key]) return;
      seen[key] = true;
      merged.push(wish);
    });
    return merged;
  }

  function addLocalWish(wish) {
    if (!wish || !wish.guest_name || !wish.wish_message) return;
    localWishes = mergeWishes([wish].concat(localWishes));
  }

  function knownGuestName() {
    if (global.WeddingRsvp && typeof global.WeddingRsvp.getGuestName === "function") {
      return global.WeddingRsvp.getGuestName();
    }
    return "";
  }

  function syncWishSendNameField() {
    const { sendNameGroup, sendName } = els();
    const guestName = knownGuestName();
    if (!sendNameGroup) return;
    sendNameGroup.classList.toggle("is-hidden", Boolean(guestName));
    if (sendName && guestName) sendName.value = guestName;
  }

  function updateWishSendCount() {
    const { sendMessage, sendCount } = els();
    if (!sendMessage || !sendCount) return;
    const max = global.WeddingConfig.messageMaxLength;
    if (sendMessage.value.length > max) {
      sendMessage.value = sendMessage.value.slice(0, max);
    }
    const current = sendMessage.value.length;
    sendCount.textContent = current + " / " + max;
    sendCount.classList.toggle("is-near-limit", current > max * 0.9);
  }

  function setWishSendStatus(text, type) {
    const { sendStatus } = els();
    if (!sendStatus) return;
    sendStatus.textContent = text || "";
    sendStatus.classList.remove("is-error", "is-success", "loading-dots");
    if (type === "error") sendStatus.classList.add("is-error");
    if (type === "success") sendStatus.classList.add("is-success");
    if (type === "loading") sendStatus.classList.add("loading-dots");
  }

  function setWishSending(isSending) {
    const { sendButton } = els();
    if (!sendButton) return;
    sendButton.disabled = isSending;
    sendButton.textContent = isSending
      ? "Sending..."
      : global.WeddingConfig.copy.sendWishButton;
  }

  async function handleWishSend(event) {
    event.preventDefault();
    const {
      sendName,
      sendNameError,
      sendMessage,
      sendMessageError,
    } = els();
    const copy = global.WeddingConfig.copy;
    const guestName = (knownGuestName() || (sendName && sendName.value) || "").trim();
    const wishMessage = (sendMessage && sendMessage.value ? sendMessage.value : "").trim();
    let ok = true;

    if (!guestName) {
      if (sendNameError) sendNameError.textContent = copy.wishSendNameEmpty;
      ok = false;
    } else if (sendNameError) {
      sendNameError.textContent = "";
    }

    if (!wishMessage) {
      if (sendMessageError) sendMessageError.textContent = copy.wishSendEmpty;
      ok = false;
    } else if (sendMessageError) {
      sendMessageError.textContent = "";
    }

    if (!ok) return;

    setWishSending(true);
    setWishSendStatus("", null);

    const result = await global.WeddingApi.submitWish({
      guest_name: guestName,
      wish_message: wishMessage,
      status: "approved",
    });

    setWishSending(false);

    if (!result || !result.ok) {
      setWishSendStatus(
        (result && result.error) || "Something went wrong. Please try again.",
        "error"
      );
      return;
    }

    addLocalWish({
      guest_name: guestName,
      wish_message: wishMessage,
      submitted_at: new Date().toISOString(),
    });
    cachedWishes = mergeWishes(cachedWishes);
    renderWishes(cachedWishes);

    if (sendMessage) sendMessage.value = "";
    updateWishSendCount();
    setWishSendStatus(copy.wishThanks, "success");
  }

  function init() {
    const {
      heading,
      sendForm,
      sendMessage,
      sendName,
      modalClose,
      modalBackdrop,
    } = els();
    const copy = global.WeddingConfig.copy;
    heading.textContent = copy.wishesHeading;

    const sendLabel = document.getElementById("label-wish-send");
    const sendNameLabel = document.getElementById("label-wish-send-name");
    const sendButton = document.getElementById("btn-wish-send");
    if (sendLabel) sendLabel.textContent = copy.sendWishPrompt;
    if (sendNameLabel) sendNameLabel.textContent = copy.sendWishNamePrompt;
    if (sendButton) sendButton.textContent = copy.sendWishButton;
    if (sendMessage) {
      sendMessage.maxLength = global.WeddingConfig.messageMaxLength;
      sendMessage.placeholder = copy.sendWishPlaceholder;
      sendMessage.addEventListener("input", () => {
        updateWishSendCount();
        const { sendMessageError } = els();
        if (sendMessage.value.trim() && sendMessageError) {
          sendMessageError.textContent = "";
        }
      });
      sendMessage.addEventListener("change", updateWishSendCount);
      updateWishSendCount();
    }
    if (sendName) {
      sendName.addEventListener("input", () => {
        const { sendNameError } = els();
        if (sendName.value.trim() && sendNameError) sendNameError.textContent = "";
      });
    }
    if (sendForm) sendForm.addEventListener("submit", handleWishSend);

    if (modalClose) modalClose.addEventListener("click", closeWishModal);
    if (modalBackdrop) modalBackdrop.addEventListener("click", closeWishModal);

    global.WeddingNav.onChange((step) => {
      if (step === "thanks") {
        syncWishSendNameField();
        loadWishes();
      } else {
        closeWishModal();
        stopFloatLoop();
      }
    });
  }

  global.WeddingWishes = {
    init,
    loadWishes,
    addLocalWish,
  };
})(window);
