import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Download, ExternalLink, Film, Plus } from "lucide-react";
import { toast } from "sonner";

import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BRAND_NAME,
  formatDateFr,
  getPlatformLabel,
  getStyleLabel,
  getUniverseLabel,
  OFFER_BY_ID,
} from "@/lib/catalog";
import { getSignedFileUrlFn, listMyOrdersFn } from "@/lib/orders.functions";

export const Route = createFileRoute("/_authenticated/espace-client")({
  head: () => ({
    meta: [
      { title: `Espace client — ${BRAND_NAME}` },
      {
        name: "description",
        content: "Suivez vos commandes de vidéos et récupérez vos livraisons.",
      },
      { property: "og:title", content: `Espace client — ${BRAND_NAME}` },
      { property: "og:description", content: "Suivi de commandes ViralAI Studio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EspaceClientPage,
});

function EspaceClientPage() {
  const listOrders = useServerFn(listMyOrdersFn);
  const getSignedUrl = useServerFn(getSignedFileUrlFn);

  const {
    data: orders,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["my-orders"],
    queryFn: () => listOrders(),
  });

  async function handleDownloadDelivery(storagePath: string) {
    try {
      const { signedUrl } = await getSignedUrl({
        data: { bucket: "order-deliveries", storagePath },
      });
      window.open(signedUrl, "_blank", "noopener,noreferrer");
    } catch {
      toast.error("Impossible de télécharger le fichier de livraison.");
    }
  }

  return (
    <div className="studio-ambient">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground sm:text-4xl">Mon espace client</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Suivez l'avancement de vos commandes et accédez à vos livraisons sécurisées.
            </p>
          </div>
          <Button variant="neon" asChild>
            <Link to="/commander" search={{ plan: undefined }}>
              <Plus className="size-4" aria-hidden="true" />
              Nouvelle commande
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="mt-8 grid gap-4">
            <div className="h-36 animate-pulse rounded-xl bg-surface/80" />
            <div className="h-36 animate-pulse rounded-xl bg-surface/80" />
          </div>
        ) : error ? (
          <div className="studio-panel mt-8 rounded-xl p-6 text-center">
            <p className="text-sm text-destructive">Impossible de charger vos commandes.</p>
            <Button variant="glass" size="sm" className="mt-3" onClick={() => void refetch()}>
              Réessayer
            </Button>
          </div>
        ) : !orders || orders.length === 0 ? (
          <div className="studio-panel mt-8 flex flex-col items-center rounded-2xl px-6 py-14 text-center">
            <Film className="size-10 text-neon-violet" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-semibold text-foreground">
              Aucune commande pour le moment
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Choisissez un forfait (Starter 9 €, Creator 19 € ou Pro 29 €) et décrivez votre idée
              pour démarrer votre première création sans visage.
            </p>
            <Button variant="neon" className="mt-6" asChild>
              <Link to="/commander" search={{ plan: undefined }}>
                Passer ma première commande
              </Link>
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-4">
            {orders.map((order) => {
              const offer = OFFER_BY_ID[order.plan];
              return (
                <Card key={order.id} className="border-border bg-surface/85">
                  <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-mono text-xs text-muted-foreground">
                        Réf. {order.reference} · {formatDateFr(order.created_at)}
                      </p>
                      <CardTitle className="mt-1 text-lg">
                        Forfait {offer.name} — {offer.videosPerMonth} vidéos ({offer.priceEur} €)
                      </CardTitle>
                    </div>
                    <StatusBadge status={order.status} />
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                      <span>Univers : {getUniverseLabel(order.universe)}</span>
                      <span>Plateforme : {getPlatformLabel(order.platform)}</span>
                      <span>Style : {getStyleLabel(order.style)}</span>
                      <span>Fichiers joints : {order.order_files.length}</span>
                    </div>
                    <p className="line-clamp-2 text-foreground/90">{order.idea}</p>
                  </CardContent>
                  <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-4">
                    <div className="flex flex-wrap gap-2">
                      {order.delivery_url && (
                        <Button variant="neon" size="sm" asChild>
                          <a href={order.delivery_url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="size-3.5" aria-hidden="true" />
                            Lien de livraison
                          </a>
                        </Button>
                      )}
                      {order.delivery_file_path && (
                        <Button
                          variant="glass"
                          size="sm"
                          onClick={() => void handleDownloadDelivery(order.delivery_file_path!)}
                        >
                          <Download className="size-3.5" aria-hidden="true" />
                          Télécharger le fichier
                        </Button>
                      )}
                    </div>
                    <Button variant="glass" size="sm" asChild>
                      <Link to="/commandes/$orderId" params={{ orderId: order.id }}>
                        Détails & paiement
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
