import { describe, expect, it } from "vitest";
import { getPromotionCountdown } from "@/lib/promotion";

describe("promotion countdown", () => {
  it("counts down from the selected Pakistan-time deadline", () => {
    const now = Date.parse("2026-12-14T06:00:00Z");
    expect(getPromotionCountdown("2026-12-14T12:00", now)).toEqual({ days: 0, hours: 1, minutes: 0, seconds: 0 });
  });

  it("hides invalid or expired deadlines", () => {
    const now = Date.parse("2026-12-14T07:00:01Z");
    expect(getPromotionCountdown("not-a-deadline", now)).toBeNull();
    expect(getPromotionCountdown("2026-12-14T12:00", now)).toBeNull();
  });
});