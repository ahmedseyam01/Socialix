import { describe, expect, it } from "vitest";
import { toNotification } from "./notifications";

describe("toNotification", () => {
  it("reads the current API shape", () => {
    const notification = toNotification({
      _id: "n1",
      type: "LIKE_POST",
      isRead: false,
      sender: { _id: "u1", name: "Sara", photo: "sara.png" },
      post: { _id: "p1", image: "p.png" },
      createdAt: "2026-01-01T00:00:00Z",
    });
    expect(notification).toMatchObject({
      id: "n1",
      type: "like_post",
      isRead: false,
      sender: { id: "u1", name: "Sara", photo: "sara.png" },
      postId: "p1",
      postImage: "p.png",
      isAboutComment: false,
    });
  });

  it("understands older field names", () => {
    const notification = toNotification({
      id: "n2",
      action: "comment",
      read: true,
      actor: { id: "u2", username: "omar" },
      comment: { post: "p9" },
    });
    expect(notification).toMatchObject({
      id: "n2",
      type: "comment",
      isRead: true,
      sender: { id: "u2", name: "omar" },
      postId: "p9",
      isAboutComment: true,
    });
  });

  it("has safe defaults for a nearly empty item", () => {
    const notification = toNotification({ _id: "n3" });
    expect(notification.sender).toEqual({ id: null, name: "Someone", photo: "" });
    expect(notification.postId).toBeNull();
    expect(notification.type).toBe("");
  });

  it("only uses entityId as a post when the entity is a post", () => {
    expect(toNotification({ entityId: "x", entityType: "post" }).postId).toBe("x");
    expect(toNotification({ entityId: "x", entityType: "user" }).postId).toBeNull();
  });
});
