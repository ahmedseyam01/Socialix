import { beforeEach, describe, expect, it } from "vitest";
import { countComments, handleOf, isLikedBy, profilePath } from "./postHelpers";
import { isCommentOwner, parseCommentContent, replyCountOf, saveCommentImage } from "./comments/commentHelpers";

describe("postHelpers", () => {
  it("isLikedBy matches ids or user objects", () => {
    expect(isLikedBy(["u1", "u2"], "u2")).toBe(true);
    expect(isLikedBy([{ _id: "u1" }], "u1")).toBe(true);
    expect(isLikedBy([{ _id: "u1" }], "u3")).toBe(false);
    expect(isLikedBy(undefined, "u1")).toBe(false);
  });

  it("countComments counts replies too, or falls back to the server count", () => {
    expect(countComments([{ repliesCount: 2 }, { replies: [{}, {}, {}] }])).toBe(7);
    expect(countComments([], 4)).toBe(4);
  });

  it("builds handles and profile links", () => {
    expect(handleOf({ username: "Sara_K" })).toBe("sara_k");
    expect(handleOf({ name: "Omar Ali" })).toBe("omar");
    expect(profilePath({ _id: "u1" })).toBe("/profile/u1");
    expect(profilePath(null)).toBe("/profile");
  });
});

describe("commentHelpers", () => {
  beforeEach(() => localStorage.clear());

  it("isCommentOwner compares ids, then usernames", () => {
    expect(isCommentOwner({ commentCreator: { _id: "u1" } }, { _id: "u1" })).toBe(true);
    expect(isCommentOwner({ commentCreator: { _id: "u1" } }, { id: "u2" })).toBe(false);
    expect(isCommentOwner({ commentCreator: { username: "sara" } }, { username: "sara" })).toBe(true);
    expect(isCommentOwner({ commentCreator: { _id: "u1" } }, null)).toBe(false);
  });

  it("parseCommentContent hides the invisible text of image-only comments", () => {
    expect(parseCommentContent({ content: "​​" }).text).toBe("");
    expect(parseCommentContent({ content: "📷 Photo" }).text).toBe("");
    expect(parseCommentContent({ content: "Nice post" }).text).toBe("Nice post");
  });

  it("parseCommentContent finds images in the text or in this browser", () => {
    const fromText = parseCommentContent({ content: "look https://x.com/cat.png" });
    expect(fromText).toEqual({ text: "look", image: "https://x.com/cat.png" });

    saveCommentImage("c1", "data:image/jpeg;base64,AAA");
    expect(parseCommentContent({ _id: "c1", content: "​​" }).image).toBe("data:image/jpeg;base64,AAA");
  });

  it("replyCountOf prefers loaded replies, then the server's count", () => {
    expect(replyCountOf({ repliesCount: 5 }, [{}, {}])).toBe(2);
    expect(replyCountOf({ repliesCount: 5 }, [])).toBe(5);
    expect(replyCountOf({ replies: [{}] })).toBe(1);
  });
});
