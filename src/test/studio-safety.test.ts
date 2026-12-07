import { describe, it, expect } from "vitest";
import { promptSchema, projectSchema, uploadSchema } from "@/lib/studio.schemas";
const conversationId = "00000000-0000-4000-8000-000000000001";
describe("Private studio input rules", () => {
  it("requires a valid conversation identifier", () => {
    expect(
      promptSchema.safeParse({ conversationId: "another-account", text: "Bonjour" }).success,
    ).toBe(false);
  });
  it("bounds saved prompts at 12000 characters", () => {
    expect(promptSchema.safeParse({ conversationId, text: "a".repeat(12000) }).success).toBe(true);
    expect(promptSchema.safeParse({ conversationId, text: "a".repeat(12001) }).success).toBe(false);
  });
  it("rejects unsafe SVG imports", () => {
    expect(
      uploadSchema.safeParse({
        projectId: conversationId,
        fileName: "attack.svg",
        size: 100,
        mimeType: "image/svg+xml",
      }).success,
    ).toBe(false);
  });
  it("limits each upload to 50 MiB", () => {
    const file = { projectId: conversationId, fileName: "clip.mp4", mimeType: "video/mp4" };
    expect(uploadSchema.safeParse({ ...file, size: 52428800 }).success).toBe(true);
    expect(uploadSchema.safeParse({ ...file, size: 52428801 }).success).toBe(false);
  });
  it("does not accept client supplied completion state as a project field", () => {
    const p = projectSchema.parse({
      conversationId,
      title: "Projet",
      brief: "Description détaillée",
      projectType: "text_to_video",
      platform: "tiktok",
      duration: 15,
      status: "termine",
      render_file_path: "fake.mp4",
    });
    expect(p).not.toHaveProperty("status");
    expect(p).not.toHaveProperty("render_file_path");
  });
});
