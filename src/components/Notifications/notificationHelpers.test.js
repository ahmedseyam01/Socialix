import { describe, expect, it } from "vitest";
import { categoryOf, getNotificationDescription } from "./notificationHelpers";

const notification = (fields) => ({ message: "", type: "", isAboutComment: false, commentText: null, ...fields });

describe("categoryOf", () => {
  it("groups types for icons", () => {
    expect(categoryOf("like_post")).toBe("like");
    expect(categoryOf("new_comment")).toBe("comment");
    expect(categoryOf("follow")).toBe("follow");
    expect(categoryOf("share")).toBe("other");
  });
});

describe("getNotificationDescription", () => {
  it("uses the server's message when it's specific", () => {
    expect(getNotificationDescription(notification({ message: "replied to your comment" }))).toBe("replied to your comment");
  });

  it("describes the action when the message is vague or missing", () => {
    const vague = "Someone interacted with your post";
    expect(getNotificationDescription(notification({ message: vague, type: "like" }))).toBe("liked your post");
    expect(getNotificationDescription(notification({ type: "comment_like" }))).toBe("liked your comment");
    expect(getNotificationDescription(notification({ type: "like", isAboutComment: true }))).toBe("liked your comment");
    expect(getNotificationDescription(notification({ type: "comment", commentText: "Nice!" }))).toBe('commented: "Nice!"');
    expect(getNotificationDescription(notification({ type: "follow" }))).toBe("started following you");
  });

  it("doesn't claim a like for an unknown type", () => {
    expect(getNotificationDescription(notification({ type: "something_new" }))).toBe("interacted with your post");
  });
});
