import { z } from "zod";
export const conversationIdSchema = z.object({ conversationId: z.string().uuid() });
export const promptSchema = conversationIdSchema.extend({
  text: z.string().trim().min(1).max(12000),
});
export const projectSchema = conversationIdSchema.extend({
  title: z.string().trim().min(1).max(120),
  brief: z.string().trim().min(10).max(12000),
  projectType: z.enum(["text_to_video", "media_montage"]),
  platform: z.enum(["tiktok", "instagram_reels", "youtube_shorts", "plusieurs"]),
  duration: z.number().int().positive().max(30),
});
export const uploadSchema = z.object({
  projectId: z.string().uuid(),
  fileName: z.string().min(1).max(255),
  size: z.number().int().min(1).max(52428800),
  mimeType: z.enum([
    "image/jpeg",
    "image/png",
    "image/webp",
    "video/mp4",
    "video/webm",
    "video/quicktime",
  ]),
});
