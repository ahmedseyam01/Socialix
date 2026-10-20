import { describe, expect, it } from "vitest";
import { registerSchema } from "./registerSchema";

const yearsAgo = (years) => {
  const date = new Date();
  date.setFullYear(date.getFullYear() - years);
  return date.toISOString().slice(0, 10);
};

const valid = {
  name: "Sara Ali",
  username: "sara_ali",
  email: "sara@example.com",
  gender: "female",
  dateOfBirth: yearsAgo(25),
  password: "Strong#Pass1",
  rePassword: "Strong#Pass1",
};

// The first error per field — the one the form shows
const errorsFor = (overrides) => {
  const result = registerSchema.safeParse({ ...valid, ...overrides });
  const errors = {};
  for (const issue of result.success ? [] : result.error.issues) errors[issue.path[0]] ??= issue.message;
  return errors;
};

describe("registerSchema", () => {
  it("accepts a valid form", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("requires an adult", () => {
    expect(errorsFor({ dateOfBirth: yearsAgo(17) }).dateOfBirth).toMatch(/at least 18/);
    expect(errorsFor({ dateOfBirth: yearsAgo(18) }).dateOfBirth).toBeUndefined();
  });

  it("explains each missing password rule", () => {
    expect(errorsFor({ password: "short", rePassword: "short" }).password).toMatch(/at least 8/);
    expect(errorsFor({ password: "lowercase1!", rePassword: "lowercase1!" }).password).toMatch(/uppercase/);
    expect(errorsFor({ password: "NoNumber!!", rePassword: "NoNumber!!" }).password).toMatch(/number/);
    expect(errorsFor({ password: "NoSpecial11", rePassword: "NoSpecial11" }).password).toMatch(/special/);
  });

  it("puts the mismatch error on the confirm field", () => {
    expect(errorsFor({ rePassword: "Other#Pass1" }).rePassword).toBe("Passwords don't match");
  });

  it("shows a friendly message when no gender is picked", () => {
    expect(errorsFor({ gender: "" }).gender).toBe("Please select a gender");
  });

  it("checks the username and name characters", () => {
    expect(errorsFor({ username: "bad name" }).username).toMatch(/letters, numbers, and underscores/);
    expect(errorsFor({ name: "Sara1" }).name).toMatch(/only letters/);
  });
});
