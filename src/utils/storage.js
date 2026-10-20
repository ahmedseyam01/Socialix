// The only place that touches localStorage / sessionStorage.
// Every call is wrapped: storage can be full, disabled, or blocked (private mode),
// and that should never crash the app — reads fall back, writes are skipped.

function createStore(getArea) {
  const safely = (action, fallback) => {
    try {
      return action(getArea());
    } catch {
      return fallback;
    }
  };

  return {
    /** Read a JSON value */
    get: (key, fallback = null) =>
      safely((area) => {
        const raw = area.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      }, fallback),
    /** Write a JSON value; returns false if it couldn't be saved */
    set: (key, value) =>
      safely((area) => {
        area.setItem(key, JSON.stringify(value));
        return true;
      }, false),
    /** Plain strings (the token, the theme) are stored as-is */
    getText: (key) => safely((area) => area.getItem(key), null),
    setText: (key, value) => safely((area) => area.setItem(key, value)),
    remove: (key) => safely((area) => area.removeItem(key)),
  };
}

/** Survives closing the browser */
export const local = createStore(() => window.localStorage);

/** Lives only as long as the tab */
export const session = createStore(() => window.sessionStorage);
