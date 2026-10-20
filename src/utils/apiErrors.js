// Turn a failed API result into a message that's safe to show on screen.
// The API's validation errors can echo submitted values verbatim
// (e.g. `"password" with value "..." fails to match...`), so raw server text
// is only shown when it can't contain anything the user typed.
export function toSafeErrorMessage(response, { fallback, secrets = [], showServerMessage = true } = {}) {
  const status = response?.status;
  if (!status) return "Can't reach the server. Check your connection and try again.";
  if (status === 429) return "Too many attempts. Please wait a moment and try again.";
  if (status >= 500) return "Something went wrong on our side. Please try again later.";
  if (!showServerMessage) return fallback;

  const raw = [response.message, response.errors, response.error].find((v) => typeof v === "string") || "";
  const leaksInput =
    /with value/i.test(raw) || secrets.some((secret) => secret && raw.includes(secret));
  return raw && !leaksInput ? raw : fallback;
}
