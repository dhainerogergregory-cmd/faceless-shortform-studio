import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Landmark, Layers, ShieldCheck, Sparkles } from "lucide-react";

import heroStudioImg from "@/assets/hero-studio.jpg";
import { PwaInstallDialog } from "@/components/PwaInstallDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { BRAND_NAME, BRAND_SIGNATURE, CONTACT_EMAIL } from "@/lib/catalog";
import { VIDEO_PLANS } from "@/lib/plans";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${BRAND_NAME} — Vidéos verticales sans visage sur mesure` },
      {
        name: "description",
        content: `${BRAND_SIGNATURE} Espace privé de préparation de vidéos avec conversations et médias importés. Génération désactivée pendant la validation.`,
      },
      { property: "og:title", content: `${BRAND_NAME} — ${BRAND_SIGNATURE}` },
      {
        property: "og:description",
        content:
          "ViralAI Studio : conversations privées et projets vidéo. Formules provisoires Free, Creator et Pro ; génération désactivée.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="studio-ambient">
      <section className="relative isolate overflow-hidden border-b border-border/60">
        <img
          src={heroStudioImg}
          alt=""
          width={1408}
          height={896}
          className="absolute inset-0 -z-20 h-full w-full object-cover opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-b from-background/70 via-background/75 to-background"
        />

        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-neon-blue">
            Studio de création verticale sans visage
          </p>
          <h1 className="max-w-4xl text-5xl font-bold leading-[1.03] text-foreground sm:text-6xl lg:text-7xl">
            ViralAI <span className="text-neon-gradient">Studio</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {BRAND_SIGNATURE} Préparez vos idées de vidéos, vos conversations et vos médias dans votre espace privé. La génération automatique reste désactivée tant que le moteur et le budget ne sont pas validés.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button variant="neon" size="lg" asChild>
              <Link to="/assistant">
                Ouvrir mon studio
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button variant="glass" size="lg" asChild>
              <Link to="/offres">Voir les offres</Link>
            </Button>
            <PwaInstallDialog triggerSize="lg" label="Installer l'app" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-2.5">
            <Sparkles className="size-6 text-neon-violet" aria-hidden="true" />
            <h2 className="text-xl font-semibold text-foreground">Vos conversations créatives</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Retrouvez vos idées et vos projets dans des conversations distinctes liées à votre compte. Aucune réponse IA ni vidéo fictive.
            </p>
          </div>
          <div className="space-y-2.5">
            <Landmark className="size-6 text-neon-blue" aria-hidden="true" />
            <h2 className="text-xl font-semibold text-foreground">
              Virement bancaire vérifié manuellement
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Aucun paiement par carte, pas de PayPal et aucun prélèvement automatique. Le virement
              est contrôlé par l'administrateur avant le lancement de la production.
            </p>
          </div>
          <div className="space-y-2.5">
            <ShieldCheck className="size-6 text-success" aria-hidden="true" />
            <h2 className="text-xl font-semibold text-foreground">Espace privé et sécurisé</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Envoyez vos rushes et récupérez vos vidéos finales (lien sécurisé ou fichier) dans un
              espace personnel strictement cloisonné.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-border/60 bg-surface/40">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
                Trois formules transparentes
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Quotas provisoires. Génération désactivée ; activation des formules payantes à finaliser, uniquement par virement manuel.
              </p>
            </div>
            <Button variant="glass" asChild>
              <Link to="/comment-ca-marche">Comment ça marche</Link>
            </Button>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {VIDEO_PLANS.map((offer) => (
              <Card
                key={offer.id}
                className={
                  offer.featured
                    ? "border-neon-violet/60 bg-surface-elevated/80 shadow-neon"
                    : "border-border bg-surface/80"
                }
              >
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-xl">{offer.name}</CardTitle>
                    {offer.featured && <Badge variant="neon">Populaire</Badge>}
                  </div>
                  <p className="mt-2 flex items-baseline gap-1.5">
                    <span className="font-[var(--font-display)] text-4xl font-bold text-foreground">
                      {offer.priceEur} €
                    </span>
                    <span className="text-sm text-muted-foreground">
                      / {offer.videosPerMonth} vidéos par mois
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground">{offer.tagline}</p>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5 text-sm text-muted-foreground">
                    {offer.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 size-4 shrink-0 text-neon-blue"
                          aria-hidden="true"
                        />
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
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="studio-panel flex flex-col items-start justify-between gap-6 rounded-2xl p-6 sm:p-10 md:flex-row md:items-center">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neon-blue">
              <Layers className="size-4" aria-hidden="true" />
              Une question avant de commander ?
            </div>
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              Parlons de votre concept sans visage
            </h2>
            <p className="text-sm text-muted-foreground">
              Contact direct par email :{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-foreground underline">
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
          <Button variant="neon" size="lg" asChild>
            <Link to="/contact">Nous contacter</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
