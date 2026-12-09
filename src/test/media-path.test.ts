import { describe, expect, it } from "vitest";
import { isSafeMediaPath } from "@/lib/media-path";

describe("isSafeMediaPath", () => {
  it("allows generated relative media paths", () => {
    expect(isSafeMediaPath("content/1794917493797-example-image.png")).toBe(true);
    expect(isSafeMediaPath("branding/company_logo.webp")).toBe(true);
  });

  it("rejects traversal and malformed paths", () => {
    for (const path of ["", "/content/image.png", "content/../secret.png", "content//image.png", "content/image name.png"]) {
      expect(isSafeMediaPath(path)).toBe(false);
    }
  });
});