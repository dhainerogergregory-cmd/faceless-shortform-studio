import { useState, type ChangeEvent, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertCircle, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  BRAND_NAME,
  createOrderSchema,
  formatFileSize,
  MAX_FILE_SIZE_BYTES,
  MAX_UPLOAD_FILES,
  OFFERS,
  PLATFORMS,
  sanitizeFileName,
  UNIVERSES,
  VIDEO_STYLES,
  type OrderPlanId,
} from "@/lib/catalog";
import { createOrderFn } from "@/lib/orders.functions";

const VALID_PLANS = new Set<string>(["starter", "creator", "pro"]);

export const Route = createFileRoute("/_authenticated/commander")({
  validateSearch: (search: Record<string, unknown>) => {
    const raw = search["plan"];
    return {
      plan: typeof raw === "string" && VALID_PLANS.has(raw) ? (raw as OrderPlanId) : undefined,
    };
  },
  head: () => ({
    meta: [
      { title: `Passer commande — ${BRAND_NAME}` },
      { name: "description", content: "Créez votre commande de vidéos verticales sans visage." },
      { property: "og:title", content: `Commander — ${BRAND_NAME}` },
      { property: "og:description", content: "Formulaire de commande ViralAI Studio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CommanderPage,
});

function CommanderPage() {
  const { plan: initialPlan } = Route.useSearch();
  const { authUser } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const createOrder = useServerFn(createOrderFn);

  const [plan, setPlan] = useState<OrderPlanId>(initialPlan ?? "creator");
  const [universe, setUniverse] = useState<string>("gaming");
  const [platform, setPlatform] = useState<string>("tiktok");
  const [style, setStyle] = useState<string>("voix_ia_visuels");
  const [idea, setIdea] = useState("");
  const [notes, setNotes] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) return;
    setErrorMsg(null);

    const valid: File[] = [];
    for (const file of selected) {
      if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
        setErrorMsg(
          `Format refusé pour « ${file.name} » : seules les images et vidéos sont acceptées.`,
        );
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setErrorMsg(`« ${file.name} » dépasse la limite de 50 Mo par fichier.`);
        continue;
      }
      valid.push(file);
    }

    setFiles((prev) => {
      const merged = [...prev, ...valid].slice(0, MAX_UPLOAD_FILES);
      if (prev.length + valid.length > MAX_UPLOAD_FILES) {
        toast.info(`Maximum ${MAX_UPLOAD_FILES} fichiers par commande.`);
      }
      return merged;
    });
    e.target.value = "";
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = createOrderSchema.safeParse({ plan, universe, platform, style, idea, notes });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Veuillez vérifier les champs du formulaire.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await createOrder({ data: parsed.data });
      const failedFiles: string[] = [];

      for (const file of files) {
        const safeName = `${crypto.randomUUID().slice(0, 8)}-${sanitizeFileName(file.name)}`;
        const storagePath = `${authUser.id}/${created.id}/${safeName}`;
        const { error: uploadErr } = await supabase.storage
          .from("order-uploads")
          .upload(storagePath, file, { contentType: file.type, upsert: false });

        if (uploadErr) {
          failedFiles.push(file.name);
          continue;
        }
        const { error: metadataErr } = await supabase.from("order_files").insert({
          order_id: created.id,
          user_id: authUser.id,
          storage_path: storagePath,
          file_name: file.name,
          mime_type: file.type || null,
          size_bytes: file.size,
        });
        if (metadataErr) {
          failedFiles.push(file.name);
        }
      }

      await queryClient.invalidateQueries({ queryKey: ["my-orders"] });
      if (failedFiles.length > 0) {
        toast.warning(
          `Commande enregistrée, mais ${failedFiles.length} fichier(s) n'ont pas pu être joints : ${failedFiles.join(", ")}.`,
        );
      } else {
        toast.success("Commande enregistrée !");
      }
      await navigate({ to: "/commandes/$orderId", params: { orderId: created.id } });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Impossible d'enregistrer la commande.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="studio-ambient">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold text-foreground sm:text-4xl">Nouvelle commande</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Vos vidéos sont réalisées manuellement à partir de ce brief. Aucun paiement par carte :
          vous recevrez les instructions de virement bancaire sur la page suivante.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-foreground">
              1. Choisissez votre forfait
            </legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {OFFERS.map((offer) => {
                const selected = plan === offer.id;
                return (
                  <button
                    key={offer.id}
                    type="button"
                    onClick={() => setPlan(offer.id)}
                    aria-pressed={selected}
                    className={`rounded-xl border p-4 text-left transition-all ${
                      selected
                        ? "border-neon-violet bg-neon-violet/15 shadow-neon"
                        : "border-border bg-surface/80 hover:border-border/90"
                    }`}
                  >
                    <div className="font-semibold text-foreground">{offer.name}</div>
                    <div className="mt-1 font-[var(--font-display)] text-2xl font-bold text-foreground">
                      {offer.priceEur} €
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {offer.videosPerMonth} vidéos / mois
                    </div>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="studio-panel grid gap-5 rounded-xl p-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="order-universe">Univers</Label>
              <Select value={universe} onValueChange={setUniverse}>
                <SelectTrigger id="order-universe">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {UNIVERSES.map((u) => (
                    <SelectItem key={u.value} value={u.value}>
                      {u.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="order-platform">Plateforme cible</Label>
              <Select value={platform} onValueChange={setPlatform}>
                <SelectTrigger id="order-platform">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PLATFORMS.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label>Style de vidéo</Label>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {VIDEO_STYLES.map((s) => {
                  const active = style === s.value;
                  return (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setStyle(s.value)}
                      aria-pressed={active}
                      className={`rounded-lg border p-3 text-left text-xs transition-all ${
                        active
                          ? "border-neon-blue bg-neon-blue/15 text-foreground"
                          : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <div className="font-semibold text-foreground">{s.label}</div>
                      <p className="mt-1 leading-relaxed">{s.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="studio-panel space-y-4 rounded-xl p-5">
            <div className="space-y-1.5">
              <Label htmlFor="order-idea">Description de votre idée *</Label>
              <Textarea
                id="order-idea"
                rows={5}
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="Décrivez vos sujets, le ton souhaité, les messages clés ou exemples d'inspiration..."
                minLength={10}
                maxLength={3000}
                required
              />
              <p className="text-xs text-muted-foreground">
                {idea.trim().length} / 3000 caractères
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="order-notes">Notes complémentaires (optionnel)</Label>
              <Textarea
                id="order-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Couleurs, rythme musical, consignes particulières..."
                maxLength={2000}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="order-files">
                Fichiers image ou vidéo (optionnel, {MAX_UPLOAD_FILES} max., 50 Mo/fichier)
              </Label>
              <label
                htmlFor="order-files"
                className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-background/50 px-4 py-5 text-sm text-muted-foreground transition-colors hover:border-neon-violet/60 hover:text-foreground"
              >
                <Upload className="size-4 text-neon-blue" aria-hidden="true" />
                Sélectionner des images ou vidéos privées
                <input
                  id="order-files"
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  className="sr-only"
                  onChange={handleFileChange}
                />
              </label>

              {files.length > 0 && (
                <ul className="space-y-1.5 pt-1">
                  {files.map((file, idx) => (
                    <li
                      key={`${file.name}-${idx}`}
                      className="flex items-center justify-between rounded-md border border-border bg-background/70 px-3 py-2 text-xs"
                    >
                      <span className="truncate pr-2 text-foreground">
                        {file.name} ({formatFileSize(file.size)})
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-7 shrink-0"
                        aria-label={`Retirer ${file.name}`}
                        onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <Alert className="border-border bg-surface/80 text-foreground">
            <AlertCircle className="size-4 text-neon-blue" aria-hidden="true" />
            <AlertTitle>Rappel sur le fonctionnement</AlertTitle>
            <AlertDescription className="text-xs text-muted-foreground">
              En validant, votre commande est enregistrée au statut « Reçue ». La production
              manuelle ne démarre qu'après réception et vérification manuelle de votre virement
              bancaire par l'administrateur.
            </AlertDescription>
          </Alert>

          {errorMsg && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {errorMsg}
            </p>
          )}

          <Button type="submit" variant="neon" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Enregistrement et envoi des fichiers..." : "Valider ma commande"}
          </Button>
        </form>
      </div>
    </div>
  );
}
