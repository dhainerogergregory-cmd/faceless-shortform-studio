import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { conversationIdSchema, promptSchema, projectSchema, uploadSchema } from "./studio.schemas";

export const listConversationsFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("assistant_conversations")
      .select("id,title,updated_at")
      .eq("user_id", context.userId)
      .order("updated_at", { ascending: false })
      .limit(100);
    if (error) throw new Error("Impossible de charger les conversations.");
    return data ?? [];
  });
export const createConversationFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("assistant_conversations")
      .insert({ user_id: context.userId })
      .select("id")
      .single();
    if (error || !data) throw new Error("Impossible de créer la conversation.");
    return data;
  });
export const getStudioFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => conversationIdSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: conversation, error } = await context.supabase
      .from("assistant_conversations")
      .select("id,title")
      .eq("id", data.conversationId)
      .eq("user_id", context.userId)
      .single();
    if (error || !conversation) throw new Error("Conversation inaccessible.");
    const [messages, projects, quota] = await Promise.all([
      context.supabase
        .from("assistant_messages")
        .select("id,role,content,created_at")
        .eq("conversation_id", conversation.id)
        .eq("user_id", context.userId)
        .order("created_at", { ascending: true })
        .limit(500),
      context.supabase
        .from("video_projects")
        .select("*,project_media(*)")
        .eq("conversation_id", conversation.id)
        .eq("user_id", context.userId)
        .order("created_at", { ascending: false })
        .limit(50),
      context.supabase.rpc("get_my_video_quota"),
    ]);
    if (messages.error || projects.error || quota.error || !quota.data?.[0])
      throw new Error("Impossible de charger votre espace privé.");
    return {
      conversation,
      messages: (messages.data ?? []).map((m) => ({
        id: m.id,
        role: m.role,
        parts: [{ type: "text" as const, text: m.content }],
      })),
      projects: projects.data ?? [],
      quota: quota.data[0],
    };
  });
export const savePromptFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => promptSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: owner, error: ownerError } = await context.supabase
      .from("assistant_conversations")
      .select("id,title")
      .eq("id", data.conversationId)
      .eq("user_id", context.userId)
      .single();
    if (ownerError || !owner) throw new Error("Conversation inaccessible.");
    const { error } = await context.supabase
      .from("assistant_messages")
      .insert({
        conversation_id: owner.id,
        user_id: context.userId,
        role: "user",
        content: data.text,
      });
    if (error) throw new Error("Le message n’a pas été enregistré.");
    const updatedAt = new Date().toISOString();
    const update: { updated_at: string; last_message_at: string; title?: string } = {
      updated_at: updatedAt,
      last_message_at: updatedAt,
    };
    const shouldSetTitle = owner.title === "Nouvelle conversation";
    if (shouldSetTitle) update.title = data.text.slice(0, 80);
    const { error: conversationUpdateError } = await context.supabase
      .from("assistant_conversations")
      .update(update)
      .eq("id", owner.id)
      .eq("user_id", context.userId);
    return {
      saved: true,
      metadataUpdated: !conversationUpdateError,
      titleUpdated: shouldSetTitle && !conversationUpdateError,
      timestampUpdated: !conversationUpdateError,
      assistantEnabled: false as const,
    };
  });
export const createProjectFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => projectSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: conversation, error: conversationError } = await context.supabase
      .from("assistant_conversations")
      .select("id")
      .eq("id", data.conversationId)
      .eq("user_id", context.userId)
      .single();
    if (conversationError || !conversation)
      throw new Error("Conversation inaccessible.");

    const { data: quotas, error: quotaError } = await context.supabase.rpc("get_my_video_quota");
    const quota = quotas?.[0];
    if (quotaError || !quota || data.duration > quota.max_duration_seconds)
      throw new Error("Durée non autorisée par votre formule.");
    const { data: project, error } = await context.supabase
      .from("video_projects")
      .insert({
        user_id: context.userId,
        conversation_id: data.conversationId,
        title: data.title,
        brief: data.brief,
        project_type: data.projectType,
        platform: data.platform,
        duration_seconds: data.duration,
        plan_id: quota.plan_id,
        has_watermark: quota.has_watermark,
      })
      .select("id")
      .single();
    if (error || !project) throw new Error("Impossible de créer le brouillon.");
    return project;
  });
export const prepareUploadFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => uploadSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: path, error } = await context.supabase.rpc("prepare_project_upload", {
      _project_id: data.projectId,
      _file_name: data.fileName,
      _mime_type: data.mimeType,
      _size_bytes: data.size,
    });
    if (error || !path)
      throw new Error("Import refusé : vérifiez le projet et la limite de dix fichiers.");
    return { path };
  });
export const getRenderFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ projectId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: project, error } = await context.supabase
      .from("video_projects")
      .select("render_file_path,status")
      .eq("id", data.projectId)
      .eq("user_id", context.userId)
      .single();
    if (error || project?.status !== "termine" || !project.render_file_path)
      throw new Error("Aucun rendu disponible.");
    const { data: signed, error: signError } = await context.supabase.storage
      .from("video-renders")
      .createSignedUrl(project.render_file_path, 300);
    if (signError || !signed) throw new Error("Rendu inaccessible.");
    return signed;
  });
export const getStudioAdminFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || !role.data) throw new Error("Administration uniquement.");
    const [limits, jobs, controls, usage, entitlements] = await Promise.all([
      context.supabase.from("autonomous_plan_limits").select("*").order("price_eur").limit(3),
      context.supabase
        .from("generation_jobs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      context.supabase.from("ai_controls").select("*").eq("id", 1).single(),
      context.supabase
        .from("usage_ledger")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      context.supabase
        .from("user_entitlements")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(100),
    ]);
    if (limits.error || jobs.error || controls.error || usage.error || entitlements.error)
      throw new Error("Suivi indisponible.");
    return {
      limits: limits.data ?? [],
      jobs: jobs.data ?? [],
      controls: controls.data,
      usage: usage.data ?? [],
      entitlements: entitlements.data ?? [],
    };
  });
