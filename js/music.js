(function (global) {
  const config = global.WeddingConfig;
  let audio;
  let toggleBtn;
  let iconOn;
  let iconOff;
  let unlocked = false;
  let gestureBound = false;

  function isMyPage() {
    return document.body.classList.contains("page-my");
  }

  function musicSrc() {
    const path = isMyPage()
      ? config.musicPathMy || config.musicPath
      : config.musicPath;
    return new URL(path, window.location.origin + "/").href;
  }

  function isMuted() {
    if (isMyPage()) return false;
    const key = config.storageKeys.musicMuted;
    const stored = localStorage.getItem(key);
    if (stored === null) {
      return !config.musicEnabledByDefault;
    }
    return stored === "1";
  }

  function setMuted(muted) {
    localStorage.setItem(config.storageKeys.musicMuted, muted ? "1" : "0");
    updateUI(muted);
    if (!audio) return;
    audio.muted = muted;
    if (!muted && unlocked) {
      audio.play().catch(() => {});
    }
  }

  function updateUI(muted) {
    if (!toggleBtn) return;
    toggleBtn.setAttribute("aria-pressed", muted ? "true" : "false");
    const myanmar = document.documentElement.lang === "my";
    toggleBtn.setAttribute(
      "aria-label",
      myanmar
        ? muted
          ? "နောက်ခံတေးဂီတ ဖွင့်ရန်"
          : "နောက်ခံတေးဂီတ ပိတ်ရန်"
        : muted
          ? "Unmute background music"
          : "Mute background music"
    );
    if (iconOn && iconOff) {
      iconOn.classList.toggle("is-hidden", muted);
      iconOff.classList.toggle("is-hidden", !muted);
    }
  }

  function unlockAndPlay() {
    if (!audio) return Promise.resolve();
    unlocked = true;
    audio.volume = config.musicVolume;
    if (isMuted()) {
      audio.muted = true;
      return Promise.resolve();
    }
    audio.muted = false;
    return audio.play().catch(() => {});
  }

  function bindFirstGesture() {
    if (gestureBound) return;
    gestureBound = true;

    const events = ["pointerdown", "touchstart", "keydown", "click"];

    function onFirstGesture() {
      events.forEach((type) => {
        document.removeEventListener(type, onFirstGesture, true);
      });
      unlockAndPlay();
    }

    events.forEach((type) => {
      document.addEventListener(type, onFirstGesture, {
        capture: true,
        passive: true,
      });
    });
  }

  function tryAutoplay() {
    if (!audio || isMuted()) {
      bindFirstGesture();
      return;
    }

    audio.muted = false;
    audio.volume = config.musicVolume;
    const playPromise = audio.play();

    if (!playPromise || typeof playPromise.then !== "function") {
      unlocked = true;
      return;
    }

    playPromise
      .then(() => {
        unlocked = true;
      })
      .catch(() => {
        // Browser blocked autoplay with sound — wait for any user gesture
        bindFirstGesture();
      });
  }

  function init() {
    audio = document.getElementById("bg-music");
    toggleBtn = document.getElementById("music-toggle");
    iconOn = document.getElementById("music-icon-on");
    iconOff = document.getElementById("music-icon-off");

    if (!audio) return;
    if (!isMyPage() && !toggleBtn) return;

    audio.src = musicSrc();
    audio.loop = true;
    audio.preload = "auto";
    audio.setAttribute("playsinline", "");
    audio.volume = config.musicVolume;
    audio.muted = isMuted();
    updateUI(isMuted());

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const nextMuted = !isMuted();
        unlocked = true;
        setMuted(nextMuted);
        if (!nextMuted) {
          audio.play().catch(() => {});
        }
      });
    }

    tryAutoplay();
  }

  global.WeddingMusic = {
    init,
    unlockAndPlay,
    setMuted,
    isMuted,
  };
})(window);
