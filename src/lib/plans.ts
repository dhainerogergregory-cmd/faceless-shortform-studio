export type PlanId = "free" | "creator" | "pro";
export type PaidPlanId = Exclude<PlanId, "free">;

export interface VideoPlan {
  id: PlanId;
  name: string;
  priceEur: number;
  videosPerMonth: number;
  maxDurationSeconds: number;
  hasWatermark: boolean;
  tagline: string;
  highlights: readonly string[];
  featured?: boolean;
}

// These commercial quotas are provisional. Paid video generation remains disabled
// until the owner has validated a configured provider and measured unit costs.
export const VIDEO_PLANS: readonly VideoPlan[] = [
  {
    id: "free",
    name: "Free",
    priceEur: 0,
    videosPerMonth: 2,
    maxDurationSeconds: 15,
    hasWatermark: true,
    tagline: "Pour préparer vos premiers concepts et tester l’espace créatif.",
    highlights: [
      "2 vidéos par période mensuelle",
      "15 secondes maximum par vidéo",
      "Filigrane ViralAI",
      "Aucun paiement requis",
    ],
  },
  {
    id: "creator",
    name: "Creator",
    priceEur: 9.99,
    videosPerMonth: 4,
    maxDurationSeconds: 20,
    hasWatermark: false,
    tagline: "Pour développer un rythme de publication régulier.",
    highlights: [
      "4 vidéos par période mensuelle",
      "20 secondes maximum par vidéo",
      "Sans filigrane",
      "Activation manuelle après virement vérifié",
    ],
    featured: true,
  },
  {
    id: "pro",
    name: "Pro",
    priceEur: 19.99,
    videosPerMonth: 10,
    maxDurationSeconds: 30,
    hasWatermark: false,
    tagline: "Pour une présence soutenue sur plusieurs plateformes.",
    highlights: [
      "10 vidéos par période mensuelle",
      "30 secondes maximum par vidéo",
      "Sans filigrane",
      "Activation manuelle après virement vérifié",
    ],
  },
] as const;

export const VIDEO_PLAN_BY_ID: Record<PlanId, VideoPlan> = {
  free: VIDEO_PLANS[0]!,
  creator: VIDEO_PLANS[1]!,
  pro: VIDEO_PLANS[2]!,
};

export function getRemainingVideoQuota(planId: PlanId, usedVideos: number): number {
  return Math.max(0, VIDEO_PLAN_BY_ID[planId].videosPerMonth - Math.max(0, usedVideos));
}

export function canCreateVideo(
  planId: PlanId,
  usedVideos: number,
  durationSeconds: number,
): boolean {
  const plan = VIDEO_PLAN_BY_ID[planId];
  return (
    Number.isInteger(durationSeconds) &&
    durationSeconds > 0 &&
    durationSeconds <= plan.maxDurationSeconds &&
    getRemainingVideoQuota(planId, usedVideos) > 0
  );
}
