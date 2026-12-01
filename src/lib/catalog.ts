import { z } from "zod";

export const BRAND_NAME = "ViralAI Studio";
export const BRAND_SIGNATURE = "Tes idées. Nos créations. Ton impact.";
export const CONTACT_EMAIL = "bijou62300@sfr.fr";
export const ADMIN_EMAIL = "bijou62300@sfr.fr";
export const LEGAL_ENTITY_NAME = "Roger Gregory Dhaine";
export const LEGAL_ADDRESS = "3 rue Daniel François Auber, 62300 Lens";
export const LEGAL_SIRET = "952 224 731 00010";
export const LEGAL_FORM = "Entrepreneur individuel (auto-entrepreneur)";

export type OrderPlanId = "starter" | "creator" | "pro";
export type OrderStatus = "recue" | "paiement_a_verifier" | "payee" | "en_preparation" | "terminee";

export interface OfferPlan {
  id: OrderPlanId;
  name: string;
  videosPerMonth: number;
  priceEur: number;
  tagline: string;
  highlights: readonly string[];
  featured?: boolean;
}

export const OFFERS: readonly OfferPlan[] = [
  {
    id: "starter",
    name: "Starter",
    videosPerMonth: 4,
    priceEur: 9,
    tagline: "Idéal pour lancer une chaîne sans montrer son visage.",
    highlights: [
      "4 vidéos verticales créées manuellement",
      "Format 9:16 adapté TikTok, Reels ou Shorts",
      "Validation manuelle du virement avant production",
      "Livraison dans votre espace client sécurisé",
    ],
  },
  {
    id: "creator",
    name: "Creator",
    videosPerMonth: 8,
    priceEur: 19,
    tagline: "Le rythme équilibré pour publier régulièrement et grandir.",
    highlights: [
      "8 vidéos verticales créées manuellement",
      "Direction visuelle et rythme travaillés sur brief",
      "Envoi de vos clips, images et notes créatives",
      "Livraison sécurisée (lien ou fichier téléchargeable)",
    ],
    featured: true,
  },
  {
    id: "pro",
    name: "Pro",
    videosPerMonth: 12,
    priceEur: 29,
    tagline: "Pour une présence soutenue sur plusieurs plateformes.",
    highlights: [
      "12 vidéos verticales créées manuellement",
      "Formats déclinables TikTok, Reels et YouTube Shorts",
      "Suivi dédié dans votre espace client",
      "Livraison sécurisée (lien ou fichier téléchargeable)",
    ],
  },
] as const;

export const OFFER_BY_ID: Record<OrderPlanId, OfferPlan> = {
  starter: OFFERS[0]!,
  creator: OFFERS[1]!,
  pro: OFFERS[2]!,
};

export const UNIVERSES = [
  { value: "gaming", label: "Gaming" },
  { value: "streaming", label: "Streaming" },
  { value: "reseaux_sociaux", label: "Réseaux sociaux" },
  { value: "business_produits", label: "Business / Produits" },
  { value: "voyage_lifestyle", label: "Voyage / Lifestyle" },
  { value: "motivation", label: "Motivation" },
  { value: "ia_tech", label: "IA / Tech" },
  { value: "autre", label: "Autre" },
] as const;

export const PLATFORMS = [
  { value: "tiktok", label: "TikTok" },
  { value: "instagram_reels", label: "Instagram Reels" },
  { value: "youtube_shorts", label: "YouTube Shorts" },
  { value: "plusieurs", label: "Plusieurs plateformes" },
] as const;

export const VIDEO_STYLES = [
  {
    value: "voix_ia_visuels",
    label: "Voix IA et visuels",
    description: "Narration rythmée accompagnée de séquences visuelles percutantes.",
  },
  {
    value: "texte_anime_musique",
    label: "Texte animé et musique",
    description: "Typographie dynamique synchronisée sur une bande-son moderne.",
  },
  {
    value: "cinematique_sans_visage",
    label: "Vidéo cinématique sans visage",
    description: "Ambiance soignée, plans atmosphériques et montage immersif.",
  },
] as const;

export const ORDER_STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    stepIndex: number;
    badgeVariant:
      "statusRecue" | "statusVerifier" | "statusPayee" | "statusPrep" | "statusTerminee";
    description: string;
  }
> = {
  recue: {
    label: "Reçue",
    stepIndex: 0,
    badgeVariant: "statusRecue",
    description: "Commande enregistrée. En attente de votre virement bancaire.",
  },
  paiement_a_verifier: {
    label: "Paiement à vérifier",
    stepIndex: 1,
    badgeVariant: "statusVerifier",
    description: "Virement signalé. Contrôle manuel par l'administrateur en cours.",
  },
  payee: {
    label: "Payée",
    stepIndex: 2,
    badgeVariant: "statusPayee",
    description: "Virement confirmé manuellement. Votre commande est validée.",
  },
  en_preparation: {
    label: "En préparation",
    stepIndex: 3,
    badgeVariant: "statusPrep",
    description: "Création manuelle de vos vidéos en cours selon vos consignes.",
  },
  terminee: {
    label: "Terminée",
    stepIndex: 4,
    badgeVariant: "statusTerminee",
    description: "Vos créations sont prêtes et accessibles ci-dessous.",
  },
};

export const ORDERED_STATUSES: readonly OrderStatus[] = [
  "recue",
  "paiement_a_verifier",
  "payee",
  "en_preparation",
  "terminee",
];

export const MAX_UPLOAD_FILES = 5;
export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024;

export function getUniverseLabel(value: string): string {
  return UNIVERSES.find((u) => u.value === value)?.label ?? value;
}

export function getPlatformLabel(value: string): string {
  return PLATFORMS.find((p) => p.value === value)?.label ?? value;
}

export function getStyleLabel(value: string): string {
  return VIDEO_STYLES.find((s) => s.value === value)?.label ?? value;
}

export function isPaymentConfigured(
  settings: { beneficiary: string | null; iban: string | null } | null | undefined,
): boolean {
  return Boolean(settings?.beneficiary?.trim() && settings?.iban?.trim());
}

export const createOrderSchema = z.object({
  plan: z.enum(["starter", "creator", "pro"]),
  universe: z.enum([
    "gaming",
    "streaming",
    "reseaux_sociaux",
    "business_produits",
    "voyage_lifestyle",
    "motivation",
    "ia_tech",
    "autre",
  ]),
  platform: z.enum(["tiktok", "instagram_reels", "youtube_shorts", "plusieurs"]),
  idea: z
    .string()
    .trim()
    .min(10, "Décrivez votre idée en au moins 10 caractères.")
    .max(3000, "La description ne peut pas dépasser 3000 caractères."),
  style: z.enum(["voix_ia_visuels", "texte_anime_musique", "cinematique_sans_visage"]),
  notes: z
    .string()
    .trim()
    .max(2000, "Les notes ne peuvent pas dépasser 2000 caractères.")
    .optional()
    .default(""),
});

export const adminDeliveryUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || /^https:\/\/[^\s]+$/i.test(val),
    "Le lien de livraison doit commencer par https://",
  );

export const paymentSettingsSchema = z.object({
  beneficiary: z.string().trim().max(160),
  iban: z.string().trim().max(64),
  bic: z.string().trim().max(32),
  bank_name: z.string().trim().max(120),
  instructions: z.string().trim().max(1500),
});

export function formatDateFr(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return "—";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

export function sanitizeFileName(name: string): string {
  const cleaned = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 80);
  return cleaned || "fichier";
}
