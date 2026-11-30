import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { PwaInstallDialog } from "@/components/PwaInstallDialog";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { BRAND_NAME, ORDERED_STATUSES, ORDER_STATUS_META } from "@/lib/catalog";

export const Route = createFileRoute("/comment-ca-marche")({
  head: () => ({
    meta: [
      { title: `Comment ça marche — ${BRAND_NAME}` },
      {
        name: "description",
        content:
          "Découvrez les étapes de commande, le règlement par virement bancaire vérifié manuellement, le suivi des statuts et la livraison sécurisée.",
      },
      { property: "og:title", content: `Comment ça marche — ${BRAND_NAME}` },
      {
        property: "og:description",
        content:
          "Brief créatif, virement bancaire contrôlé manuellement, production humaine et livraison sécurisée dans votre espace client.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CommentCaMarchePage,
});

const STEPS = [
  {
    num: "01",
    title: "Choisissez votre forfait et décrivez votre idée",
    body: "Créez votre compte sécurisé, sélectionnez Starter (9 €), Creator (19 €) ou Pro (29 €), précisez votre univers, votre plateforme, votre style et joignez vos images ou clips si besoin.",
  },
  {
    num: "02",
    title: "Effectuez le virement bancaire",
    body: "Aucune carte bancaire ni prélèvement automatique : sur la page de confirmation, vous retrouvez votre référence de commande et les instructions de virement configurées par l'administrateur.",
  },
  {
    num: "03",
    title: "Contrôle manuel du virement et création",
    body: "L'administrateur vérifie manuellement la réception de votre virement, valide la commande au statut « Payée », puis démarre la création manuelle de vos vidéos verticales sans visage.",
  },
  {
    num: "04",
    title: "Livraison sécurisée dans votre espace client",
    body: "Dès que la commande passe au statut « Terminée », vous accédez directement au lien sécurisé ou au fichier téléchargeable depuis votre espace personnel.",
  },
] as const;

function CommentCaMarchePage() {
  return (
    <div className="studio-ambient">
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 md:py-20">
        <h1 className="text-4xl font-bold text-foreground sm:text-5xl">Comment ça marche</h1>
        <p className="mt-4 max-w-2xl text-base text-muted-foreground">
          Un parcours simple, transparent et entièrement suivi du dépôt de votre idée jusqu'à la
          livraison finale.
        </p>

        <ol className="mt-10 grid gap-6 md:grid-cols-2">
          {STEPS.map((step) => (
            <li key={step.num} className="studio-panel rounded-xl p-6">
              <span className="font-[var(--font-display)] text-sm font-bold text-neon-blue">
                Étape {step.num}
              </span>
              <h2 className="mt-2 text-xl font-semibold text-foreground">{step.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>

        <section className="mt-14 space-y-4">
          <h2 className="text-2xl font-bold text-foreground">Les 5 statuts de votre commande</h2>
          <p className="text-sm text-muted-foreground">
            Aucune commande n'est considérée comme payée sans validation manuelle de
            l'administrateur.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {ORDERED_STATUSES.map((status) => (
              <div key={status} className="studio-panel rounded-xl p-4">
                <StatusBadge status={status} />
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  {ORDER_STATUS_META[status].description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-14 flex flex-wrap items-center gap-3">
          <Button variant="neon" size="lg" asChild>
            <Link to="/commander" search={{ plan: undefined }}>
              Démarrer une commande
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <PwaInstallDialog triggerSize="lg" label="Installer sur mon téléphone" />
        </div>
      </div>
    </div>
  );
}
