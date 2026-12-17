(function (global) {
  const config = global.WeddingConfig;
  let audio;
  let toggleBtn;
  let iconOn;
  let iconOff;
  let unlocked = false;

  function isMuted() {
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
    toggleBtn.setAttribute(
      "aria-label",
      muted ? "Unmute background music" : "Mute background music"
    );
    if (iconOn && iconOff) {
      iconOn.classList.toggle("is-hidden", muted);
      iconOff.classList.toggle("is-hidden", !muted);
    }
  }

  function unlockAndPlay() {
    if (!audio) return;
    unlocked = true;
    audio.volume = config.musicVolume;
    if (!isMuted()) {
      audio.muted = false;
      audio.play().catch(() => {});
    }
  }

  function init() {
    audio = document.getElementById("bg-music");
    toggleBtn = document.getElementById("music-toggle");
    iconOn = document.getElementById("music-icon-on");
    iconOff = document.getElementById("music-icon-off");

    if (!audio || !toggleBtn) return;

    audio.src = config.musicPath;
    audio.volume = config.musicVolume;
    audio.muted = isMuted();
    updateUI(isMuted());

    toggleBtn.addEventListener("click", () => {
      unlockAndPlay();
      setMuted(!isMuted());
    });
  }

  global.WeddingMusic = {
    init,
    unlockAndPlay,
    setMuted,
    isMuted,
  };
})(window);
