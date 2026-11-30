import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BRAND_NAME } from "@/lib/catalog";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: `Nouveau mot de passe — ${BRAND_NAME}` },
      { name: "description", content: "Définissez un nouveau mot de passe sécurisé." },
      { property: "og:title", content: `Nouveau mot de passe — ${BRAND_NAME}` },
      { property: "og:description", content: "Réinitialisation du mot de passe." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) {
      setReady(true);
    }
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setReady(true);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (password.length < 8) {
      setErrorMsg("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== confirm) {
      setErrorMsg("Les mots de passe ne correspondent pas.");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMsg(error.message || "Impossible de mettre à jour le mot de passe.");
        return;
      }
      toast.success("Mot de passe mis à jour.");
      await navigate({ to: "/espace-client", replace: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="studio-ambient flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <div className="studio-panel w-full max-w-md rounded-2xl p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-foreground">Nouveau mot de passe</h1>
        {!ready ? (
          <div className="mt-4 space-y-4 text-sm text-muted-foreground">
            <p>
              Ouvrez cette page depuis le lien reçu dans votre email de réinitialisation pour
              définir un nouveau mot de passe.
            </p>
            <Button variant="glass" asChild>
              <Link to="/auth" search={{ redirect: undefined }}>
                Retour à la connexion
              </Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="new-password">Nouveau mot de passe (8 caractères min.)</Label>
              <Input
                id="new-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm-password">Confirmer le mot de passe</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                minLength={8}
                required
              />
            </div>
            {errorMsg && (
              <p role="alert" className="text-sm text-destructive">
                {errorMsg}
              </p>
            )}
            <Button type="submit" variant="neon" className="w-full" disabled={busy}>
              {busy ? "Mise à jour..." : "Enregistrer le mot de passe"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
