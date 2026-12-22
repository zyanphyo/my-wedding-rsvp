(function (global) {
  const config = global.WeddingConfig;
  const MY_DIGITS = ["၀", "၁", "၂", "၃", "၄", "၅", "၆", "၇", "၈", "၉"];
  const MY_MONTHS = [
    "ဇန်နဝါရီ",
    "ဖေဖော်ဝါရီ",
    "မတ်",
    "ဧပြီ",
    "မေ",
    "ဇွန်",
    "ဇူလိုင်",
    "ဩဂုတ်",
    "စက်တင်ဘာ",
    "အောက်တိုဘာ",
    "နိုဝင်ဘာ",
    "ဒီဇင်ဘာ",
  ];
  const MY_WEEKDAYS = [
    "တနင်္ဂနွေနေ့",
    "တနင်္လာနေ့",
    "အင်္ဂါနေ့",
    "ဗုဒ္ဓဟူးနေ့",
    "ကြာသပတေးနေ့",
    "သောကြာနေ့",
    "စနေနေ့",
  ];

  function toMyanmarDigits(value) {
    return String(value).replace(/\d/g, (digit) => MY_DIGITS[Number(digit)]);
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && value) el.textContent = value;
  }

  function fillLines(containerId, lines) {
    const container = document.getElementById(containerId);
    if (!container || !lines.length) return;
    container.innerHTML = "";
    lines.forEach((line, index) => {
      const p = document.createElement("p");
      p.textContent = line;
      if (index === lines.length - 1) p.className = "invite-parents";
      container.appendChild(p);
    });
  }

  function parseSide(block) {
    const lines = block
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const degree = lines.length ? lines[lines.length - 1] : "";
    const name = lines.length > 1 ? lines[lines.length - 2] : "";
    const family = lines.slice(0, Math.max(0, lines.length - 2));
    return { family, name, degree };
  }

  function renderInvitation(text) {
    const normalized = String(text || "").replace(/\r/g, "").trim();
    if (!normalized) return;

    const parts = normalized.split(/\n\s*———\s*\n/);
    const leftLines = (parts[0] || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const title = leftLines.shift() || "";
    const groom = parseSide(leftLines.join("\n"));
    const bride = parseSide(parts[1] || "");

    setText("invite-title", title);
    fillLines("invite-groom-family", groom.family);
    setText("invite-groom-name", groom.name);
    setText("invite-groom-degree", groom.degree);
    fillLines("invite-bride-family", bride.family);
    setText("invite-bride-name", bride.name);
    setText("invite-bride-degree", bride.degree);
  }

  function fillDateAndVenue() {
    const isoDate = String(config.weddingDateISO || "").slice(0, 10);
    const parts = isoDate.split("-").map(Number);
    const yearNum = parts[0];
    const monthIndex = parts[1] - 1;
    const dayNum = parts[2];
    const weekday = MY_WEEKDAYS[new Date(Date.UTC(yearNum, monthIndex, dayNum)).getUTCDay()];
    const month = MY_MONTHS[monthIndex];
    const day = toMyanmarDigits(dayNum);
    const year = toMyanmarDigits(yearNum);

    setText("invite-weekday", weekday);
    setText("invite-month", month);
    setText("invite-day", day);
    setText("invite-year", year);
    setText("invite-venue", config.venueName);
    setText("invite-address", config.venueAddress);

    const lockup = document.getElementById("invite-date");
    if (lockup) {
      lockup.setAttribute("aria-label", weekday + "၊ " + day + " " + month + " " + year);
    }
  }

  async function loadInvitationText() {
    try {
      const response = await fetch("/docs/my/invitation-my.txt", { cache: "no-cache" });
      if (!response.ok) throw new Error("Invitation text not found");
      const text = await response.text();
      renderInvitation(text);
    } catch (error) {
      const status = document.getElementById("invite-status");
      if (status) {
        status.hidden = false;
        status.classList.remove("is-hidden");
        status.textContent = "";
      }
    }
  }

  function init() {
    fillDateAndVenue();
    loadInvitationText();
    if (global.WeddingMusic) global.WeddingMusic.init();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
