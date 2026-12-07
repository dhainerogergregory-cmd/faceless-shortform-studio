import { useState, useRef, useEffect, type FormEvent } from "react";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download, Upload, Film, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { StudioConversationList } from "./StudioConversationList";
import { studioQuery } from "@/lib/studio.queries";
import {
  savePromptFn,
  createProjectFn,
  prepareUploadFn,
  getRenderFn,
} from "@/lib/studio.functions";
import { projectSchema, uploadSchema } from "@/lib/studio.schemas";
import { LocalTextVideoGenerator } from "./LocalTextVideoGenerator";
import { supabase } from "@/integrations/supabase/client";
const stateLabels = {
  brouillon: "Brouillon",
  pret: "Prêt à lancer",
  en_traitement: "En traitement",
  termine: "Terminé",
  erreur: "Erreur",
};
export function StudioWorkspace({ conversationId }: { conversationId: string }) {
  const { data } = useSuspenseQuery(studioQuery(conversationId));
  const client = useQueryClient();
  const save = useServerFn(savePromptFn),
    create = useServerFn(createProjectFn),
    prepare = useServerFn(prepareUploadFn),
    getRender = useServerFn(getRenderFn);
  const [text, setText] = useState(""),
    [pending, setPending] = useState(false),
    [optimistic, setOptimistic] = useState("");
  const [projectType, setProjectType] = useState("text_to_video"),
    [platform, setPlatform] = useState("tiktok"),
    [duration, setDuration] = useState(data.quota.max_duration_seconds),
    [creating, setCreating] = useState(false),
    [uploading, setUploading] = useState(false),
    [render, setRender] = useState<{ id: string; url: string } | null>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    textarea.current?.focus();
  }, [conversationId]);
  async function refresh() {
    await client.invalidateQueries({ queryKey: ["studio", conversationId] });
  }
  async function send() {
    if (!text.trim() || pending) return;
    const value = text;
    setPending(true);
    setOptimistic(value);
    setText("");
    try {
      const saved = await save({ data: { conversationId, text: value } });
      setOptimistic("");
      if (!saved.metadataUpdated) {
        toast.warning("Message enregistré, mais le titre ou la date de conversation n’a pas été actualisé.");
      }
      try {
        await refresh();
        await client.invalidateQueries({ queryKey: ["studio-conversations"] });
      } catch {
        toast.warning("Message enregistré, mais l’actualisation a échoué. Rechargez la conversation.");
      }
    } catch {
      setText(value);
      toast.error("Message non enregistré, réessayez.");
    } finally {
      setOptimistic("");
      setPending(false);
      textarea.current?.focus();
    }
  }
  async function makeProject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const brief = String(form.get("brief") ?? "");
    const parsed = projectSchema.safeParse({
      conversationId,
      title: brief.slice(0, 80),
      brief,
      projectType,
      platform,
      duration,
    });
    if (!parsed.success) {
      toast.error("Décrivez votre projet en 10 caractères minimum.");
      return;
    }
    setCreating(true);
    try {
      await create({ data: parsed.data });
      toast.success("Brouillon enregistré.");
      try {
        await refresh();
      } catch {
        toast.warning("Brouillon créé, mais la liste n’a pas pu être actualisée. Rechargez la page.");
      }
    } catch {
      toast.error("Création impossible : vérifiez votre durée.");
    } finally {
      setCreating(false);
    }
  }
  async function upload(projectId: string, file: File) {
    const parsed = uploadSchema.safeParse({
      projectId,
      fileName: file.name,
      mimeType: file.type,
      size: file.size,
    });
    if (!parsed.success) {
      toast.error("Photo JPG/PNG/WebP ou vidéo MP4/WebM/MOV, 50 Mo maximum.");
      return;
    }
    setUploading(true);
    let path = "";
    try {
      const prepared = await prepare({ data: parsed.data });
      path = prepared.path;
      const result = await supabase.storage
        .from("project-media")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (result.error) throw result.error;
      toast.success("Fichier importé dans votre espace privé.");
      try {
        await refresh();
      } catch {
        toast.warning("Fichier importé, mais la liste n’a pas pu être actualisée. Rechargez la page.");
      }
    } catch {
      if (path) {
        try {
          const { error: cleanupError } = await supabase.rpc("cancel_project_upload", {
            _storage_path: path,
          });
          if (cleanupError) {
            toast.warning("Import interrompu. Une réservation de fichier peut rester à nettoyer.");
          }
        } catch {
          toast.warning("Nettoyage impossible après l’échec de l’import. Contactez le support si le fichier reste bloqué.");
        }
      }
      toast.error("Import échoué. Vérifiez le fichier et réessayez.");
    } finally {
      setUploading(false);
    }
  }
  return (
    <div className="mx-auto flex min-h-[75dvh] max-w-7xl flex-col lg:flex-row">
      <StudioConversationList />
      <main className="min-w-0 flex-1 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src="/favicon.png" alt="" className="size-10 rounded-md" />
            <h1 className="text-xl font-bold">ViralAI Assistant</h1>
          </div>
          <span className="text-xs text-muted-foreground">
            {data.quota.plan_id.toUpperCase()} · {data.quota.videos_remaining}/
            {data.quota.videos_limit} vidéos · {data.quota.max_duration_seconds}s max
            {data.quota.has_watermark ? " · Filigrane ViralAI" : " · Sans filigrane"}
          </span>
        </div>
        <p role="status" className="my-4 flex items-center gap-2 text-sm text-warning">
          <LockKeyhole className="size-4 shrink-0" />
          IA désactivée — configuration et budget à valider. Aucune réponse automatique.
        </p>
        <Conversation className="h-[38dvh] min-h-56 rounded-md border border-border">
          <ConversationContent>
            {data.messages.length === 0 && (
              <p className="py-8 text-center text-muted-foreground">{data.conversation.title}</p>
            )}
            {data.messages.map((m) => (
              <Message key={m.id} from={m.role}>
                <MessageContent
                  className={
                    m.role === "user"
                      ? "bg-secondary text-secondary-foreground"
                      : "bg-transparent text-foreground"
                  }
                >
                  {m.parts.map((part, i) => (
                    <MessageResponse key={i}>{part.text}</MessageResponse>
                  ))}
                </MessageContent>
              </Message>
            ))}
            {optimistic && (
              <Message from="user">
                <MessageContent className="bg-secondary text-secondary-foreground">
                  {optimistic}
                </MessageContent>
              </Message>
            )}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>
        <PromptInput onSubmit={() => send()} className="mt-3">
          <PromptInputTextarea
            ref={textarea}
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={12000}
            placeholder="Décrivez votre idée de vidéo…"
            aria-label="Votre message"
          />
          <PromptInputFooter className="justify-between">
            <span className="text-xs text-muted-foreground">Enregistrement privé uniquement</span>
            <PromptInputSubmit
              aria-label="Enregistrer le message"
              title="Enregistrer le message"
              status={pending ? "submitted" : "ready"}
              disabled={pending || !text.trim()}
            />
          </PromptInputFooter>
        </PromptInput>
        <section className="mt-8 border-t border-border pt-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Film className="size-5" />
            Projets de cette conversation
          </h2>
          <form onSubmit={(e) => void makeProject(e)} className="mt-4 space-y-4">
            <Label htmlFor="brief">Description du projet</Label>
            <Input
              id="brief"
              name="brief"
              required
              minLength={10}
              maxLength={12000}
              placeholder="Une vidéo sur…"
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <Label>Création</Label>
                <Select value={projectType} onValueChange={setProjectType}>
                  <SelectTrigger aria-label="Type de projet">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text_to_video">Depuis un texte</SelectItem>
                    <SelectItem value="media_montage">Monter mes médias</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Plateforme</Label>
                <Select value={platform} onValueChange={setPlatform}>
                  <SelectTrigger aria-label="Plateforme">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tiktok">TikTok</SelectItem>
                    <SelectItem value="instagram_reels">Instagram Reels</SelectItem>
                    <SelectItem value="youtube_shorts">YouTube Shorts</SelectItem>
                    <SelectItem value="plusieurs">Plusieurs</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="duration">Durée (secondes)</Label>
                <Input
                  id="duration"
                  type="number"
                  min={1}
                  max={data.quota.max_duration_seconds}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                />
              </div>
            </div>
            <Button variant="glass" disabled={creating} type="submit">
              Enregistrer le brouillon
            </Button>
          </form>
          <div className="mt-6 space-y-4">
            {data.projects.map((p) => (
              <article key={p.id} className="rounded-md border border-border bg-surface p-4">
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="min-w-0 break-words font-semibold">{p.title}</h3>
                  <span className="text-xs text-muted-foreground">
                    {stateLabels[p.status]} · {p.duration_seconds}s
                  </span>
                </div>
                <p className="mt-2 break-words text-sm text-muted-foreground">{p.brief}</p>
                <ul className="my-3 text-sm text-muted-foreground">
                  {p.project_media.map((m) => (
                    <li key={m.id} className="break-all">
                      {m.file_name}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="glass"
                    size="sm"
                    disabled={
                      uploading ||
                      p.project_media.length >= 10 ||
                      !["brouillon", "pret"].includes(p.status)
                    }
                    onClick={() => document.getElementById(`upload-${p.id}`)?.click()}
                  >
                    <Upload className="size-4" />
                    Importer un média
                  </Button>
                  <input
                    id={`upload-${p.id}`}
                    className="hidden"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void upload(p.id, file);
                      e.target.value = "";
                    }}
                  />
                  <Button disabled variant="outline" size="sm" title="Le modèle IA photoréaliste local/cloud n’est pas encore connecté">
                    IA vidéo avancée indisponible
                  </Button>
                  {p.status === "termine" && p.render_file_path && (
                    <Button
                      variant="neon"
                      size="sm"
                      onClick={async () => {
                        try {
                          const signed = await getRender({ data: { projectId: p.id } });
                          setRender({ id: p.id, url: signed.signedUrl });
                        } catch {
                          toast.error("Rendu inaccessible.");
                        }
                      }}
                    >
                      <Download />
                      Ouvrir le rendu
                    </Button>
                  )}
                </div>
                {render?.id === p.id && (
                  <div className="mt-4">
                    <video src={render.url} controls className="max-h-96 w-full" />
                    <Button variant="glass" asChild className="mt-2">
                      <a href={render.url} download>
                        Télécharger
                      </a>
                    </Button>
                  </div>
                )}
                <LocalTextVideoGenerator
                  title={p.title}
                  brief={p.brief}
                  durationSeconds={p.duration_seconds}
                />
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
