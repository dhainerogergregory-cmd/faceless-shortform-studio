import { useEffect, useState } from "react";
import { Download, Share, Smartphone } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaInstallDialog({
  triggerVariant = "glass",
  triggerSize = "sm",
  label = "Installer l'app",
}: {
  triggerVariant?: "glass" | "outline" | "ghost" | "neon";
  triggerSize?: "sm" | "default" | "lg";
  label?: string;
}) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function handlePromptInstall() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstalled(true);
    }
    setDeferredPrompt(null);
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={triggerVariant} size={triggerSize}>
          <Smartphone className="size-4" aria-hidden="true" />
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="border-border bg-surface text-foreground sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Installer ViralAI Studio sur votre écran d'accueil</DialogTitle>
          <DialogDescription>
            Accédez à vos commandes et livraisons en un geste depuis votre téléphone ou ordinateur.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2 text-sm">
          {installed && (
            <p className="rounded-lg border border-success/40 bg-success/10 p-3 text-success">
              ViralAI Studio est installé sur votre appareil.
            </p>
          )}

          {deferredPrompt && (
            <div className="rounded-lg border border-neon-violet/45 bg-neon-violet/10 p-4">
              <p className="mb-3 text-foreground">
                Votre navigateur prend en charge l'installation directe.
              </p>
              <Button variant="neon" onClick={handlePromptInstall} className="w-full">
                <Download className="size-4" aria-hidden="true" />
                Ajouter ViralAI Studio maintenant
              </Button>
            </div>
          )}

          <div className="space-y-2 rounded-lg border border-border bg-background/60 p-4">
            <h3 className="flex items-center gap-2 font-semibold text-foreground">
              <Share className="size-4 text-neon-blue" aria-hidden="true" />
              Sur iPhone / iPad (Safari)
            </h3>
            <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
              <li>Ouvrez ViralAI Studio dans Safari.</li>
              <li>Appuyez sur le bouton Partager en bas de l'écran.</li>
              <li>Choisissez « Sur l'écran d'accueil », puis validez « Ajouter ».</li>
            </ol>
          </div>

          <div className="space-y-2 rounded-lg border border-border bg-background/60 p-4">
            <h3 className="flex items-center gap-2 font-semibold text-foreground">
              <Smartphone className="size-4 text-neon-violet" aria-hidden="true" />
              Sur Android (Chrome) ou ordinateur
            </h3>
            <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
              <li>Ouvrez le menu du navigateur (icône ⋮ en haut à droite).</li>
              <li>Sélectionnez « Installer l'application » ou « Ajouter à l'écran d'accueil ».</li>
              <li>Confirmez pour créer l'icône ViralAI Studio.</li>
            </ol>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
