import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertCircle, Check, Landmark } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { BRAND_NAME } from "@/lib/catalog";
import { VIDEO_PLANS } from "@/lib/plans";

export const Route = createFileRoute("/offres")({
  head: () => ({
    meta: [
      { title: `Offres et tarifs — ${BRAND_NAME}` },
      {
        name: "description",
        content:
          "Formules provisoires ViralAI Studio : Free 0 €, Creator 9,99 €, Pro 19,99 €. Génération désactivée pendant la validation technique et budgétaire.",
      },
      { property: "og:title", content: `Offres et tarifs — ${BRAND_NAME}` },
      {
        property: "og:description",
        content:
          "Free : 2 vidéos de 15s ; Creator : 4 vidéos de 20s ; Pro : 10 vidéos de 30s. Quotas provisoires, paiement manuel uniquement.",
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
            Formules provisoires pour TikTok, Instagram Reels et YouTube Shorts. La génération reste désactivée pendant la validation des moteurs et des coûts. Les vidéos indiquées ne sont pas encore générables.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {VIDEO_PLANS.map((offer) => (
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
                  {offer.featured && <Badge variant="neon">Creator</Badge>}
                </div>
                <p className="mt-3 flex items-baseline gap-2">
                  <span className="font-[var(--font-display)] text-5xl font-bold text-foreground">
                    {offer.priceEur.toLocaleString("fr-FR")} €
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
                  <Link to="/assistant">
                    Ouvrir le studio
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
              Génération non activée
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Vos conversations et brouillons sont enregistrés. Assistant IA, scripts, montage et génération attendent la validation technique et budgétaire. Aucune rentabilité n’est garantie par ces quotas provisoires.
            </p>
          </div>
          <div className="studio-panel rounded-xl p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <Landmark className="size-5 text-neon-blue" aria-hidden="true" />
              Règlement exclusivement par virement bancaire
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Aucun paiement par carte bancaire, pas de PayPal et aucun prélèvement automatique.
              L’activation mensuelle des nouvelles formules payantes reste à finaliser. Aucun règlement n’est demandé par le studio autonome pour le moment. Les commandes et virements existants restent accessibles depuis l’espace client.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
