import { describe, expect, it } from "vitest";
import { dataEntity, idOf, itemFrom, listFrom, valueFrom } from "./normalize";

describe("idOf", () => {
  it("reads _id, then id, from an object", () => {
    expect(idOf({ _id: "a", id: "b" })).toBe("a");
    expect(idOf({ id: "b" })).toBe("b");
  });

  it("returns a plain id unchanged and null for nothing", () => {
    expect(idOf("abc")).toBe("abc");
    expect(idOf(undefined)).toBeNull();
    expect(idOf({})).toBeNull();
  });
});

describe("listFrom", () => {
  const posts = [{ _id: "1" }];

  it("finds a list wrapped in data", () => {
    expect(listFrom({ success: true, data: { posts } }, "posts")).toBe(posts);
  });

  it("finds a list at the top level", () => {
    expect(listFrom({ posts }, "posts")).toBe(posts);
  });

  it("finds a paginated list ({ posts: { data: [...] } })", () => {
    expect(listFrom({ posts: { data: posts } }, "posts")).toBe(posts);
  });

  it("tries the keys in order", () => {
    expect(listFrom({ data: { suggestions: posts } }, "users", "suggestions")).toBe(posts);
  });

  it("falls back to a bare data array, then to []", () => {
    expect(listFrom({ data: posts }, "posts")).toBe(posts);
    expect(listFrom({ data: { other: 1 } }, "posts")).toEqual([]);
    expect(listFrom(undefined, "posts")).toEqual([]);
  });
});

describe("itemFrom / valueFrom / dataEntity", () => {
  it("finds an object wrapped or not", () => {
    const user = { _id: "u" };
    expect(itemFrom({ data: { user } }, "user")).toBe(user);
    expect(itemFrom({ user }, "user")).toBe(user);
    expect(itemFrom({ user: "not an object" }, "user")).toBeNull();
  });

  it("finds a value only when it has the right type", () => {
    expect(valueFrom({ data: { liked: true } }, "boolean", "liked")).toBe(true);
    expect(valueFrom({ likesCount: "3" }, "number", "likesCount")).toBeUndefined();
    expect(valueFrom({ data: { likesCount: 0 } }, "number", "likesCount")).toBe(0);
  });

  it("treats data as the entity only when it has an id", () => {
    expect(dataEntity({ data: { _id: "p", body: "hi" } })).toEqual({ _id: "p", body: "hi" });
    expect(dataEntity({ data: { post: {} } })).toBeNull();
  });
});
