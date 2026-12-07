import { describe, expect, it } from "vitest";
import {
  conversationIdSchema,
  promptSchema,
  projectSchema,
  uploadSchema,
} from "@/lib/studio.schemas";

const conversationId = "550e8400-e29b-41d4-a716-446655440000";
const projectId = "6ba7b810-9dad-41d1-80b4-00c04fd430c8";

describe("ViralAI private studio input validation", () => {
  it("accepts only valid conversation UUIDs", () => {
    expect(conversationIdSchema.safeParse({ conversationId }).success).toBe(true);
    expect(conversationIdSchema.safeParse({ conversationId: "not-a-uuid" }).success).toBe(false);
  });

  it("trims messages and rejects empty or oversized prompts", () => {
    expect(promptSchema.parse({ conversationId, text: "  Mon idée vidéo  " }).text).toBe(
      "Mon idée vidéo",
    );
    expect(promptSchema.safeParse({ conversationId, text: "   " }).success).toBe(false);
    expect(promptSchema.safeParse({ conversationId, text: "x".repeat(12001) }).success).toBe(
      false,
    );
  });

  it("accepts valid project briefs and rejects unsupported platforms or durations", () => {
    const validProject = {
      conversationId,
      title: "Promo boutique",
      brief: "Une vidéo courte pour présenter une boutique locale.",
      projectType: "text_to_video",
      platform: "instagram_reels",
      duration: 15,
    };
    expect(projectSchema.safeParse(validProject).success).toBe(true);
    expect(projectSchema.safeParse({ ...validProject, platform: "unsupported" }).success).toBe(
      false,
    );
    expect(projectSchema.safeParse({ ...validProject, duration: 31 }).success).toBe(false);
    expect(projectSchema.safeParse({ ...validProject, brief: "court" }).success).toBe(false);
  });

  it("allows only supported image/video formats up to 50 MB", () => {
    const validUpload = {
      projectId,
      fileName: "clip.mp4",
      size: 50 * 1024 * 1024,
      mimeType: "video/mp4",
    };
    expect(uploadSchema.safeParse(validUpload).success).toBe(true);
    expect(uploadSchema.safeParse({ ...validUpload, size: 50 * 1024 * 1024 + 1 }).success).toBe(
      false,
    );
    expect(uploadSchema.safeParse({ ...validUpload, mimeType: "application/pdf" }).success).toBe(
      false,
    );
    expect(uploadSchema.safeParse({ ...validUpload, size: 0 }).success).toBe(false);
  });
});
