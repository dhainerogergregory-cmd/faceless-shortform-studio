import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BRAND_NAME, CONTACT_EMAIL } from "@/lib/catalog";

export const Route = createFileRoute("/mentions-legales")({
  head: () => ({
    meta: [
      { title: `Mentions légales (modèle à compléter) — ${BRAND_NAME}` },
      {
        name: "description",
        content: `Modèle de mentions légales de ${BRAND_NAME} à compléter et faire valider avant mise en exploitation.`,
      },
      { property: "og:title", content: `Mentions légales — ${BRAND_NAME}` },
      { property: "og:description", content: "Modèle de mentions légales à compléter." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MentionsLegalesPage,
});

function MentionsLegalesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <Alert className="mb-8 border-warning/50 bg-warning/10 text-foreground">
        <AlertTriangle className="size-4 text-warning" aria-hidden="true" />
        <AlertTitle>MODÈLE À COMPLÉTER / À FAIRE VALIDER</AlertTitle>
        <AlertDescription>
          Ce document est un modèle indicatif. Aucune donnée juridique (identité, SIRET, adresse)
          n'a été inventée. Complétez chaque champ entre crochets et faites valider ces mentions par
          un professionnel du droit avant toute activité commerciale.
        </AlertDescription>
      </Alert>

      <h1 className="text-3xl font-bold text-foreground sm:text-4xl">Mentions légales</h1>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section className="studio-panel space-y-2 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground">1. Éditeur du site</h2>
          <p>Nom commercial : {BRAND_NAME}</p>
          <p>
            Identité juridique / Raison sociale : [À COMPLÉTER : Nom / Prénom ou dénomination
            sociale]
          </p>
          <p>Forme juridique : [À COMPLÉTER : Auto-entrepreneur / SASU / SARL / etc.]</p>
          <p>Numéro SIRET / SIREN : [À COMPLÉTER : Numéro SIRET]</p>
          <p>Adresse du siège social : [À COMPLÉTER : Adresse postale complète]</p>
          <p>Directeur de la publication : [À COMPLÉTER : Nom et prénom]</p>
          <p>Email de contact : {CONTACT_EMAIL}</p>
          <p>
            Numéro de TVA intracommunautaire : [À COMPLÉTER ou mention « TVA non applicable, art.
            293 B du CGI »]
          </p>
        </section>

        <section className="studio-panel space-y-2 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground">2. Hébergement</h2>
          <p>
            Hébergeur de l'application : [À COMPLÉTER : Dénomination sociale, adresse et contact de
            l'hébergeur retenu lors de la publication]
          </p>
        </section>

        <section className="studio-panel space-y-2 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground">3. Propriété intellectuelle</h2>
          <p>
            [À FAIRE VALIDER] Tous les éléments du site {BRAND_NAME} (textes, visuels, marque,
            interface) sont protégés par le droit de la propriété intellectuelle. Les droits
            relatifs aux vidéos livrées aux clients sont précisés dans les Conditions Générales de
            Vente.
          </p>
        </section>
      </div>
    </div>
  );
}
