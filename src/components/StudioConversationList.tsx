import { Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, MessageSquare } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { conversationsQuery } from "@/lib/studio.queries";
import { createConversationFn } from "@/lib/studio.functions";
export function StudioConversationList() {
  const { data } = useSuspenseQuery(conversationsQuery);
  const create = useServerFn(createConversationFn);
  const navigate = useNavigate();
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  async function add() {
    setBusy(true);
    try {
      const c = await create();
      try {
        await client.invalidateQueries({ queryKey: conversationsQuery.queryKey });
      } catch {
        toast.warning("Conversation créée, mais la liste n’a pas été actualisée.");
      }
      try {
        await navigate({ to: "/assistant/$conversationId", params: { conversationId: c.id } });
      } catch {
        toast.warning("Conversation créée. Ouvrez-la depuis la liste ou rechargez la page.");
      }
    } catch {
      toast.error("Création impossible. Réessayez.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <aside className="min-w-0 border-b border-border p-4 lg:w-64 lg:border-r lg:border-b-0">
      <Button variant="neon" className="w-full" disabled={busy} onClick={() => void add()}>
        <Plus aria-hidden="true" />
        Nouvelle conversation
      </Button>
      <nav
        aria-label="Conversations privées"
        className="mt-4 flex gap-2 overflow-x-auto lg:max-h-[65dvh] lg:flex-col lg:overflow-y-auto"
      >
        {data.map((c) => (
          <Link
            key={c.id}
            to="/assistant/$conversationId"
            params={{ conversationId: c.id }}
            activeProps={{ className: "bg-accent text-accent-foreground" }}
            className="flex min-w-40 items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted lg:min-w-0"
          >
            <MessageSquare className="size-4 shrink-0" />
            <span className="truncate">{c.title}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
