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

export const Route = createFileRoute("/cgv")({
  head: () => ({
    meta: [
      { title: `Conditions Générales de Vente (modèle) — ${BRAND_NAME}` },
      {
        name: "description",
        content: `Modèle de CGV de ${BRAND_NAME} à compléter et faire valider avant mise en service commerciale.`,
      },
      { property: "og:title", content: `CGV — ${BRAND_NAME}` },
      { property: "og:description", content: "Modèle de CGV à compléter et faire valider." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CgvPage,
});

function CgvPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <Alert className="mb-8 border-warning/50 bg-warning/10 text-foreground">
        <AlertTriangle className="size-4 text-warning" aria-hidden="true" />
        <AlertTitle>MODÈLE À COMPLÉTER / À FAIRE VALIDER</AlertTitle>
        <AlertDescription>
          Ces Conditions Générales de Vente sont un modèle indicatif. Elles doivent être complétées
          (médiation consommation) et validées par un juriste avant toute vente réelle.
        </AlertDescription>
      </Alert>

      <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
        Conditions Générales de Vente (CGV)
      </h1>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section className="studio-panel space-y-2 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground">1. Prestataire et objet</h2>
          <p>
            Prestataire : {LEGAL_ENTITY_NAME}, {LEGAL_FORM}, exerçant sous le nom commercial{" "}
            {BRAND_NAME}.
          </p>
          <p>SIRET : {LEGAL_SIRET}</p>
          <p>Adresse postale : {LEGAL_ADDRESS}</p>
          <p>
            Objet : création semi-manuelle de vidéos verticales sans visage (TikTok, Instagram
            Reels, YouTube Shorts) réalisée à partir des consignes fournies par le client. Les
            vidéos ne sont pas générées automatiquement par l'application.
          </p>
        </section>

        <section className="studio-panel space-y-2 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground">2. Offres et tarifs</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Starter : 4 vidéos/mois à 9 €</li>
            <li>Creator : 8 vidéos/mois à 19 €</li>
            <li>Pro : 12 vidéos/mois à 29 €</li>
          </ul>
          <p>
            Les prix sont indiqués en euros. TVA non applicable, article 293 B du CGI (franchise en
            base de TVA).
          </p>
        </section>

        <section className="studio-panel space-y-2 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground">
            3. Paiement par virement bancaire et validation manuelle
          </h2>
          <p>
            Le règlement s'effectue exclusivement par virement bancaire (aucune carte bancaire,
            aucun PayPal, aucun prélèvement ni abonnement bancaire automatique). La commande n'est
            validée et la production ne démarre qu'après réception et vérification manuelle du
            virement par l'administrateur.
          </p>
        </section>

        <section className="studio-panel space-y-2 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground">
            4. Délais, livraison, rétractation et litiges
          </h2>
          <p>
            Délai de livraison : les vidéos sont livrées dans l'espace client dans un délai de 7
            jours à compter de la vérification du virement par l'administrateur.
          </p>
          <p>
            Retouches : une demande de retouche est incluse par vidéo. Elle se demande par e-mail à{" "}
            {CONTACT_EMAIL}.
          </p>
          <p>
            Droit de rétractation [À FAIRE VALIDER] : le client consommateur dispose de 14 jours à
            compter de sa commande pour se rétracter, sans avoir à donner de motif, en écrivant à{" "}
            {CONTACT_EMAIL}. Si le client demande que la production commence avant la fin de ce
            délai, il reste redevable de la part du service déjà réalisée, et le droit de
            rétractation ne peut plus être exercé une fois le service entièrement exécuté avec son
            accord préalable (articles L221-18, L221-25 et L221-28 du Code de la consommation). Les
            clients professionnels ne bénéficient pas de ce droit.
          </p>
          <p>
            Médiateur de la consommation (pour clients consommateurs) : [À COMPLÉTER : coordonnées
            du médiateur choisi].
          </p>
          <p>Contact réclamations : {CONTACT_EMAIL}</p>
        </section>
      </div>
    </div>
  );
}
