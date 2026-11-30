import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertCircle, Check, Landmark } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { BRAND_NAME, OFFERS } from "@/lib/catalog";

export const Route = createFileRoute("/offres")({
  head: () => ({
    meta: [
      { title: `Offres et tarifs — ${BRAND_NAME}` },
      {
        name: "description",
        content:
          "Découvrez nos forfaits mensuels de création manuelle de vidéos verticales sans visage : Starter 9 € (4 vidéos), Creator 19 € (8 vidéos), Pro 29 € (12 vidéos).",
      },
      { property: "og:title", content: `Offres et tarifs — ${BRAND_NAME}` },
      {
        property: "og:description",
        content:
          "Starter 4 vidéos à 9 €, Creator 8 vidéos à 19 €, Pro 12 vidéos à 29 €. Virement bancaire vérifié manuellement.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OffresPage,
});

function OffresPage() {
  return (
    <div className="studio-ambient">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold text-foreground sm:text-5xl">
            Des forfaits clairs pour vos vidéos verticales
          </h1>
          <p className="mt-4 text-base text-muted-foreground">
            Chaque vidéo est créée manuellement à partir de vos consignes pour TikTok, Instagram
            Reels ou YouTube Shorts, sans jamais montrer votre visage.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {OFFERS.map((offer) => (
            <Card
              key={offer.id}
              className={
                offer.featured
                  ? "border-neon-violet/60 bg-surface-elevated/85 shadow-neon"
                  : "border-border bg-surface/80"
              }
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-2xl">{offer.name}</CardTitle>
                  {offer.featured && <Badge variant="neon">Le plus choisi</Badge>}
                </div>
                <p className="mt-3 flex items-baseline gap-2">
                  <span className="font-[var(--font-display)] text-5xl font-bold text-foreground">
                    {offer.priceEur} €
                  </span>
                  <span className="text-sm text-muted-foreground">
                    pour {offer.videosPerMonth} vidéos / mois
                  </span>
                </p>
                <p className="pt-1 text-sm text-muted-foreground">{offer.tagline}</p>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  {offer.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-neon-blue" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button variant={offer.featured ? "neon" : "glass"} className="w-full" asChild>
                  <Link to="/commander" search={{ plan: offer.id }}>
                    Commander le forfait {offer.name}
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="studio-panel rounded-xl p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <AlertCircle className="size-5 text-neon-violet" aria-hidden="true" />
              Service semi-manuel, pas de génération automatique
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              L'application ne génère pas vos vidéos automatiquement à la volée. Après votre
              commande et la validation du virement, notre studio réalise manuellement chaque vidéo
              verticale en suivant votre brief, votre style et les médias fournis.
            </p>
          </div>
          <div className="studio-panel rounded-xl p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <Landmark className="size-5 text-neon-blue" aria-hidden="true" />
              Règlement exclusivement par virement bancaire
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Aucun paiement par carte bancaire, pas de PayPal et aucun prélèvement automatique.
              Vous réglez uniquement par virement bancaire. La production démarre une fois le
              virement vérifié manuellement par l'administrateur.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
