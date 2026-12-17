(function (global) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function onAnimationEnd(el, fallbackMs) {
    return new Promise((resolve) => {
      if (reducedMotion) {
        resolve();
        return;
      }
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        el.removeEventListener("animationend", finish);
        resolve();
      };
      el.addEventListener("animationend", finish);
      setTimeout(finish, fallbackMs);
    });
  }

  function bumpNumber(el) {
    if (!el || reducedMotion) return;
    el.classList.remove("is-bump");
    // Force reflow for restart
    void el.offsetWidth;
    el.classList.add("is-bump");
  }

  function launchConfetti(container) {
    if (!container || reducedMotion) return;

    const colors = [
      "var(--color-primary)",
      "var(--color-primary-deep)",
      "var(--color-secondary)",
      "var(--color-accent-gold)",
      "var(--color-love)",
    ];

    const count = 42;
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement("span");
      const isHeart = i % 5 === 0;
      piece.className = "confetti-piece" + (isHeart ? " is-heart" : "");
      piece.style.left = Math.random() * 100 + "%";
      piece.style.animationDuration = 2.2 + Math.random() * 2.4 + "s";
      piece.style.animationDelay = Math.random() * 0.6 + "s";

      if (isHeart) {
        const img = document.createElement("img");
        img.src = "assets/love/heart.svg";
        img.alt = "";
        img.style.width = "100%";
        img.style.height = "100%";
        piece.appendChild(img);
      } else {
        piece.style.background = colors[i % colors.length];
        piece.style.width = 6 + Math.random() * 8 + "px";
        piece.style.height = 6 + Math.random() * 10 + "px";
        piece.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
      }

      container.appendChild(piece);
      piece.addEventListener("animationend", () => piece.remove());
    }
  }

  global.WeddingAnimations = {
    reducedMotion,
    wait,
    onAnimationEnd,
    bumpNumber,
    launchConfetti,
  };
})(window);
