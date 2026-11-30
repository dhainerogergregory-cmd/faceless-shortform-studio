import { useState, type ChangeEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Download, FileIcon, Save, Upload } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { adminUpdateOrderFn, adminVerifyPaymentFn } from "@/lib/admin.functions";
import {
  formatDateFr,
  formatFileSize,
  getPlatformLabel,
  getStyleLabel,
  getUniverseLabel,
  MAX_FILE_SIZE_BYTES,
  OFFER_BY_ID,
  ORDERED_STATUSES,
  ORDER_STATUS_META,
  sanitizeFileName,
  type OrderStatus,
} from "@/lib/catalog";
import { getSignedFileUrlFn, type OrderWithFiles } from "@/lib/orders.functions";

export function AdminOrderCard({
  order,
  onChanged,
}: {
  order: OrderWithFiles;
  onChanged: () => void;
}) {
  const verifyPayment = useServerFn(adminVerifyPaymentFn);
  const updateOrder = useServerFn(adminUpdateOrderFn);
  const getSignedUrl = useServerFn(getSignedFileUrlFn);

  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [deliveryUrl, setDeliveryUrl] = useState(order.delivery_url ?? "");
  const [deliveryFilePath, setDeliveryFilePath] = useState<string | null>(
    order.delivery_file_path ?? null,
  );
  const [adminMessage, setAdminMessage] = useState(order.admin_message ?? "");
  const [busy, setBusy] = useState(false);

  const offer = OFFER_BY_ID[order.plan];

  async function handleVerifyPayment() {
    setBusy(true);
    try {
      const updated = await verifyPayment({ data: { orderId: order.id } });
      setStatus(updated.status);
      toast.success(`Virement vérifié pour ${order.reference}.`);
      onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Validation impossible.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSave() {
    setBusy(true);
    try {
      await updateOrder({
        data: {
          orderId: order.id,
          status,
          deliveryUrl: deliveryUrl.trim(),
          deliveryFilePath,
          adminMessage: adminMessage.trim(),
        },
      });
      toast.success(`Commande ${order.reference} mise à jour.`);
      onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Mise à jour impossible.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDeliveryUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error("Le fichier de livraison dépasse 50 Mo. Utilisez un lien sécurisé https://.");
      return;
    }
    setBusy(true);
    try {
      const safe = `${crypto.randomUUID().slice(0, 8)}-${sanitizeFileName(file.name)}`;
      const path = `${order.user_id}/${order.id}/${safe}`;
      const { error } = await supabase.storage
        .from("order-deliveries")
        .upload(path, file, { contentType: file.type, upsert: true });
      if (error) {
        toast.error("Échec de l'envoi du fichier de livraison.");
        return;
      }
      setDeliveryFilePath(path);
      toast.success("Fichier téléversé. Cliquez sur Enregistrer pour publier la livraison.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  async function openSigned(bucket: "order-uploads" | "order-deliveries", path: string) {
    try {
      const { signedUrl } = await getSignedUrl({ data: { bucket, storagePath: path } });
      window.open(signedUrl, "_blank", "noopener,noreferrer");
    } catch {
      toast.error("Impossible d'ouvrir ce fichier.");
    }
  }

  return (
    <article className="studio-panel space-y-5 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 border-b border-border/60 pb-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs text-muted-foreground">
            {order.reference} · {formatDateFr(order.created_at)}
          </p>
          <h2 className="mt-1 text-lg font-semibold text-foreground">
            {offer.name} ({offer.priceEur} €) — {order.customer_email ?? order.user_id}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={order.status} />
          {!order.payment_verified_at ? (
            <Button
              variant="neon"
              size="sm"
              disabled={busy}
              onClick={() => void handleVerifyPayment()}
            >
              <CheckCircle2 className="size-4" aria-hidden="true" />
              Valider le virement
            </Button>
          ) : (
            <span className="text-xs text-success">
              Virement vérifié le {formatDateFr(order.payment_verified_at)}
            </span>
          )}
        </div>
      </div>

      <div className="grid gap-3 text-xs text-muted-foreground sm:grid-cols-3">
        <div>
          Univers : <strong className="text-foreground">{getUniverseLabel(order.universe)}</strong>
        </div>
        <div>
          Plateforme :{" "}
          <strong className="text-foreground">{getPlatformLabel(order.platform)}</strong>
        </div>
        <div>
          Style : <strong className="text-foreground">{getStyleLabel(order.style)}</strong>
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-border bg-background/60 p-4 text-sm">
        <p className="whitespace-pre-wrap text-foreground">{order.idea}</p>
        {order.notes && (
          <p className="whitespace-pre-wrap text-xs text-muted-foreground">Notes : {order.notes}</p>
        )}
      </div>

      {order.order_files.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-muted-foreground">
            Fichiers envoyés par le client ({order.order_files.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {order.order_files.map((f) => (
              <Button
                key={f.id}
                type="button"
                variant="glass"
                size="sm"
                onClick={() => void openSigned("order-uploads", f.storage_path)}
              >
                <FileIcon className="size-3.5 text-neon-blue" aria-hidden="true" />
                {f.file_name} ({formatFileSize(f.size_bytes)})
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 border-t border-border/60 pt-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Statut de commande</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as OrderStatus)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ORDERED_STATUSES.map((s) => (
                <SelectItem
                  key={s}
                  value={s}
                  disabled={
                    !order.payment_verified_at &&
                    (s === "payee" || s === "en_preparation" || s === "terminee")
                  }
                >
                  {ORDER_STATUS_META[s].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`delivery-url-${order.id}`}>Lien sécurisé de livraison (https://)</Label>
          <Input
            id={`delivery-url-${order.id}`}
            type="url"
            placeholder="https://..."
            value={deliveryUrl}
            onChange={(e) => setDeliveryUrl(e.target.value)}
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor={`admin-msg-${order.id}`}>Message pour le client (optionnel)</Label>
          <Textarea
            id={`admin-msg-${order.id}`}
            rows={2}
            value={adminMessage}
            onChange={(e) => setAdminMessage(e.target.value)}
            placeholder="Note de livraison ou information de suivi..."
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-background/70 px-3 py-2 text-xs font-medium text-foreground hover:border-neon-violet/60">
              <Upload className="size-3.5 text-neon-violet" aria-hidden="true" />
              Déposer un fichier livré (50 Mo max.)
              <input
                type="file"
                accept="video/*,image/*,.zip,.pdf"
                className="sr-only"
                disabled={busy}
                onChange={handleDeliveryUpload}
              />
            </label>
            {deliveryFilePath && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => void openSigned("order-deliveries", deliveryFilePath)}
              >
                <Download className="size-3.5" aria-hidden="true" />
                Fichier prêt
              </Button>
            )}
          </div>
          <Button
            type="button"
            variant="neon"
            size="sm"
            disabled={busy}
            onClick={() => void handleSave()}
          >
            <Save className="size-4" aria-hidden="true" />
            Enregistrer
          </Button>
        </div>
      </div>
    </article>
  );
}
