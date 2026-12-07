import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { studioAdminQuery } from "@/lib/studio.queries";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/_authenticated/admin-ia")({
  loader: ({ context }) => context.queryClient.ensureQueryData(studioAdminQuery),
  head: () => ({
    meta: [
      { title: "Suivi IA — Administration ViralAI Studio" },
      {
        name: "description",
        content: "Limites provisoires, tâches et consommation de ViralAI Studio.",
      },
      { property: "og:title", content: "Suivi IA ViralAI Studio" },
      { property: "og:description", content: "Administration privée des quotas et tâches." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  const { data } = useSuspenseQuery(studioAdminQuery);
  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <div className="flex flex-wrap justify-between gap-4">
        <h1 className="text-3xl font-bold">Suivi du studio autonome</h1>
        <Button asChild variant="glass">
          <Link to="/admin">Commandes et virements</Link>
        </Button>
      </div>
      <section className="border-y border-border py-5">
        <h2 className="font-semibold">État des services</h2>
        <p className="mt-2 text-success">
          Opérationnel : conversations privées, brouillons, imports, consultation des quotas.
        </p>
        <p className="mt-2 text-warning">
          Désactivé : assistant IA, scripts, images, vidéos, voix, musique et montage. Activation et
          budget à valider.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Aucun appel fournisseur depuis cet espace. L’activation mensuelle des nouvelles formules
          payantes reste à finaliser ; les virements et commandes existants restent disponibles.
        </p>
      </section>
      <section>
        <h2 className="mb-4 text-xl font-semibold">Formules provisoires</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {data.limits.map((p) => (
            <article key={p.plan_id} className="rounded-md border border-border bg-surface p-5">
              <h3 className="text-lg font-semibold uppercase">{p.plan_id}</h3>
              <p className="mt-3 text-2xl">
                {Number(p.price_eur).toLocaleString("fr-FR", {
                  style: "currency",
                  currency: "EUR",
                })}
                <span className="text-sm text-muted-foreground"> / mois</span>
              </p>
              <p className="mt-3 text-sm">
                {p.videos_per_month} vidéos · {p.max_duration_seconds}s maximum
              </p>
              <p className="text-sm text-muted-foreground">
                {p.has_watermark ? "Filigrane ViralAI" : "Sans filigrane"}
              </p>
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Tâches récentes</h2>
        {data.jobs.length === 0 ? (
          <p className="mt-3 text-muted-foreground">Aucune tâche lancée.</p>
        ) : (
          data.jobs.map((j) => (
            <div key={j.id} className="border-b border-border py-3">
              <p className="break-all">
                {j.kind} · {j.status} · {j.id}
              </p>
              <p className="text-sm text-muted-foreground">
                Estimation : {j.estimated_cost} crédits · Coût réel :{" "}
                {j.actual_cost ?? "non mesuré"}
              </p>
              {j.error_message && <p className="text-destructive">{j.error_message}</p>}
            </div>
          ))
        )}
      </section>
      <section>
        <h2 className="text-xl font-semibold">Consommation et droits actifs</h2>
        <p className="mt-3 text-muted-foreground">
          {data.usage.length} dernières écritures disponibles · {data.entitlements.length} comptes
          dans cette vue (100 maximum).
        </p>
        {data.entitlements.map((e) => (
          <p key={e.user_id} className="mt-2 break-all text-sm">
            {e.user_id} · {e.plan_id} · Jusqu’au{" "}
            {new Date(e.period_end).toLocaleDateString("fr-FR")}
          </p>
        ))}
      </section>
    </main>
  );
}
