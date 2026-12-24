(function (global) {
  function saveGiftImage(url, filename) {
    return fetch(url)
      .then(function (response) {
        if (!response.ok) throw new Error("save failed");
        return response.blob();
      })
      .then(function (blob) {
        var file = new File([blob], filename, { type: blob.type || "image/jpeg" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          return navigator.share({ files: [file], title: filename });
        }

        var objectUrl = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = objectUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(function () {
          URL.revokeObjectURL(objectUrl);
        }, 1000);
      })
      .catch(function () {
        window.open(url, "_blank", "noopener");
      });
  }

  function initGiftSaves() {
    var buttons = document.querySelectorAll(".gift-save");
    buttons.forEach(function (button) {
      button.addEventListener("click", function (event) {
        event.preventDefault();
        saveGiftImage(button.getAttribute("href"), button.getAttribute("download") || "wedding-gift-qr.jpg");
      });
    });
  }

  function initSectionNav() {
    var buttons = document.querySelectorAll(".section-jump");
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var target = document.getElementById(button.getAttribute("data-scroll-target"));
        if (!target) return;
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function init() {
    if (global.WeddingMusic) global.WeddingMusic.init();
    initGiftSaves();
    initSectionNav();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
