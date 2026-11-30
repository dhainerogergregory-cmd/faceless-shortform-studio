import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";
import { sanitizeRedirectPath } from "@/lib/auth";
import { BRAND_NAME } from "@/lib/catalog";
import { POST_AUTH_REDIRECT_KEY } from "@/routes/auth";

export const Route = createFileRoute("/auth/callback")({
  head: () => ({
    meta: [
      { title: `Finalisation de connexion — ${BRAND_NAME}` },
      { name: "description", content: "Validation de votre session en cours." },
      { property: "og:title", content: `Connexion — ${BRAND_NAME}` },
      { property: "og:description", content: "Validation de votre session." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthCallbackPage,
});

function AuthCallbackPage() {
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function finishAuth() {
      const stored = sessionStorage.getItem(POST_AUTH_REDIRECT_KEY);
      sessionStorage.removeItem(POST_AUTH_REDIRECT_KEY);
      const target = sanitizeRedirectPath(stored);

      const { data } = await supabase.auth.getUser();
      if (!active) return;
      if (data.user) {
        await navigate({ to: target, replace: true });
        return;
      }

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((event, session) => {
        if (!active) return;
        if (event === "SIGNED_IN" && session) {
          subscription.unsubscribe();
          void navigate({ to: target, replace: true });
        }
      });

      setTimeout(() => {
        if (!active) return;
        subscription.unsubscribe();
        void navigate({ to: "/auth", search: { redirect: undefined }, replace: true });
      }, 4500);
    }

    void finishAuth();
    return () => {
      active = false;
    };
  }, [navigate]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <p className="text-sm text-muted-foreground">Finalisation de la connexion sécurisée...</p>
    </div>
  );
}
