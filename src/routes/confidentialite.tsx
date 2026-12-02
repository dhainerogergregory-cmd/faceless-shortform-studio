import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  BRAND_NAME,
  CONTACT_EMAIL,
  LEGAL_ADDRESS,
  LEGAL_ENTITY_NAME,
  LEGAL_SIRET,
} from "@/lib/catalog";

export const Route = createFileRoute("/confidentialite")({
  head: () => ({
    meta: [
      { title: `Politique de confidentialité — ${BRAND_NAME}` },
      {
        name: "description",
        content: `Politique de confidentialité de ${BRAND_NAME} : données collectées, utilisation, durées de conservation, cookies et droits RGPD.`,
      },
      { property: "og:title", content: `Politique de confidentialité — ${BRAND_NAME}` },
      {
        property: "og:description",
        content: `Comment ${BRAND_NAME} collecte, utilise et protège vos données personnelles.`,
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ConfidentialitePage,
});

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="studio-panel space-y-3 rounded-xl p-6">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  );
}

function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

const linkClass = "text-foreground underline underline-offset-2 hover:text-neon-blue";

function ConfidentialitePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <Alert className="mb-8 border-warning/50 bg-warning/10 text-foreground">
        <AlertTriangle className="size-4 text-warning" aria-hidden="true" />
        <AlertTitle>À FAIRE VALIDER</AlertTitle>
        <AlertDescription>
          Cette politique doit être relue par un professionnel du droit. Les durées de conservation
          indiquées sont des durées envisagées, à appliquer et à vérifier dans le fonctionnement
          réel du service.
        </AlertDescription>
      </Alert>

      <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
        Politique de confidentialité – {BRAND_NAME}
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">Dernière mise à jour : 2 décembre 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <Section title="1. Responsable du traitement">
          <p>Le responsable du traitement des données est :</p>
          <p>
            {LEGAL_ENTITY_NAME}, entrepreneur individuel, exploitant la marque commerciale{" "}
            {BRAND_NAME}.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>SIRET : {LEGAL_SIRET}</li>
            <li>Adresse professionnelle : {LEGAL_ADDRESS}</li>
            <li>
              E-mail :{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
                {CONTACT_EMAIL}
              </a>
            </li>
          </ul>
        </Section>

        <Section title="2. Données collectées">
          <p>
            Dans le cadre de l'utilisation de {BRAND_NAME}, les données suivantes peuvent être
            collectées :
          </p>
          <Bullets
            items={[
              "Nom et prénom ;",
              "Adresse e-mail ;",
              "Informations de connexion au compte client ;",
              "Informations relatives aux commandes et aux formules choisies ;",
              "Descriptions et consignes pour la création des vidéos ;",
              "Photos, vidéos et autres fichiers transmis par les clients ;",
              "Informations relatives au paiement par virement et à son suivi ;",
              "Échanges avec le service client.",
            ]}
          />
        </Section>

        <Section title="3. Utilisation des données">
          <p>Les données sont utilisées pour :</p>
          <Bullets
            items={[
              "Créer et gérer les comptes clients ;",
              "Recevoir et traiter les commandes ;",
              "Vérifier les paiements par virement bancaire ;",
              "Réaliser les vidéos demandées ;",
              "Transmettre les créations aux clients ;",
              "Assurer le suivi des commandes ;",
              "Répondre aux demandes et réclamations ;",
              "Respecter les obligations légales et comptables.",
            ]}
          />
        </Section>

        <Section title="4. Base légale des traitements">
          <p>
            Les données sont traitées lorsque cela est nécessaire à l'exécution d'une commande, au
            respect d'obligations légales ou à la poursuite des intérêts légitimes de {BRAND_NAME},
            notamment la sécurisation du service.
          </p>
          <p>Lorsque le consentement est nécessaire, celui-ci est demandé au client.</p>
        </Section>

        <Section title="5. Destinataires des données">
          <p>
            Les données sont accessibles uniquement aux personnes autorisées qui en ont besoin pour
            gérer les commandes et assurer le fonctionnement du service.
          </p>
          <p>
            Certains prestataires techniques peuvent également traiter des données pour assurer
            l'hébergement, le fonctionnement de l'application et le stockage des fichiers :
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Lovable : hébergement du site, comptes clients, base de données des commandes,
              stockage privé des fichiers et mesure d'audience (
              <a
                href="https://lovable.dev/privacy"
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                politique de confidentialité de Lovable
              </a>
              ) ;
            </li>
            <li>
              Google : connexion « Continuer avec Google », uniquement si vous choisissez ce mode de
              connexion (Google nous transmet alors votre nom, votre adresse e-mail et votre photo
              de profil), et fourniture des polices de caractères du site, chargées depuis les
              serveurs de Google, qui reçoivent à cette occasion l'adresse IP de votre appareil.
            </li>
          </ul>
          <p>Les données ne sont pas vendues à des tiers.</p>
        </Section>

        <Section title="6. Durée de conservation">
          <p>
            Les durées suivantes sont les durées envisagées, à appliquer et vérifier dans le
            fonctionnement réel de l'application :
          </p>
          <Bullets
            items={[
              "Données du compte client : pendant la durée d'utilisation du compte, puis suppression ou archivage selon les obligations applicables ;",
              "Fichiers transmis pour la création : conservation pendant la durée nécessaire à la prestation, avec une durée cible de 90 jours après livraison ;",
              "Données de commande : conservation pendant la durée nécessaire au suivi et à la gestion des éventuels litiges ;",
              "Documents comptables : conservation pendant la durée légale applicable, notamment 10 ans pour les pièces comptables concernées.",
            ]}
          />
        </Section>

        <Section title="7. Sécurité">
          <p>
            {BRAND_NAME} met en œuvre des mesures destinées à protéger les données personnelles
            contre les accès non autorisés, la perte, la divulgation ou la modification.
          </p>
          <p>
            Les fichiers transmis dans le cadre des commandes doivent être accessibles uniquement
            aux personnes autorisées.
          </p>
        </Section>

        <Section title="8. Droits des utilisateurs">
          <p>
            Conformément au RGPD, chaque utilisateur dispose, selon les conditions prévues par la
            réglementation, des droits suivants :
          </p>
          <Bullets
            items={[
              "Droit d'accès à ses données ;",
              "Droit de rectification ;",
              "Droit à l'effacement ;",
              "Droit à la limitation du traitement ;",
              "Droit d'opposition ;",
              "Droit à la portabilité lorsque celle-ci est applicable.",
            ]}
          />
          <p>
            Pour exercer ces droits, l'utilisateur peut écrire à :{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
              {CONTACT_EMAIL}
            </a>
          </p>
          <p>Une preuve d'identité pourra être demandée lorsque cela est nécessaire.</p>
          <p>
            L'utilisateur peut également adresser une réclamation à la CNIL :{" "}
            <a href="https://www.cnil.fr/" target="_blank" rel="noreferrer" className={linkClass}>
              https://www.cnil.fr/
            </a>
          </p>
        </Section>

        <Section title="9. Cookies et traceurs">
          <p>
            L'application peut utiliser des éléments techniques nécessaires à son fonctionnement et
            à la sécurité des comptes.
          </p>
          <p>
            Connexion au compte : lorsque vous vous connectez, votre session est enregistrée dans
            votre navigateur afin de vous garder connecté. Elle est supprimée lorsque vous vous
            déconnectez.
          </p>
          <p>
            Hébergement : notre hébergeur dépose un seul cookie strictement nécessaire. Il garantit
            que toutes les pages que vous chargez proviennent de la même version du site. Il ne
            contient aucune information sur vous et expire sous 7 jours.
          </p>
          <p>
            Mesure d'audience : le site utilise l'outil de mesure d'audience de Lovable. Il
            n'utilise aucun cookie, n'enregistre rien sur votre appareil, ne conserve pas les
            adresses IP et n'identifie pas les visiteurs. Lovable collecte ces données pour notre
            compte ;{" "}
            <a
              href="https://lovable.dev/privacy"
              target="_blank"
              rel="noreferrer"
              className={linkClass}
            >
              la politique de confidentialité de Lovable
            </a>{" "}
            explique comment elles sont traitées.
          </p>
          <p>
            Sont enregistrés : les pages visitées, la provenance des visiteurs, leur pays, leur
            navigateur, leur système d'exploitation et leur type d'appareil, la durée de la visite,
            la vitesse de chargement des pages, les erreurs, ainsi que les clics sur les boutons et
            les liens. Les données détaillées sont conservées 90 jours et les synthèses quotidiennes
            un an.
          </p>
          <p>
            Nous enregistrons les clics et autres actions pour chaque visiteur, sauf si votre
            navigateur envoie un signal Global Privacy Control. Nous comptons des statistiques de
            visite de base pour chaque visiteur : pages visitées, temps passé sur la page, vitesse
            des pages et erreurs. Cela n'utilise aucun cookie et ne vous identifie pas.
          </p>
          <p>
            Tout cookie ou traceur non essentiel nécessitant un consentement devra faire l'objet
            d'une information et d'un choix préalable de l'utilisateur.
          </p>
        </Section>

        <Section title="10. Modification de la politique">
          <p>
            {BRAND_NAME} se réserve le droit de modifier la présente politique afin de tenir compte
            des évolutions du service et de la réglementation.
          </p>
          <p>La version actualisée sera publiée sur l'application.</p>
        </Section>

        <Section title="11. Contact">
          <p>Pour toute question concernant les données personnelles :</p>
          <p>
            {BRAND_NAME}
            <br />
            <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
              {CONTACT_EMAIL}
            </a>
          </p>
        </Section>
      </div>
    </div>
  );
}
