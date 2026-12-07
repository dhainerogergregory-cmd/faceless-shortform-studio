import { useEffect, useRef, useState } from "react";
import { Download, Film, LoaderCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type Props = {
  title: string;
  brief: string;
  durationSeconds: number;
};

function wrapText(
  context: CanvasRenderingContext2D,
  value: string,
  maxWidth: number,
): string[] {
  const words = value.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function LocalTextVideoGenerator({ title, brief, durationSeconds }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number | null>(null);
  const failedRef = useRef(false);
  const [recording, setRecording] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState("");
  const [fileType, setFileType] = useState("");

  useEffect(() => {
    if (!videoUrl) return;
    return () => URL.revokeObjectURL(videoUrl);
  }, [videoUrl]);

  useEffect(() => () => {
    if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  async function generate() {
    const canvas = canvasRef.current;
    if (!canvas || recording) return;
    if (!canvas.captureStream || typeof MediaRecorder === "undefined") {
      toast.error("Votre navigateur ne prend pas en charge l’export vidéo local.");
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      toast.error("Impossible de préparer le rendu vidéo.");
      return;
    }

    const mimeType = [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm",
      "video/mp4",
    ].find((type) => MediaRecorder.isTypeSupported(type));
    if (!mimeType) {
      toast.error("Aucun format vidéo compatible n’est disponible sur ce navigateur.");
      return;
    }

    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl("");
    setProgress(0);
    chunksRef.current = [];

    const stream = canvas.captureStream(30);
    streamRef.current = stream;
    failedRef.current = false;
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, { mimeType });
    } catch {
      stream.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      toast.error("Impossible de démarrer l’encodeur vidéo de ce navigateur.");
      return;
    }
    recorderRef.current = recorder;
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };
    recorder.onerror = () => {
      failedRef.current = true;
      if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
      stream.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (recorder.state !== "inactive") recorder.stop();
      setRecording(false);
      toast.error("Le navigateur a interrompu le rendu vidéo.");
    };
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (failedRef.current) return;
      const blob = new Blob(chunksRef.current, { type: mimeType });
      if (!blob.size) {
        toast.error("Le rendu est vide. Réessayez avec un navigateur compatible.");
      } else {
        setVideoUrl(URL.createObjectURL(blob));
        setFileType(mimeType.includes("mp4") ? "MP4" : "WebM");
        toast.success("Vidéo créée sur votre appareil.");
      }
      setRecording(false);
      setProgress(100);
    };

    const width = canvas.width;
    const height = canvas.height;
    const duration = Math.max(5, Math.min(durationSeconds, 30));
    const startedAt = performance.now();
    const headline = title.trim() || "Votre idée prend vie";
    const copy = brief.trim();
    const draw = (now: number) => {
      const elapsed = (now - startedAt) / 1000;
      const t = Math.min(1, elapsed / duration);
      const pulse = Math.sin(elapsed * 1.4) * 18;
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "#090817");
      gradient.addColorStop(0.52, "#211044");
      gradient.addColorStop(1, "#071a35");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      ctx.globalAlpha = 0.28;
      ctx.fillStyle = "#8b5cf6";
      ctx.beginPath();
      ctx.arc(width * 0.78, height * 0.22, 250 + pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.arc(width * 0.12, height * 0.78, 310 - pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = "#c4b5fd";
      ctx.font = "600 30px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("VIRALAI STUDIO", width / 2, 250);

      const titleFont = 76;
      ctx.font = `700 ${titleFont}px Arial, sans-serif`;
      ctx.fillStyle = "#ffffff";
      const titleLines = wrapText(ctx, headline, width - 150).slice(0, 4);
      const titleStart = height * 0.39 - (titleLines.length - 1) * 48;
      titleLines.forEach((line, index) => {
        ctx.fillText(line, width / 2, titleStart + index * 100);
      });

      ctx.font = "400 39px Arial, sans-serif";
      ctx.fillStyle = "#e2e8f0";
      const briefLines = wrapText(ctx, copy, width - 190).slice(0, 7);
      const briefStart = height * 0.57;
      briefLines.forEach((line, index) => {
        ctx.fillText(line, width / 2, briefStart + index * 58);
      });

      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(120, height - 250, width - 240, 8);
      ctx.fillStyle = "#a78bfa";
      ctx.fillRect(120, height - 250, (width - 240) * t, 8);
      ctx.font = "500 27px Arial, sans-serif";
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText("TES IDÉES. NOS CRÉATIONS. TON IMPACT.", width / 2, height - 175);
      setProgress(Math.round(t * 100));

      if (t < 1 && recorder.state === "recording") {
        animationRef.current = requestAnimationFrame(draw);
      } else if (recorder.state === "recording") {
        recorder.stop();
      }
    };

    setRecording(true);
    recorder.start(250);
    animationRef.current = requestAnimationFrame(draw);
  }

  return (
    <div className="mt-4 rounded-lg border border-border bg-background/60 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="size-4 text-primary" />
            Créateur vidéo gratuit
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Animation de texte locale · aucun crédit ni envoi vers un service externe
          </p>
        </div>
        <Button type="button" size="sm" variant="neon" onClick={() => void generate()} disabled={recording}>
          {recording ? <LoaderCircle className="size-4 animate-spin" /> : <Film className="size-4" />}
          {recording ? `Création ${progress}%` : "Créer une vidéo"}
        </Button>
      </div>
      <canvas ref={canvasRef} width={1080} height={1920} className="hidden" aria-hidden="true" />
      {recording && (
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-primary transition-[width]" style={{ width: `${progress}%` }} />
        </div>
      )}
      {videoUrl && (
        <div className="mt-3 space-y-2">
          <video src={videoUrl} controls playsInline className="max-h-[28rem] w-full rounded-md bg-black" />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">Format exporté : {fileType}</span>
            <Button asChild size="sm" variant="outline">
              <a href={videoUrl} download={`viralai-${Date.now()}.${fileType.toLowerCase()}`}>
                <Download className="size-4" />
                Télécharger la vidéo
              </a>
            </Button>
          </div>
        </div>
      )}
      <p className="mt-2 text-xs text-muted-foreground">
        Ce moteur crée une vidéo animée à partir du texte du projet. Il ne génère pas encore de scènes photoréalistes par IA et n’ajoute pas de voix.
      </p>
    </div>
  );
}
