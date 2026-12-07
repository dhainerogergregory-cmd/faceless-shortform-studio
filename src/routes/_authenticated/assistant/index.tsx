import { createFileRoute } from "@tanstack/react-router";
import { StudioConversationList } from "@/components/StudioConversationList";
import { conversationsQuery } from "@/lib/studio.queries";
export const Route = createFileRoute("/_authenticated/assistant/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(conversationsQuery),
  head: () => ({
    meta: [
      { title: "ViralAI Assistant — Conversations privées" },
      {
        name: "description",
        content: "Vos conversations et projets vidéo privés dans ViralAI Studio.",
      },
      { property: "og:title", content: "ViralAI Assistant" },
      { property: "og:description", content: "Espace privé de création vidéo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-7xl flex-col lg:flex-row">
      <StudioConversationList />
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <img src="/favicon.png" alt="" className="mb-6 size-20 rounded-lg" />
        <h1 className="font-[var(--font-display)] text-3xl font-bold">ViralAI Assistant</h1>
        <p className="mt-3 text-muted-foreground">Vos idées. Votre espace créatif.</p>
        <p role="status" className="mt-8 max-w-md text-sm text-warning">
          Génération désactivée — activation et budget à valider. Vos conversations et brouillons
          restent privés.
        </p>
      </main>
    </div>
  );
}
