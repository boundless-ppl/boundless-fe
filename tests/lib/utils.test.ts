import { cn, formatIdr } from "@/lib/utils";

describe("cn", () => {
  it("merges multiple class names into one string", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
  });

  it("handles conditional and falsy classes", () => {
    expect(cn("base", false && "skipped", "end")).toBe("base end");
  });

  it("resolves tailwind conflicts by keeping the last value", () => {
    expect(cn("p-4", "p-2")).toBe("p-2");
  });
});

describe("formatIdr", () => {
  it("formats a positive integer as IDR without whitespace", () => {
    const result = formatIdr(100000);
    expect(result).toMatch(/Rp[\d.,]+/);
    expect(result).not.toMatch(/\s/);
  });

  it("formats zero as IDR", () => {
    const result = formatIdr(0);
    expect(result).toMatch(/Rp/);
    expect(result).toContain("0");
    expect(result).not.toMatch(/\s/);
  });
});
