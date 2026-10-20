// Home feed cache (sessionStorage) so the feed survives navigating away and back

const KEYS = ["cachedPosts", "cachedPage", "cachedHasMore", "scrollPosition"];

export function getSavedData(key, defaultValue) {
  try {
    const serializedData = sessionStorage.getItem(key);
    return serializedData ? JSON.parse(serializedData) : defaultValue;
  } catch {
    return defaultValue;
  }
}

export function setSavedData(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Could not cache "${key}":`, err);
  }
}

export function clearHomeCache() {
  KEYS.forEach((key) => sessionStorage.removeItem(key));
}

// A browser refresh should always load a fresh feed; the cache is only for in-app navigation
const [navigationEntry] = performance.getEntriesByType("navigation");
if (navigationEntry?.type === "reload") clearHomeCache();
