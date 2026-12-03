export const ONBOARDING_CACHE_NAME = "tecendo-vozes-ui-v1";
export const ONBOARDING_SEEN_KEY = "/_onboarding-seen";

export function isCacheStorageAvailable(): boolean {
  return (
    typeof window !== "undefined" &&
    "caches" in window &&
    typeof window.caches?.open === "function"
  );
}

/**
 * Checks the browser's Cache Storage to determine whether the user has already
 * seen or dismissed the initial welcome screen, without touching cookies,
 * localStorage, or sessionStorage.
 */
export async function hasSeenOnboardingInCache(): Promise<boolean> {
  if (!isCacheStorageAvailable()) {
    return false;
  }

  try {
    const cache = await window.caches.open(ONBOARDING_CACHE_NAME);
    const match = await cache.match(ONBOARDING_SEEN_KEY);
    return Boolean(match);
  } catch {
    return false;
  }
}

/**
 * Persists a lightweight marker in the browser's Cache Storage so the welcome
 * modal is shown only on the first visit (resets naturally if cache is cleared).
 */
export async function markOnboardingSeenInCache(): Promise<void> {
  if (!isCacheStorageAvailable()) {
    return;
  }

  try {
    const cache = await window.caches.open(ONBOARDING_CACHE_NAME);
    await cache.put(
      ONBOARDING_SEEN_KEY,
      new Response("1", {
        headers: { "Content-Type": "text/plain" },
      }),
    );
  } catch {
    // Ignore storage quota or private-mode restrictions gracefully
  }
}
