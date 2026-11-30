import { describe, expect, it } from "vitest";

import {
  ADMIN_EMAIL,
  CONTACT_EMAIL,
  isPaymentConfigured,
  OFFER_BY_ID,
  ORDERED_STATUSES,
  paymentSettingsSchema,
} from "@/lib/catalog";
import { sanitizeRedirectPath } from "@/lib/auth";

describe("ViralAI Studio business rules", () => {
  it("uses the corrected .fr address for both contact and administrator", () => {
    expect(CONTACT_EMAIL).toBe("bijou62300@sfr.fr");
    expect(ADMIN_EMAIL).toBe("bijou62300@sfr.fr");
  });

  it("keeps the exact offer quantities and prices", () => {
    expect(OFFER_BY_ID.starter).toMatchObject({ videosPerMonth: 4, priceEur: 9 });
    expect(OFFER_BY_ID.creator).toMatchObject({ videosPerMonth: 8, priceEur: 19 });
    expect(OFFER_BY_ID.pro).toMatchObject({ videosPerMonth: 12, priceEur: 29 });
  });

  it("keeps the five required order statuses in workflow order", () => {
    expect(ORDERED_STATUSES).toEqual([
      "recue",
      "paiement_a_verifier",
      "payee",
      "en_preparation",
      "terminee",
    ]);
  });

  it("never treats missing bank details as configured", () => {
    expect(isPaymentConfigured(null)).toBe(false);
    expect(isPaymentConfigured({ beneficiary: "", iban: "" })).toBe(false);
    expect(isPaymentConfigured({ beneficiary: "Studio", iban: "" })).toBe(false);
    expect(isPaymentConfigured({ beneficiary: "", iban: "FR76" })).toBe(false);
    expect(isPaymentConfigured({ beneficiary: "Studio", iban: "FR76" })).toBe(true);
  });

  it("accepts empty bank settings so the admin can hide them again", () => {
    expect(
      paymentSettingsSchema.parse({
        beneficiary: "",
        iban: "",
        bic: "",
        bank_name: "",
        instructions: "",
      }),
    ).toEqual({ beneficiary: "", iban: "", bic: "", bank_name: "", instructions: "" });
  });

  it("rejects external and authentication-loop post-login redirects", () => {
    expect(sanitizeRedirectPath("https://example.com")).toBe("/espace-client");
    expect(sanitizeRedirectPath("//example.com")).toBe("/espace-client");
    expect(sanitizeRedirectPath("/auth?redirect=/commander")).toBe("/espace-client");
    expect(sanitizeRedirectPath("/commander?plan=pro")).toBe("/commander?plan=pro");
  });
});
