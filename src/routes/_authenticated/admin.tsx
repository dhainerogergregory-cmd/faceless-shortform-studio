import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Landmark, Save, ShieldAlert, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { AdminOrderCard } from "@/components/admin/AdminOrderCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  getAdminPaymentSettingsFn,
  listAdminOrdersFn,
  saveAdminPaymentSettingsFn,
} from "@/lib/admin.functions";
import {
  ADMIN_EMAIL,
  BRAND_NAME,
  isPaymentConfigured,
  ORDERED_STATUSES,
  ORDER_STATUS_META,
  type OrderStatus,
} from "@/lib/catalog";
import { getMyAccessFn } from "@/lib/orders.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: `Administration — ${BRAND_NAME}` },
      { name: "description", content: "Espace administrateur sécurisé ViralAI Studio." },
      { property: "og:title", content: `Administration — ${BRAND_NAME}` },
      { property: "og:description", content: "Gestion des commandes et virements." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const queryClient = useQueryClient();
  const getAccess = useServerFn(getMyAccessFn);
  const listOrders = useServerFn(listAdminOrdersFn);
  const getSettings = useServerFn(getAdminPaymentSettingsFn);
  const saveSettings = useServerFn(saveAdminPaymentSettingsFn);

  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [beneficiary, setBeneficiary] = useState("");
  const [iban, setIban] = useState("");
  const [bic, setBic] = useState("");
  const [bankName, setBankName] = useState("");
  const [instructions, setInstructions] = useState("");
  const [savingBank, setSavingBank] = useState(false);

  const accessQuery = useQuery({
    queryKey: ["my-access"],
    queryFn: () => getAccess(),
  });

  const isAdmin = Boolean(accessQuery.data?.isAdmin);

  const ordersQuery = useQuery({
    queryKey: ["admin-orders"],
    queryFn: () => listOrders(),
    enabled: isAdmin,
  });

  const settingsQuery = useQuery({
    queryKey: ["admin-payment-settings"],
    queryFn: () => getSettings(),
    enabled: isAdmin,
  });

  useEffect(() => {
    if (!settingsQuery.data) return;
    setBeneficiary(settingsQuery.data.beneficiary ?? "");
    setIban(settingsQuery.data.iban ?? "");
    setBic(settingsQuery.data.bic ?? "");
    setBankName(settingsQuery.data.bank_name ?? "");
    setInstructions(settingsQuery.data.instructions ?? "");
  }, [settingsQuery.data]);

  async function handleSaveBank(e: FormEvent) {
    e.preventDefault();
    setSavingBank(true);
    try {
      await saveSettings({
        data: { beneficiary, iban, bic, bank_name: bankName, instructions },
      });
      await queryClient.invalidateQueries({ queryKey: ["admin-payment-settings"] });
      toast.success("Paramètres de virement enregistrés.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Enregistrement impossible.");
    } finally {
      setSavingBank(false);
    }
  }

  if (accessQuery.isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-44 animate-pulse rounded-xl bg-surface/80" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="studio-panel space-y-4 rounded-2xl p-8">
          <ShieldAlert className="mx-auto size-10 text-destructive" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-foreground">Accès réservé à l'administrateur</h1>
          <p className="text-sm text-muted-foreground">
            Votre compte actuel ({accessQuery.data?.email ?? "inconnu"}) ne possède pas le rôle
            administrateur. Cet espace est automatiquement activé uniquement pour le compte confirmé{" "}
            <strong className="text-foreground">{ADMIN_EMAIL}</strong>.
          </p>
        </div>
      </div>
    );
  }

  const orders = ordersQuery.data ?? [];
  const filtered =
    statusFilter === "all" ? orders : orders.filter((o) => o.status === statusFilter);
  const configured = isPaymentConfigured({ beneficiary, iban });

  return (
    <div className="studio-ambient">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-neon-violet">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Espace administrateur vérifié côté serveur
            </div>
            <h1 className="mt-1 text-3xl font-bold text-foreground">Tableau de bord Admin</h1>
          </div>
          <Badge variant={configured ? "statusTerminee" : "warning"}>
            {configured ? "Coordonnées de virement actives" : "Virement non configuré (masqué)"}
          </Badge>
        </div>

        <Tabs defaultValue="orders">
          <TabsList>
            <TabsTrigger value="orders">Commandes ({orders.length})</TabsTrigger>
            <TabsTrigger value="bank">Paramètres de virement</TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="mt-6 space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={statusFilter === "all" ? "neon" : "glass"}
                onClick={() => setStatusFilter("all")}
              >
                Toutes ({orders.length})
              </Button>
              {ORDERED_STATUSES.map((s) => (
                <Button
                  key={s}
                  size="sm"
                  variant={statusFilter === s ? "neon" : "glass"}
                  onClick={() => setStatusFilter(s)}
                >
                  {ORDER_STATUS_META[s].label} ({orders.filter((o) => o.status === s).length})
                </Button>
              ))}
            </div>

            {ordersQuery.isLoading ? (
              <div className="h-44 animate-pulse rounded-xl bg-surface/80" />
            ) : filtered.length === 0 ? (
              <div className="studio-panel rounded-xl p-10 text-center text-sm text-muted-foreground">
                Aucune commande dans cette catégorie.
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((order) => (
                  <AdminOrderCard
                    key={order.id}
                    order={order}
                    onChanged={() =>
                      void queryClient.invalidateQueries({ queryKey: ["admin-orders"] })
                    }
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="bank" className="mt-6">
            <form
              onSubmit={handleSaveBank}
              className="studio-panel max-w-2xl space-y-4 rounded-2xl p-6"
            >
              <h2 className="flex items-center gap-2 text-xl font-semibold text-foreground">
                <Landmark className="size-5 text-neon-blue" aria-hidden="true" />
                Coordonnées de virement bancaire
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Ces informations restent totalement invisibles aux clients tant que le bénéficiaire
                et l'IBAN ne sont pas renseignés. Laissez-les vides pour masquer les coordonnées.
              </p>

              <div className="space-y-1.5">
                <Label htmlFor="bank-beneficiary">Bénéficiaire</Label>
                <Input
                  id="bank-beneficiary"
                  value={beneficiary}
                  onChange={(e) => setBeneficiary(e.target.value)}
                  placeholder="Nom du titulaire du compte"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bank-iban">IBAN</Label>
                <Input
                  id="bank-iban"
                  value={iban}
                  onChange={(e) => setIban(e.target.value)}
                  placeholder="FR76 ..."
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="bank-bic">BIC (optionnel)</Label>
                  <Input id="bank-bic" value={bic} onChange={(e) => setBic(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="bank-name">Nom de la banque (optionnel)</Label>
                  <Input
                    id="bank-name"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bank-instructions">Instructions complémentaires (optionnel)</Label>
                <Textarea
                  id="bank-instructions"
                  rows={4}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Précisions utiles (ex. délai de vérification du virement, référence obligatoire)..."
                />
              </div>
              <Button type="submit" variant="neon" disabled={savingBank}>
                <Save className="size-4" aria-hidden="true" />
                {savingBank ? "Enregistrement..." : "Enregistrer les coordonnées"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
