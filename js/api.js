(function (global) {
  const TIMEOUT_MS = 20000;

  function getApiUrl() {
    return (global.WeddingConfig && global.WeddingConfig.apiUrl) || "";
  }

  function parseJsonSafe(text) {
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  }

  async function request(method, payload) {
    const apiUrl = getApiUrl();
    if (!apiUrl) {
      return {
        ok: false,
        error:
          "API URL is not configured yet. Set WeddingConfig.apiUrl after deploying Google Apps Script.",
        demo: true,
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const options = {
        method,
        signal: controller.signal,
      };

      if (method === "POST") {
        options.headers = { "Content-Type": "text/plain;charset=utf-8" };
        options.body = JSON.stringify(payload || {});
      } else if (payload && Object.keys(payload).length) {
        const url = new URL(apiUrl);
        Object.entries(payload).forEach(([key, value]) => {
          url.searchParams.set(key, String(value));
        });
        const response = await fetch(url.toString(), options);
        clearTimeout(timer);
        const text = await response.text();
        const data = parseJsonSafe(text);
        if (!data) {
          return { ok: false, error: "Unexpected response from server." };
        }
        return data;
      }

      const response = await fetch(apiUrl, { ...options, redirect: "follow" });
      clearTimeout(timer);
      const text = await response.text();
      const data = parseJsonSafe(text);
      if (!data) {
        return {
          ok: false,
          error:
            "Unexpected response from server. Confirm the Apps Script web app is deployed and apiUrl is current.",
        };
      }
      return data;
    } catch (err) {
      clearTimeout(timer);
      if (err && err.name === "AbortError") {
        return { ok: false, error: "Request timed out. Please try again." };
      }
      return {
        ok: false,
        error: "Network error. Please check your connection and try again.",
      };
    }
  }

  async function getApprovedWishes() {
    const apiUrl = getApiUrl();
    if (!apiUrl) {
      return {
        ok: true,
        demo: true,
        data: { wishes: [] },
      };
    }
    return request("GET", { action: "getWishes" });
  }

  async function submitRsvp(rsvp) {
    const apiUrl = getApiUrl();
    if (!apiUrl) {
      // Local demo mode so the journey can be tested without Apps Script
      return {
        ok: true,
        demo: true,
        data: { id: "demo-" + Date.now() },
      };
    }
    return request("POST", { action: "submitRsvp", ...rsvp });
  }

  async function submitWish(wish) {
    const payload = Object.assign({}, wish, { status: "approved" });
    const apiUrl = getApiUrl();
    if (!apiUrl) {
      return {
        ok: true,
        demo: true,
        data: {
          id: "demo-wish-" + Date.now(),
          status: "approved",
        },
      };
    }
    return request("POST", { action: "submitWish", ...payload });
  }

  global.WeddingApi = {
    getApprovedWishes,
    submitRsvp,
    submitWish,
  };
})(window);
