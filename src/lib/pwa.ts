const PREVIEW_SUFFIXES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];
const PREVIEW_LABEL_RE = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const DEV_PROJECT_LABEL_RE = /^project--[a-z0-9-]+-dev$/;

export function shouldRefuseServiceWorker(win: Window = window): boolean {
  if (!import.meta.env.PROD) return true;

  try {
    if (win.self !== win.top) return true;
  } catch {
    return true;
  }

  const params = new URLSearchParams(win.location.search);
  if (params.get("sw") === "off") return true;

  const host = win.location.hostname.toLowerCase();
  if (
    host === "lovableproject.com" ||
    host.endsWith(".lovableproject.com") ||
    host === "lovableproject-dev.com" ||
    host.endsWith(".lovableproject-dev.com") ||
    host === "beta.lovable.dev" ||
    host.endsWith(".beta.lovable.dev")
  ) {
    return true;
  }

  for (const suffix of PREVIEW_SUFFIXES) {
    if (host.endsWith(suffix)) {
      const firstLabel = host.slice(0, -suffix.length);
      if (PREVIEW_LABEL_RE.test(firstLabel) || DEV_PROJECT_LABEL_RE.test(firstLabel)) {
        return true;
      }
    }
  }

  return false;
}

async function unregisterAppServiceWorkers(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.allSettled(
      registrations
        .filter((reg) => {
          const scriptUrl = reg.active?.scriptURL || reg.waiting?.scriptURL || reg.installing?.scriptURL || "";
          return scriptUrl.endsWith("/sw.js");
        })
        .map((reg) => reg.unregister()),
    );
  } catch {
    // Ignore cleanup errors on restricted origins
  }
}

export async function registerAppServiceWorker(): Promise<void> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

  if (shouldRefuseServiceWorker(window)) {
    await unregisterAppServiceWorkers();
    return;
  }

  try {
    const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    if ("caches" in window) {
      try {
        const cache = await caches.open(`workbox-runtime-${registration.scope}`);
        const existing = await cache.match(window.location.pathname);
        if (!existing) {
          await cache.add(window.location.pathname);
        }
      } catch {
        // Ignore opportunistic initial page caching failure
      }
    }
  } catch {
    // Registration failed silently; app continues online
  }
}