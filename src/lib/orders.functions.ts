import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createOrderSchema, isPaymentConfigured } from "@/lib/catalog";
import type { Database } from "@/integrations/supabase/types";

export type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
export type OrderFileRow = Database["public"]["Tables"]["order_files"]["Row"];
export type PaymentSettingsRow = Database["public"]["Tables"]["payment_settings"]["Row"];
export type OrderWithFiles = OrderRow & { order_files: OrderFileRow[] };

export const getMyAccessFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    const emailClaim = (context.claims as Record<string, unknown>)["email"];
    return {
      userId: context.userId,
      email: typeof emailClaim === "string" ? emailClaim : null,
      isAdmin: Boolean(isAdmin),
    };
  });

export const listMyOrdersFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<OrderWithFiles[]> => {
    const { data, error } = await context.supabase
      .from("orders")
      .select("*, order_files(*)")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      throw new Error("Impossible de charger vos commandes.");
    }
    return (data ?? []) as OrderWithFiles[];
  });

export const getMyOrderFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ orderId: z.string().uuid() }).parse(input))
  .handler(
    async ({
      data,
      context,
    }): Promise<{ order: OrderWithFiles | null; paymentSettings: PaymentSettingsRow | null }> => {
      const { data: order, error } = await context.supabase
        .from("orders")
        .select("*, order_files(*)")
        .eq("id", data.orderId)
        .eq("user_id", context.userId)
        .maybeSingle();

      if (error) {
        throw new Error("Impossible de récupérer cette commande.");
      }
      if (!order) {
        return { order: null, paymentSettings: null };
      }

      const { data: settings } = await context.supabase
        .from("payment_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();

      return {
        order: order as OrderWithFiles,
        paymentSettings: settings && isPaymentConfigured(settings) ? settings : null,
      };
    },
  );

export const createOrderFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => createOrderSchema.parse(input))
  .handler(async ({ data, context }): Promise<OrderRow> => {
    const emailClaim = (context.claims as Record<string, unknown>)["email"];
    const customerEmail = typeof emailClaim === "string" ? emailClaim : null;

    const { data: created, error } = await context.supabase
      .from("orders")
      .insert({
        user_id: context.userId,
        customer_email: customerEmail,
        plan: data.plan,
        universe: data.universe,
        platform: data.platform,
        idea: data.idea,
        style: data.style,
        notes: data.notes ? data.notes : null,
        status: "recue",
      })
      .select("*")
      .single();

    if (error || !created) {
      throw new Error("La création de la commande a échoué. Vérifiez les champs saisis.");
    }
    return created;
  });

export const declareTransferSentFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ orderId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("declare_transfer_sent", {
      _order_id: data.orderId,
    });
    if (error) {
      throw new Error("Impossible de signaler ce virement.");
    }
    return { ok: true };
  });

const signedUrlSchema = z.object({
  bucket: z.enum(["order-uploads", "order-deliveries"]),
  storagePath: z.string().min(3).max(500),
});

export const getSignedFileUrlFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => signedUrlSchema.parse(input))
  .handler(async ({ data, context }): Promise<{ signedUrl: string }> => {
    const isOwnerPath = data.storagePath.startsWith(`${context.userId}/`);
    if (!isOwnerPath) {
      const { data: isAdmin } = await context.supabase.rpc("has_role", {
        _user_id: context.userId,
        _role: "admin",
      });
      if (!isAdmin) {
        throw new Error("Accès refusé à ce fichier.");
      }
    }

    const { data: signed, error } = await context.supabase.storage
      .from(data.bucket)
      .createSignedUrl(data.storagePath, 300);

    if (error || !signed?.signedUrl) {
      throw new Error("Impossible de générer le lien de téléchargement sécurisé.");
    }
    return { signedUrl: signed.signedUrl };
  });
