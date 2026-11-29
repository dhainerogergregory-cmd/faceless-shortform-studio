import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { adminDeliveryUrlSchema, paymentSettingsSchema } from "@/lib/catalog";
import type { OrderWithFiles, PaymentSettingsRow } from "@/lib/orders.functions";

async function assertAdmin(supabase: SupabaseClient<Database>, userId: string) {
  const { data: isAdmin, error } = await supabase.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  if (error || !isAdmin) {
    throw new Error("Accès refusé : espace réservé au compte administrateur.");
  }
}

export const listAdminOrdersFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<OrderWithFiles[]> => {
    await assertAdmin(context.supabase, context.userId);

    const { data, error } = await context.supabase
      .from("orders")
      .select("*, order_files(*)")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      throw new Error("Impossible de charger la liste des commandes.");
    }
    return (data ?? []) as OrderWithFiles[];
  });

export const adminVerifyPaymentFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ orderId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);

    const { data: existing, error: readErr } = await context.supabase
      .from("orders")
      .select("id, status, payment_verified_at")
      .eq("id", data.orderId)
      .single();

    if (readErr || !existing) {
      throw new Error("Commande introuvable.");
    }

    const nextStatus =
      existing.status === "recue" || existing.status === "paiement_a_verifier"
        ? "payee"
        : existing.status;

    const { data: updated, error } = await context.supabase
      .from("orders")
      .update({
        payment_verified_at: existing.payment_verified_at ?? new Date().toISOString(),
        status: nextStatus,
      })
      .eq("id", data.orderId)
      .select("*")
      .single();

    if (error || !updated) {
      throw new Error("Impossible de valider le paiement.");
    }
    return updated;
  });

const adminUpdateOrderSchema = z.object({
  orderId: z.string().uuid(),
  status: z.enum(["recue", "paiement_a_verifier", "payee", "en_preparation", "terminee"]),
  deliveryUrl: adminDeliveryUrlSchema,
  deliveryFilePath: z.string().trim().max(500).nullable(),
  adminMessage: z.string().trim().max(1500),
});

export const adminUpdateOrderFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => adminUpdateOrderSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);

    const { data: existing, error: readErr } = await context.supabase
      .from("orders")
      .select("id, payment_verified_at")
      .eq("id", data.orderId)
      .single();

    if (readErr || !existing) {
      throw new Error("Commande introuvable.");
    }

    if (
      (data.status === "payee" ||
        data.status === "en_preparation" ||
        data.status === "terminee") &&
      !existing.payment_verified_at
    ) {
      throw new Error(
        "Vous devez d'abord vérifier manuellement le virement avant de passer à ce statut.",
      );
    }

    const { data: updated, error } = await context.supabase
      .from("orders")
      .update({
        status: data.status,
        delivery_url: data.deliveryUrl ? data.deliveryUrl : null,
        delivery_file_path: data.deliveryFilePath ? data.deliveryFilePath : null,
        admin_message: data.adminMessage ? data.adminMessage : null,
      })
      .eq("id", data.orderId)
      .select("*")
      .single();

    if (error || !updated) {
      throw new Error(error?.message || "Impossible de mettre à jour la commande.");
    }
    return updated;
  });

export const getAdminPaymentSettingsFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<PaymentSettingsRow | null> => {
    await assertAdmin(context.supabase, context.userId);

    const { data, error } = await context.supabase
      .from("payment_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      throw new Error("Impossible de charger les paramètres de virement.");
    }
    return data ?? null;
  });

export const saveAdminPaymentSettingsFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => paymentSettingsSchema.parse(input))
  .handler(async ({ data, context }): Promise<PaymentSettingsRow> => {
    await assertAdmin(context.supabase, context.userId);

    const { data: saved, error } = await context.supabase
      .from("payment_settings")
      .upsert(
        {
          id: 1,
          beneficiary: data.beneficiary || null,
          iban: data.iban || null,
          bic: data.bic || null,
          bank_name: data.bank_name || null,
          instructions: data.instructions || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      )
      .select("*")
      .single();

    if (error || !saved) {
      throw new Error("Impossible d'enregistrer les coordonnées de virement.");
    }
    return saved;
  });