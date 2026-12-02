import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  BRAND_NAME,
  CONTACT_EMAIL,
  LEGAL_ADDRESS,
  LEGAL_ENTITY_NAME,
  LEGAL_FORM,
  LEGAL_SIRET,
} from "@/lib/catalog";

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
        <AlertTitle>À FAIRE VALIDER</AlertTitle>
        <AlertDescription>
          Aucune donnée juridique n'a été inventée. Les passages marqués « à faire valider » doivent
          être relus par un professionnel du droit avant toute activité commerciale.
        </AlertDescription>
      </Alert>

      <h1 className="text-3xl font-bold text-foreground sm:text-4xl">Mentions légales</h1>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section className="studio-panel space-y-2 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground">1. Éditeur du site</h2>
          <p>Nom commercial : {BRAND_NAME}</p>
          <p>Identité juridique : {LEGAL_ENTITY_NAME}</p>
          <p>Forme juridique : {LEGAL_FORM}</p>
          <p>Numéro SIRET : {LEGAL_SIRET}</p>
          <p>Adresse de l'activité : {LEGAL_ADDRESS}</p>
          <p>Directeur de la publication : {LEGAL_ENTITY_NAME}</p>
          <p>Email de contact : {CONTACT_EMAIL}</p>
          <p>TVA : TVA non applicable, article 293 B du CGI (franchise en base de TVA).</p>
        </section>

        <section className="studio-panel space-y-2 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground">2. Hébergement</h2>
          <p>
            Hébergeur de l'application : Lovable (https://lovable.dev), service édité par Lovable
            Labs Sweden AB, Regeringsgatan 25, 111 53 Stockholm, Suède, qui héberge le site sur sa
            propre infrastructure.
          </p>
          <p>
            [À FAIRE VALIDER] Les conditions d'utilisation de Lovable désignent Lovable Labs
            Incorporated (États-Unis) comme société contractante : la société à mentionner comme
            hébergeur est à confirmer lors de la relecture juridique.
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
