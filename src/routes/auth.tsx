import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { CheckCircle2, Lock, Mail } from "lucide-react";
import { toast } from "sonner";

import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { sanitizeRedirectPath, useAuth } from "@/lib/auth";
import { BRAND_NAME } from "@/lib/catalog";

export const POST_AUTH_REDIRECT_KEY = "viralai_post_auth_redirect";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>) => ({
    redirect: typeof search["redirect"] === "string" ? search["redirect"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: `Connexion et inscription — ${BRAND_NAME}` },
      {
        name: "description",
        content: `Connectez-vous ou créez votre compte client sécurisé sur ${BRAND_NAME}.`,
      },
      { property: "og:title", content: `Connexion — ${BRAND_NAME}` },
      { property: "og:description", content: "Accédez à votre espace client ViralAI Studio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function GoogleLogo() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className="size-[18px]"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function AuthPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();
  const nextPath = sanitizeRedirectPath(redirect);

  const [tab, setTab] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [signupDoneEmail, setSignupDoneEmail] = useState<string | null>(null);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      void navigate({ to: nextPath, replace: true });
    }
  }, [isLoading, navigate, nextPath, user]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setErrorMsg(
          error.message.toLowerCase().includes("email not confirmed")
            ? "Votre email n'est pas encore confirmé. Vérifiez votre boîte de réception."
            : "Identifiants invalides. Vérifiez votre email et votre mot de passe.",
        );
        return;
      }
      toast.success("Connexion réussie.");
      await navigate({ to: nextPath, replace: true });
    } finally {
      setBusy(false);
    }
  }

  async function handleSignup(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (password.length < 8) {
      setErrorMsg("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Les mots de passe ne correspondent pas.");
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) {
        setErrorMsg(error.message || "Impossible de créer le compte.");
        return;
      }
      if (data.session) {
        toast.success("Compte créé et connecté.");
        await navigate({ to: nextPath, replace: true });
        return;
      }
      setSignupDoneEmail(email.trim());
    } finally {
      setBusy(false);
    }
  }

  async function handleResetRequest(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (!email.trim()) {
      setErrorMsg("Indiquez votre adresse email.");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) {
        setErrorMsg("Impossible d'envoyer l'email de réinitialisation pour le moment.");
        return;
      }
      setResetSent(true);
    } finally {
      setBusy(false);
    }
  }

  async function handleSocialSignIn(provider: "google" | "lovable") {
    setErrorMsg(null);
    setBusy(true);
    try {
      sessionStorage.setItem(POST_AUTH_REDIRECT_KEY, nextPath);
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: `${window.location.origin}/auth/callback`,
      });
      if (result.error) {
        setErrorMsg("La connexion externe a échoué. Réessayez ou utilisez votre email.");
        return;
      }
      if (result.redirected) return;
      await navigate({ to: nextPath, replace: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="studio-ambient flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <div className="studio-panel w-full max-w-md rounded-2xl p-6 sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-foreground">Accès sécurisé</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Connectez-vous pour commander et suivre vos créations vidéo.
          </p>
        </div>

        {signupDoneEmail ? (
          <Alert className="border-success/50 bg-success/10 text-foreground">
            <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
            <AlertTitle>Confirmez votre adresse email</AlertTitle>
            <AlertDescription className="mt-1 space-y-3">
              <p>
                Un lien de confirmation a été envoyé à <strong>{signupDoneEmail}</strong>. Ouvrez
                cet email pour activer votre compte avant de vous connecter.
              </p>
              <Button variant="glass" size="sm" onClick={() => setSignupDoneEmail(null)}>
                Retour à la connexion
              </Button>
            </AlertDescription>
          </Alert>
        ) : forgotMode ? (
          <form onSubmit={handleResetRequest} className="space-y-4">
            <h2 className="text-base font-semibold text-foreground">Mot de passe oublié</h2>
            {resetSent ? (
              <Alert className="border-success/50 bg-success/10 text-foreground">
                <AlertDescription>
                  Si un compte existe pour <strong>{email}</strong>, un lien de réinitialisation
                  vient d'être envoyé.
                </AlertDescription>
              </Alert>
            ) : (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="reset-email">Adresse email</Label>
                  <Input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>
                {errorMsg && <p className="text-sm text-destructive">{errorMsg}</p>}
                <Button type="submit" variant="neon" className="w-full" disabled={busy}>
                  Envoyer le lien de réinitialisation
                </Button>
              </>
            )}
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => {
                setForgotMode(false);
                setResetSent(false);
                setErrorMsg(null);
              }}
            >
              Retour à la connexion
            </Button>
          </form>
        ) : (
          <>
            <div className="space-y-2.5">
              <Button
                type="button"
                variant="google"
                className="h-10 w-full"
                disabled={busy}
                onClick={() => void handleSocialSignIn("google")}
              >
                <GoogleLogo />
                Continuer avec Google
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-10 w-full"
                disabled={busy}
                onClick={() => void handleSocialSignIn("lovable")}
              >
                <LovableMark className="size-[18px]" />
                Continuer avec Lovable
              </Button>
            </div>

            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              ou par email
              <span className="h-px flex-1 bg-border" />
            </div>

            <Tabs
              value={tab}
              onValueChange={(v) => {
                setTab(v as "login" | "signup");
                setErrorMsg(null);
              }}
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Connexion</TabsTrigger>
                <TabsTrigger value="signup">Inscription</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={handleLogin} className="mt-4 space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="login-email">Email</Label>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <Input
                        id="login-email"
                        type="email"
                        className="pl-9"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        autoComplete="email"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="login-password">Mot de passe</Label>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <Input
                        id="login-password"
                        type="password"
                        className="pl-9"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                      />
                    </div>
                  </div>
                  {errorMsg && (
                    <p role="alert" className="text-sm text-destructive">
                      {errorMsg}
                    </p>
                  )}
                  <Button type="submit" variant="neon" className="w-full" disabled={busy}>
                    {busy ? "Connexion..." : "Se connecter"}
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(true);
                      setErrorMsg(null);
                    }}
                    className="block w-full text-center text-xs text-muted-foreground hover:text-foreground"
                  >
                    Mot de passe oublié ?
                  </button>
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignup} className="mt-4 space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-password">Mot de passe (8 caractères min.)</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={8}
                      autoComplete="new-password"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-confirm">Confirmer le mot de passe</Label>
                    <Input
                      id="signup-confirm"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={8}
                      autoComplete="new-password"
                    />
                  </div>
                  {errorMsg && (
                    <p role="alert" className="text-sm text-destructive">
                      {errorMsg}
                    </p>
                  )}
                  <Button type="submit" variant="neon" className="w-full" disabled={busy}>
                    {busy ? "Création..." : "Créer mon compte"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </div>
  );
}
