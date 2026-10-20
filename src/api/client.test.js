import { describe, expect, it, vi } from "vitest";
import { request, requestFirstExistingRoute, toErrorResult } from "./client";

const ok = (data) => () => Promise.resolve({ data });
const fail = (status, data) => () => Promise.reject({ response: { status, data } });

describe("request", () => {
  it("returns success with the picked fields", async () => {
    const result = await request(ok({ message: "done", data: { count: 2 } }), (body) => ({ count: body.data.count }));
    expect(result).toEqual({ success: true, message: "done", count: 2 });
  });

  it("treats a 2xx body with success:false as a failure", async () => {
    const result = await request(ok({ success: false, message: "nope" }));
    expect(result.success).toBe(false);
    expect(result.message).toBe("nope");
  });

  it("turns an HTTP error into { success:false, status, message }", async () => {
    const result = await request(fail(400, { message: "Bad input" }));
    expect(result).toMatchObject({ success: false, status: 400, message: "Bad input" });
  });

  it("reports a network error without a status", async () => {
    const result = await request(() => Promise.reject(new Error("Network Error")));
    expect(result).toEqual({ success: false, status: undefined, message: "Network Error" });
  });
});

describe("toErrorResult", () => {
  it("keeps the server's error fields", () => {
    expect(toErrorResult({ response: { status: 401, data: { message: "token expired" } } })).toEqual({
      message: "token expired",
      success: false,
      status: 401,
    });
  });
});

describe("requestFirstExistingRoute", () => {
  it("moves to the next route only when the route doesn't exist", async () => {
    const second = vi.fn(ok({ message: "ok" }));
    const result = await requestFirstExistingRoute([fail(404, { message: "route not found" }), second]);
    expect(second).toHaveBeenCalledOnce();
    expect(result.success).toBe(true);
  });

  it("stops at a real failure, so a toggle is never sent twice", async () => {
    const second = vi.fn(ok({}));
    const result = await requestFirstExistingRoute([fail(500, { message: "boom" }), second]);
    expect(second).not.toHaveBeenCalled();
    expect(result).toMatchObject({ success: false, status: 500 });
  });
});
