import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileIcon,
  Landmark,
} from "lucide-react";
import { toast } from "sonner";

import { OrderStatusStepper, StatusBadge } from "@/components/StatusBadge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  BRAND_NAME,
  CONTACT_EMAIL,
  formatDateFr,
  formatFileSize,
  getPlatformLabel,
  getStyleLabel,
  getUniverseLabel,
  OFFER_BY_ID,
  ORDER_STATUS_META,
} from "@/lib/catalog";
import { declareTransferSentFn, getMyOrderFn, getSignedFileUrlFn } from "@/lib/orders.functions";

export const Route = createFileRoute("/_authenticated/commandes/$orderId")({
  head: () => ({
    meta: [
      { title: `Confirmation & suivi de commande — ${BRAND_NAME}` },
      {
        name: "description",
        content:
          "Détails de votre commande, instructions de virement bancaire et suivi de livraison.",
      },
      { property: "og:title", content: `Commande — ${BRAND_NAME}` },
      { property: "og:description", content: "Suivi de commande et instructions de virement." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrderDetailPage,
});

function OrderDetailPage() {
  const { orderId } = Route.useParams();
  const queryClient = useQueryClient();
  const getMyOrder = useServerFn(getMyOrderFn);
  const declareTransfer = useServerFn(declareTransferSentFn);
  const getSignedUrl = useServerFn(getSignedFileUrlFn);

  const [declaring, setDeclaring] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["my-order", orderId],
    queryFn: () => getMyOrder({ data: { orderId } }),
  });

  async function copyValue(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast.success("Copié dans le presse-papiers.");
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      toast.error("Impossible de copier automatiquement.");
    }
  }

  async function handleDeclareTransfer() {
    setDeclaring(true);
    try {
      await declareTransfer({ data: { orderId } });
      await queryClient.invalidateQueries({ queryKey: ["my-order", orderId] });
      await queryClient.invalidateQueries({ queryKey: ["my-orders"] });
      toast.success("Virement signalé. L'administrateur va le vérifier manuellement.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action impossible.");
    } finally {
      setDeclaring(false);
    }
  }

  async function openPrivateFile(bucket: "order-uploads" | "order-deliveries", path: string) {
    try {
      const { signedUrl } = await getSignedUrl({ data: { bucket, storagePath: path } });
      window.open(signedUrl, "_blank", "noopener,noreferrer");
    } catch {
      toast.error("Impossible d'ouvrir ce fichier sécurisé.");
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="h-48 animate-pulse rounded-xl bg-surface/80" />
      </div>
    );
  }

  if (error || !data?.order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-foreground">Commande introuvable</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Cette commande n'existe pas ou n'appartient pas à votre compte.
        </p>
        <Button variant="glass" className="mt-6" asChild>
          <Link to="/espace-client">Retour à mon espace client</Link>
        </Button>
      </div>
    );
  }

  const { order, paymentSettings } = data;
  const offer = OFFER_BY_ID[order.plan];
  const statusMeta = ORDER_STATUS_META[order.status];

  return (
    <div className="studio-ambient">
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/espace-client">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Retour à mes commandes
          </Link>
        </Button>

        <div className="studio-panel space-y-5 rounded-2xl p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-xs text-muted-foreground">
                Référence : {order.reference} · Créée le {formatDateFr(order.created_at)}
              </p>
              <h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
                Forfait {offer.name} — {offer.videosPerMonth} vidéos ({offer.priceEur} €)
              </h1>
            </div>
            <StatusBadge status={order.status} />
          </div>
          <p className="text-sm text-muted-foreground">{statusMeta.description}</p>
          <OrderStatusStepper status={order.status} />
        </div>

        {(order.delivery_url || order.delivery_file_path || order.admin_message) && (
          <section className="studio-panel space-y-4 rounded-2xl border-success/40 p-6">
            <h2 className="text-xl font-semibold text-foreground">Livraison de vos créations</h2>
            {order.admin_message && (
              <p className="rounded-lg border border-border bg-background/60 p-3.5 text-sm text-foreground">
                {order.admin_message}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              {order.delivery_url && (
                <Button variant="neon" asChild>
                  <a href={order.delivery_url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="size-4" aria-hidden="true" />
                    Accéder au lien de livraison
                  </a>
                </Button>
              )}
              {order.delivery_file_path && (
                <Button
                  variant="glass"
                  onClick={() =>
                    void openPrivateFile("order-deliveries", order.delivery_file_path!)
                  }
                >
                  <Download className="size-4" aria-hidden="true" />
                  Télécharger le fichier livré
                </Button>
              )}
            </div>
          </section>
        )}

        <section className="studio-panel space-y-4 rounded-2xl p-6">
          <h2 className="flex items-center gap-2 text-xl font-semibold text-foreground">
            <Landmark className="size-5 text-neon-blue" aria-hidden="true" />
            Règlement par virement bancaire (contrôle manuel)
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Aucun paiement par carte bancaire, pas de PayPal et aucun prélèvement automatique.
            Effectuez un virement de <strong className="text-foreground">{offer.priceEur} €</strong>{" "}
            en indiquant impérativement votre référence{" "}
            <strong className="font-mono text-foreground">{order.reference}</strong> dans le
            libellé. La production démarre uniquement après validation manuelle du virement par
            l'administrateur.
          </p>

          {paymentSettings ? (
            <div className="space-y-3 rounded-xl border border-border bg-background/70 p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-muted-foreground">Bénéficiaire</span>
                <strong className="text-foreground">{paymentSettings.beneficiary}</strong>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-muted-foreground">IBAN</span>
                <div className="flex items-center gap-2">
                  <code className="break-all font-mono text-xs text-foreground sm:text-sm">
                    {paymentSettings.iban}
                  </code>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    aria-label="Copier l'IBAN"
                    onClick={() => void copyValue("iban", paymentSettings.iban ?? "")}
                  >
                    {copiedKey === "iban" ? (
                      <Check className="size-3.5" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </Button>
                </div>
              </div>
              {paymentSettings.bic && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-muted-foreground">BIC</span>
                  <code className="font-mono text-foreground">{paymentSettings.bic}</code>
                </div>
              )}
              {paymentSettings.bank_name && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-muted-foreground">Banque</span>
                  <span className="text-foreground">{paymentSettings.bank_name}</span>
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-muted-foreground">Libellé à indiquer</span>
                <div className="flex items-center gap-2">
                  <code className="font-mono font-semibold text-neon-blue">{order.reference}</code>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    aria-label="Copier la référence"
                    onClick={() => void copyValue("ref", order.reference)}
                  >
                    {copiedKey === "ref" ? (
                      <Check className="size-3.5" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </Button>
                </div>
              </div>
              {paymentSettings.instructions && (
                <p className="border-t border-border/60 pt-3 text-xs leading-relaxed text-muted-foreground">
                  {paymentSettings.instructions}
                </p>
              )}
            </div>
          ) : (
            <Alert className="border-warning/50 bg-warning/10 text-foreground">
              <AlertTriangle className="size-4 text-warning" aria-hidden="true" />
              <AlertTitle>Coordonnées bancaires non encore publiées</AlertTitle>
              <AlertDescription className="text-xs leading-relaxed">
                L'administrateur n'a pas encore renseigné les coordonnées de virement dans son
                espace sécurisé. Aucune coordonnée n'est affichée par défaut. Contactez{" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className="underline">
                  {CONTACT_EMAIL}
                </a>{" "}
                en précisant la référence <strong className="font-mono">{order.reference}</strong>.
              </AlertDescription>
            </Alert>
          )}

          {order.status === "recue" && (
            <div className="flex flex-col items-start gap-2 pt-1 sm:flex-row sm:items-center">
              <Button
                variant="neon"
                disabled={declaring || !paymentSettings}
                onClick={() => void handleDeclareTransfer()}
              >
                {declaring ? "Envoi en cours..." : "J'ai effectué mon virement"}
              </Button>
              <span className="text-xs text-muted-foreground">
                Ce bouton passe la commande en « Paiement à vérifier » (validation définitive par
                l'administrateur uniquement).
              </span>
            </div>
          )}
        </section>

        <section className="studio-panel space-y-4 rounded-2xl p-6 text-sm">
          <h2 className="text-xl font-semibold text-foreground">Récapitulatif de votre brief</h2>
          <dl className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-background/50 p-3">
              <dt className="text-xs text-muted-foreground">Univers</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {getUniverseLabel(order.universe)}
              </dd>
            </div>
            <div className="rounded-lg border border-border bg-background/50 p-3">
              <dt className="text-xs text-muted-foreground">Plateforme</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {getPlatformLabel(order.platform)}
              </dd>
            </div>
            <div className="rounded-lg border border-border bg-background/50 p-3">
              <dt className="text-xs text-muted-foreground">Style</dt>
              <dd className="mt-0.5 font-medium text-foreground">{getStyleLabel(order.style)}</dd>
            </div>
          </dl>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Description de l'idée
            </h3>
            <p className="mt-1 whitespace-pre-wrap text-foreground">{order.idea}</p>
          </div>
          {order.notes && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Notes
              </h3>
              <p className="mt-1 whitespace-pre-wrap text-muted-foreground">{order.notes}</p>
            </div>
          )}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Fichiers envoyés ({order.order_files.length})
            </h3>
            {order.order_files.length === 0 ? (
              <p className="mt-1 text-xs text-muted-foreground">Aucun fichier joint.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {order.order_files.map((f) => (
                  <li
                    key={f.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background/60 px-3 py-2 text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-2 truncate text-foreground">
                      <FileIcon className="size-4 shrink-0 text-neon-blue" aria-hidden="true" />
                      <span className="truncate">{f.file_name}</span>
                      <span className="text-muted-foreground">
                        ({formatFileSize(f.size_bytes)})
                      </span>
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void openPrivateFile("order-uploads", f.storage_path)}
                    >
                      Ouvrir
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
