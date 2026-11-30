import { Link } from "@tanstack/react-router";
import { Mail } from "lucide-react";

import { PwaInstallDialog } from "@/components/PwaInstallDialog";
import { BRAND_NAME, BRAND_SIGNATURE, CONTACT_EMAIL } from "@/lib/catalog";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 bg-surface/60">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/favicon.png"
                alt=""
                width={28}
                height={28}
                className="size-7 rounded-md border border-border/80"
              />
              <span className="font-[var(--font-display)] text-base font-bold text-foreground">
                {BRAND_NAME}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{BRAND_SIGNATURE}</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Service semi-manuel de création de vidéos verticales sans visage. Paiement
              exclusivement par virement bancaire vérifié manuellement.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-sm font-semibold text-foreground">Navigation & Contact</h2>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              <li>
                <Link to="/offres" className="hover:text-foreground">
                  Offres & tarifs
                </Link>
              </li>
              <li>
                <Link to="/comment-ca-marche" className="hover:text-foreground">
                  Comment ça marche
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-foreground">
                  Contact
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="inline-flex items-center gap-1.5 text-foreground hover:underline"
                >
                  <Mail className="size-3.5 text-neon-blue" aria-hidden="true" />
                  {CONTACT_EMAIL}
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-foreground">Informations légales & App</h2>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              <li>
                <Link to="/mentions-legales" className="hover:text-foreground">
                  Mentions légales (modèle à compléter)
                </Link>
              </li>
              <li>
                <Link to="/confidentialite" className="hover:text-foreground">
                  Confidentialité & RGPD (modèle)
                </Link>
              </li>
              <li>
                <Link to="/cgv" className="hover:text-foreground">
                  CGV (modèle à valider)
                </Link>
              </li>
            </ul>
            <div className="pt-1">
              <PwaInstallDialog label="Installer sur l'écran d'accueil" />
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-border/60 pt-6 text-xs text-muted-foreground">
          © {new Date().getFullYear()} {BRAND_NAME}. Tous droits réservés.
        </div>
      </div>
    </footer>
  );
}
