import { createFileRoute } from "@tanstack/react-router";
import { StudioWorkspace } from "@/components/StudioWorkspace";
import { conversationsQuery, studioQuery } from "@/lib/studio.queries";
export const Route = createFileRoute("/_authenticated/assistant/$conversationId")({
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.ensureQueryData(conversationsQuery),
      context.queryClient.ensureQueryData(studioQuery(params.conversationId)),
    ]),
  head: () => ({
    meta: [
      { title: "Conversation — ViralAI Assistant" },
      { name: "description", content: "Conversation et projets vidéo privés ViralAI Studio." },
      { property: "og:title", content: "Conversation — ViralAI Assistant" },
      {
        property: "og:description",
        content: "Vos idées vidéo, enregistrées dans votre compte privé.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  const { conversationId } = Route.useParams();
  return <StudioWorkspace key={conversationId} conversationId={conversationId} />;
}
