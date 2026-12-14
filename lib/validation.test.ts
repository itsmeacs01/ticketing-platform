import { describe, expect, it } from "vitest";
import { isValidEmail, validateCustomer } from "./validation";

describe("isValidEmail", () => {
  it("accepts a well-formed address", () => {
    expect(isValidEmail("jane@example.com")).toBe(true);
  });

  it("trims surrounding whitespace before validating", () => {
    expect(isValidEmail("  jane@example.com  ")).toBe(true);
  });

  it("rejects addresses without a domain dot", () => {
    expect(isValidEmail("jane@example")).toBe(false);
  });

  it("rejects addresses missing the local part or @", () => {
    expect(isValidEmail("example.com")).toBe(false);
    expect(isValidEmail("@example.com")).toBe(false);
  });

  it("rejects empty input", () => {
    expect(isValidEmail("")).toBe(false);
    expect(isValidEmail("   ")).toBe(false);
  });
});

describe("validateCustomer", () => {
  it("returns no errors for valid details", () => {
    expect(validateCustomer({ email: "jane@example.com", fullName: "Jane Doe" })).toEqual({});
  });

  it("flags a missing email", () => {
    const errors = validateCustomer({ email: "", fullName: "Jane" });
    expect(errors.email).toBeTruthy();
  });

  it("flags an invalid email", () => {
    const errors = validateCustomer({ email: "nope", fullName: "Jane" });
    expect(errors.email).toBeTruthy();
  });

  it("flags a blank full name (whitespace only)", () => {
    const errors = validateCustomer({ email: "jane@example.com", fullName: "   " });
    expect(errors.fullName).toBeTruthy();
  });
});
