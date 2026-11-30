import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Copy, Mail, Send } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BRAND_NAME, CONTACT_EMAIL } from "@/lib/catalog";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: `Contact — ${BRAND_NAME}` },
      {
        name: "description",
        content: `Contactez ${BRAND_NAME} par email à ${CONTACT_EMAIL} pour vos questions sur nos offres de vidéos verticales sans visage.`,
      },
      { property: "og:title", content: `Contact — ${BRAND_NAME}` },
      {
        property: "og:description",
        content: `Écrivez-nous directement à ${CONTACT_EMAIL}.`,
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [copied, setCopied] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      toast.success("Adresse email copiée.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Impossible de copier automatiquement l'adresse.");
    }
  }

  function handleOpenMailClient(e: FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      toast.error("Veuillez indiquer un objet et un message.");
      return;
    }
    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(message.trim())}`;
    window.location.href = mailto;
  }

  return (
    <div className="studio-ambient">
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 md:py-20">
        <h1 className="text-4xl font-bold text-foreground sm:text-5xl">Contact</h1>
        <p className="mt-4 max-w-2xl text-base text-muted-foreground">
          Une question sur un forfait, un projet sur mesure ou le suivi d'un virement ? Écrivez-nous
          directement par email.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-5">
          <div className="studio-panel space-y-4 rounded-xl p-6 md:col-span-2">
            <div className="inline-flex size-10 items-center justify-center rounded-lg bg-neon-violet/15 text-neon-violet">
              <Mail className="size-5" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">Email de contact</h2>
            <p className="break-all font-mono text-sm text-foreground">{CONTACT_EMAIL}</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="neon" size="sm" asChild>
                <a href={`mailto:${CONTACT_EMAIL}`}>Écrire un email</a>
              </Button>
              <Button variant="glass" size="sm" onClick={() => void handleCopyEmail()}>
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                {copied ? "Copié" : "Copier"}
              </Button>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Pensez à mentionner votre référence de commande (ex. VA-XXXXXXXX) si vous nous écrivez
              au sujet d'un virement ou d'une livraison.
            </p>
          </div>

          <form
            onSubmit={handleOpenMailClient}
            className="studio-panel space-y-4 rounded-xl p-6 md:col-span-3"
          >
            <h2 className="text-lg font-semibold text-foreground">Préparer votre message</h2>
            <p className="text-xs text-muted-foreground">
              Ce formulaire ouvre votre messagerie pré-remplie vers {CONTACT_EMAIL} (aucun envoi
              automatique simulé).
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="contact-subject">Objet</Label>
              <Input
                id="contact-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Question sur le forfait Creator / Référence VA-..."
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact-message">Message</Label>
              <Textarea
                id="contact-message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Décrivez votre besoin ou votre question..."
                required
              />
            </div>
            <Button type="submit" variant="neon">
              <Send className="size-4" aria-hidden="true" />
              Ouvrir dans ma messagerie
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
