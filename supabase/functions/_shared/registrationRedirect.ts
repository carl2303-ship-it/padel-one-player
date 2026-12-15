/** Success/cancel redirects after tournament Stripe checkout — never Boost. */

const FALLBACK = "https://padel1.app";
const STORE_CANONICAL = "https://store.padel1.app";

/**
 * Resolve post-payment redirect. Blocks discontinued boostpadel.store and
 * remaps legacy store hosts to store.padel1.app / padel1.app.
 */
export function resolveRegistrationRedirectUrl(raw: string | null | undefined): string {
  if (!raw || !String(raw).trim()) return FALLBACK;
  let parsed: URL;
  try {
    parsed = new URL(String(raw).trim());
  } catch {
    return FALLBACK;
  }

  const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();

  if (host.includes("boostpadel") || host.includes("boospadel")) {
    return FALLBACK;
  }
  if (host === "store.padel.app") {
    return STORE_CANONICAL;
  }
  if (host === "sportsevents.app" && parsed.pathname.replace(/\/+$/, "") === "/store") {
    return STORE_CANONICAL;
  }

  return parsed.toString().replace(/\/$/, "") === raw.trim().replace(/\/$/, "")
    ? raw.trim()
    : parsed.origin + parsed.pathname.replace(/\/$/, "");
}
