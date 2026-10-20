import { beforeEach, describe, expect, it } from "vitest";
import { toSafeErrorMessage } from "./apiErrors";
import { formatTimeAgo } from "./timeFormat";
import { applyPostUpdate } from "./postList";
import { fitWithin } from "./image";
import { insertAtCursor } from "./text";
import { local } from "./storage";
import { getDecodedTokenProfile } from "./authHelpers";

describe("toSafeErrorMessage", () => {
  const fallback = "Something went wrong";

  it("explains network, rate-limit and server errors in plain words", () => {
    expect(toSafeErrorMessage({ status: undefined }, { fallback })).toMatch(/can't reach the server/i);
    expect(toSafeErrorMessage({ status: 429 }, { fallback })).toMatch(/too many attempts/i);
    expect(toSafeErrorMessage({ status: 503 }, { fallback })).toMatch(/on our side/i);
  });

  it("never shows a server message that echoes what the user typed", () => {
    const response = { status: 400, message: '"password" with value "Secret1!" fails to match' };
    expect(toSafeErrorMessage(response, { fallback })).toBe(fallback);
    expect(toSafeErrorMessage({ status: 400, message: "bad Secret1!" }, { fallback, secrets: ["Secret1!"] })).toBe(fallback);
  });

  it("shows a harmless server message, unless told not to", () => {
    expect(toSafeErrorMessage({ status: 409, message: "Email already exists" }, { fallback })).toBe("Email already exists");
    expect(toSafeErrorMessage({ status: 400, message: "wrong" }, { fallback, showServerMessage: false })).toBe(fallback);
  });
});

describe("formatTimeAgo", () => {
  const now = new Date("2026-06-15T12:00:00Z").getTime();
  const ago = (seconds) => new Date(now - seconds * 1000).toISOString();

  it("rounds down to the largest unit", () => {
    expect(formatTimeAgo(ago(30), { now })).toBe("Just now");
    expect(formatTimeAgo(ago(5 * 60), { now })).toBe("5m");
    expect(formatTimeAgo(ago(3 * 3600), { now })).toBe("3h");
    expect(formatTimeAgo(ago(2 * 86400), { now })).toBe("2d");
    expect(formatTimeAgo(ago(15 * 86400), { now })).toBe("2w");
    expect(formatTimeAgo(ago(400 * 86400), { now })).toBe("1y");
  });

  it("adds 'ago' when asked, and handles missing dates", () => {
    expect(formatTimeAgo(ago(120), { now, suffix: true })).toBe("2m ago");
    expect(formatTimeAgo(null, { now })).toBe("Just now");
    expect(formatTimeAgo("not a date", { now })).toBe("Just now");
  });
});

describe("applyPostUpdate", () => {
  const posts = [
    { _id: "a", body: "first" },
    { _id: "b", body: "second" },
  ];

  it("merges changes into the matching post only", () => {
    expect(applyPostUpdate(posts, "b", { body: "edited" })).toEqual([
      { _id: "a", body: "first" },
      { _id: "b", body: "edited" },
    ]);
  });

  it("removes a deleted post", () => {
    expect(applyPostUpdate(posts, "a", { isDeleted: true })).toEqual([{ _id: "b", body: "second" }]);
  });

  it("puts a newly shared post on top", () => {
    const shared = { _id: "c" };
    const result = applyPostUpdate(posts, "a", { sharesCount: 1, newSharedPost: shared });
    expect(result[0]).toBe(shared);
    expect(result).toHaveLength(3);
  });
});

describe("fitWithin", () => {
  it("scales the longest side down to the limit, keeping the ratio", () => {
    expect(fitWithin(2400, 1200, 1200)).toEqual({ width: 1200, height: 600 });
    expect(fitWithin(600, 3000, 1200)).toEqual({ width: 240, height: 1200 });
  });

  it("never scales a small image up", () => {
    expect(fitWithin(300, 200, 1200)).toEqual({ width: 300, height: 200 });
  });
});

describe("insertAtCursor", () => {
  it("inserts at the cursor", () => {
    const textarea = { selectionStart: 5, selectionEnd: 5 };
    expect(insertAtCursor(textarea, "Hello world", "!").value).toBe("Hello! world");
  });

  it("replaces the selected text", () => {
    const textarea = { selectionStart: 6, selectionEnd: 11 };
    expect(insertAtCursor(textarea, "Hello world", "🙂").value).toBe("Hello 🙂");
  });

  it("appends when there's no textarea", () => {
    expect(insertAtCursor(null, "Hi", "👋").value).toBe("Hi👋");
  });
});

describe("storage", () => {
  beforeEach(() => localStorage.clear());

  it("round-trips JSON and plain text", () => {
    local.set("list", [1, 2]);
    local.setText("theme", "dark");
    expect(local.get("list")).toEqual([1, 2]);
    expect(local.getText("theme")).toBe("dark");
  });

  it("falls back instead of throwing on missing or broken data", () => {
    localStorage.setItem("broken", "{not json");
    expect(local.get("broken", "fallback")).toBe("fallback");
    expect(local.get("missing", [])).toEqual([]);
  });
});

describe("getDecodedTokenProfile", () => {
  const tokenFor = (payload) => `header.${btoa(JSON.stringify(payload))}.signature`;

  it("reads the user from the token", () => {
    expect(getDecodedTokenProfile(tokenFor({ id: "u1", name: "Sara", username: "sara" }))).toEqual({
      id: "u1",
      name: "Sara",
      username: "sara",
      photo: "",
    });
  });

  it("returns null for a missing or malformed token", () => {
    expect(getDecodedTokenProfile("")).toBeNull();
    expect(getDecodedTokenProfile("not-a-jwt")).toBeNull();
  });
});
