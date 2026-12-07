import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { LogOut, Menu, Shield, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth";
import { BRAND_NAME } from "@/lib/catalog";

const NAV_LINKS = [
  { to: "/", label: "Accueil" },
  { to: "/offres", label: "Offres" },
  { to: "/comment-ca-marche", label: "Comment ça marche" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const { user, isAdmin, isLoading, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 focus-visible:outline-hidden">
          <img
            src="/favicon.png"
            alt=""
            width={32}
            height={32}
            className="size-8 rounded-lg border border-border/80"
          />
          <span className="font-[var(--font-display)] text-base font-bold tracking-tight text-foreground sm:text-lg">
            {BRAND_NAME}
          </span>
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeProps={{ className: "text-foreground" }}
              inactiveProps={{ className: "text-muted-foreground hover:text-foreground" }}
              className="text-sm font-medium transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {isLoading ? (
            <div className="h-9 w-28 animate-pulse rounded-md bg-muted" />
          ) : user ? (
            <>
              {isAdmin && (
                <Button variant="glass" size="sm" asChild>
                  <Link to="/admin">
                    <Shield className="size-4 text-neon-violet" aria-hidden="true" />
                    Admin
                  </Link>
                </Button>
              )}
              <Button variant="glass" size="sm" asChild>
                <Link to="/espace-client">
                  <User className="size-4" aria-hidden="true" />
                  Espace client
                </Link>
              </Button>
              <Button variant="neon" size="sm" asChild>
                <Link to="/assistant">
                  Assistant
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => void signOut()}
                aria-label="Se déconnecter"
                title="Se déconnecter"
              >
                <LogOut className="size-4" aria-hidden="true" />
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/auth" search={{ redirect: undefined }}>
                  Connexion
                </Link>
              </Button>
              <Button variant="neon" size="sm" asChild>
                <Link to="/commander" search={{ plan: undefined }}>
                  Commander
                </Link>
              </Button>
            </>
          )}
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="glass" size="icon" className="md:hidden" aria-label="Ouvrir le menu">
              <Menu className="size-5" aria-hidden="true" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="border-border bg-surface text-foreground">
            <SheetHeader>
              <SheetTitle className="text-left">{BRAND_NAME}</SheetTitle>
            </SheetHeader>
            <nav aria-label="Navigation mobile" className="mt-6 flex flex-col gap-2">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-base font-medium text-foreground hover:bg-muted"
                >
                  {item.label}
                </Link>
              ))}
              <div className="my-3 h-px bg-border" />
              {user ? (
                <>
                  <p className="truncate px-3 text-xs text-muted-foreground">{user.email}</p>
                  <Button variant="glass" asChild onClick={() => setOpen(false)}>
                    <Link to="/espace-client">Espace client</Link>
                  </Button>
                  <Button variant="neon" asChild onClick={() => setOpen(false)}>
                    <Link to="/assistant">
                      ViralAI Assistant
                    </Link>
                  </Button>
                  {isAdmin && (
                    <>
                      <Button variant="outline" asChild onClick={() => setOpen(false)}><Link to="/admin">Tableau de bord Admin</Link></Button>
                      <Button variant="outline" asChild onClick={() => setOpen(false)}><Link to="/admin-ia">Suivi du studio IA</Link></Button>
                    </>
                  )}
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setOpen(false);
                      void signOut();
                    }}
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    Se déconnecter
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="glass" asChild onClick={() => setOpen(false)}>
                    <Link to="/auth" search={{ redirect: undefined }}>
                      Connexion / Inscription
                    </Link>
                  </Button>
                  <Button variant="neon" asChild onClick={() => setOpen(false)}>
                    <Link to="/commander" search={{ plan: undefined }}>
                      Commander
                    </Link>
                  </Button>
                </>
              )}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
