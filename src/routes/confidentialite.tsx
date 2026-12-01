import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  BRAND_NAME,
  CONTACT_EMAIL,
  LEGAL_ADDRESS,
  LEGAL_ENTITY_NAME,
  LEGAL_FORM,
} from "@/lib/catalog";

export const Route = createFileRoute("/confidentialite")({
  head: () => ({
    meta: [
      { title: `Politique de confidentialité & RGPD (modèle) — ${BRAND_NAME}` },
      {
        name: "description",
        content: `Modèle de politique de confidentialité RGPD de ${BRAND_NAME}, à compléter et faire valider.`,
      },
      { property: "og:title", content: `Confidentialité & RGPD — ${BRAND_NAME}` },
      {
        property: "og:description",
        content: "Modèle de politique de confidentialité à compléter.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ConfidentialitePage,
});

function ConfidentialitePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <Alert className="mb-8 border-warning/50 bg-warning/10 text-foreground">
        <AlertTriangle className="size-4 text-warning" aria-hidden="true" />
        <AlertTitle>MODÈLE À COMPLÉTER / À FAIRE VALIDER</AlertTitle>
        <AlertDescription>
          Cette politique de confidentialité est un modèle RGPD à compléter avec votre code postal,
          vos durées exactes de conservation et vos sous-traitants, puis à faire valider avant toute
          exploitation commerciale.
        </AlertDescription>
      </Alert>

      <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
        Politique de confidentialité (RGPD)
      </h1>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section className="studio-panel space-y-2 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground">1. Responsable de traitement</h2>
          <p>
            Responsable : {LEGAL_ENTITY_NAME}, {LEGAL_FORM}
          </p>
          <p>Adresse postale : {LEGAL_ADDRESS} [À COMPLÉTER : code postal]</p>
          <p>Contact RGPD : {CONTACT_EMAIL}</p>
        </section>

        <section className="studio-panel space-y-2 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground">
            2. Données collectées et finalités
          </h2>
          <p>
            Lors de la création de compte et du passage de commande sur {BRAND_NAME}, sont traitées
            : votre adresse email, les consignes de commande (forfait, univers, plateforme,
            description, style, notes), les médias téléversés et le suivi du règlement par virement
            bancaire.
          </p>
          <p>
            Base légale : exécution du contrat de prestation et obligations légales comptables [À
            FAIRE VALIDER].
          </p>
        </section>

        <section className="studio-panel space-y-2 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground">
            3. Sécurité, cloisonnement et conservation
          </h2>
          <p>
            Les comptes, commandes et fichiers envoyés sont stockés dans un espace privé protégé par
            des règles d'accès strictes : chaque client accède uniquement à ses propres commandes et
            fichiers.
          </p>
          <p>
            Durée de conservation : [À COMPLÉTER : par exemple durée de la relation commerciale +
            délais légaux de conservation comptable / suppression des médias après livraison].
          </p>
        </section>

        <section className="studio-panel space-y-2 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground">4. Vos droits (RGPD)</h2>
          <p>
            Conformément au RGPD, vous disposez des droits d'accès, de rectification, d'effacement,
            de limitation et d'opposition en écrivant à {CONTACT_EMAIL}, ainsi que du droit
            d'introduire une réclamation auprès de la CNIL (cnil.fr).
          </p>
        </section>
      </div>
    </div>
  );
}
