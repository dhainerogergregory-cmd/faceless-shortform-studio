import { describe, expect, it } from "vitest";

import {
  canCreateVideo,
  getRemainingVideoQuota,
  VIDEO_PLAN_BY_ID,
} from "@/lib/plans";

describe("Provisional autonomous video plans", () => {
  it("uses the exact Free limits and ViralAI watermark", () => {
    expect(VIDEO_PLAN_BY_ID.free).toMatchObject({
      priceEur: 0,
      videosPerMonth: 2,
      maxDurationSeconds: 15,
      hasWatermark: true,
    });
  });

  it("uses the exact Creator limits without a watermark", () => {
    expect(VIDEO_PLAN_BY_ID.creator).toMatchObject({
      priceEur: 9.99,
      videosPerMonth: 4,
      maxDurationSeconds: 20,
      hasWatermark: false,
    });
  });

  it("uses the exact Pro limits without a watermark", () => {
    expect(VIDEO_PLAN_BY_ID.pro).toMatchObject({
      priceEur: 19.99,
      videosPerMonth: 10,
      maxDurationSeconds: 30,
      hasWatermark: false,
    });
  });

  it("does not retain Starter in the new catalog", () => {
    expect(VIDEO_PLAN_BY_ID).not.toHaveProperty("starter");
  });

  it("calculates remaining quotas without allowing negative values", () => {
    expect(getRemainingVideoQuota("free", 0)).toBe(2);
    expect(getRemainingVideoQuota("free", 2)).toBe(0);
    expect(getRemainingVideoQuota("creator", 99)).toBe(0);
  });

  it("enforces duration and quota together for every plan", () => {
    expect(canCreateVideo("free", 0, 15)).toBe(true);
    expect(canCreateVideo("free", 0, 16)).toBe(false);
    expect(canCreateVideo("creator", 3, 20)).toBe(true);
    expect(canCreateVideo("creator", 4, 20)).toBe(false);
    expect(canCreateVideo("pro", 9, 30)).toBe(true);
    expect(canCreateVideo("pro", 10, 30)).toBe(false);
    expect(canCreateVideo("pro", 0, 31)).toBe(false);
    expect(canCreateVideo("pro", 0, 0)).toBe(false);
  });
});
