(function (global) {
  const STEP_ORDER = ["welcome", "rsvp", "wishes", "thanks"];
  let current = "welcome";
  let transitioning = false;
  const listeners = [];

  function getStepEl(id) {
    return document.querySelector('[data-step="' + id + '"]');
  }

  function getIndex(id) {
    return STEP_ORDER.indexOf(id);
  }

  async function goTo(nextId, options) {
    const opts = options || {};
    if (transitioning || nextId === current) return false;
    if (STEP_ORDER.indexOf(nextId) === -1) return false;

    const fromEl = getStepEl(current);
    const toEl = getStepEl(nextId);
    if (!fromEl || !toEl) return false;

    transitioning = true;
    const goingBack = getIndex(nextId) < getIndex(current);
    const anim = global.WeddingAnimations;

    fromEl.classList.remove("is-active");
    fromEl.classList.add(goingBack ? "is-exiting-back" : "is-exiting");
    toEl.hidden = false;
    toEl.classList.add("is-active", goingBack ? "is-entering-back" : "is-entering");

    await Promise.all([
      anim.onAnimationEnd(fromEl, 500),
      anim.onAnimationEnd(toEl, 750),
    ]);

    fromEl.classList.remove("is-exiting", "is-exiting-back");
    fromEl.hidden = true;
    toEl.classList.remove("is-entering", "is-entering-back");

    current = nextId;
    transitioning = false;

    listeners.forEach((fn) => {
      try {
        fn(current, opts);
      } catch (e) {
        console.error(e);
      }
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
    return true;
  }

  function onChange(fn) {
    listeners.push(fn);
  }

  function getCurrent() {
    return current;
  }

  function next() {
    const i = getIndex(current);
    if (i < STEP_ORDER.length - 1) {
      return goTo(STEP_ORDER[i + 1]);
    }
    return Promise.resolve(false);
  }

  function back() {
    const i = getIndex(current);
    if (i > 0) {
      return goTo(STEP_ORDER[i - 1]);
    }
    return Promise.resolve(false);
  }

  global.WeddingNav = {
    STEP_ORDER,
    goTo,
    next,
    back,
    onChange,
    getCurrent,
  };
})(window);
