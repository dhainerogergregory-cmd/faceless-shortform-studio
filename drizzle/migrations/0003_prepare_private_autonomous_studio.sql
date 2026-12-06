CREATE TYPE public.assistant_message_role AS ENUM ('user', 'assistant');
CREATE TYPE public.video_project_type AS ENUM ('text_to_video', 'media_montage');
CREATE TYPE public.video_project_status AS ENUM ('brouillon', 'pret', 'en_traitement', 'termine', 'erreur');
CREATE TYPE public.generation_job_status AS ENUM ('en_file', 'en_traitement', 'termine', 'erreur', 'suspendu');
CREATE TYPE public.usage_entry_type AS ENUM ('reservation', 'consommation', 'restitution');

CREATE TABLE public.autonomous_plan_limits (
  plan_id text PRIMARY KEY CHECK (plan_id IN ('free', 'creator', 'pro')),
  price_eur numeric(6,2) NOT NULL CHECK (price_eur >= 0),
  videos_per_month integer NOT NULL CHECK (videos_per_month BETWEEN 1 AND 100),
  max_duration_seconds integer NOT NULL CHECK (max_duration_seconds BETWEEN 1 AND 300),
  has_watermark boolean NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.autonomous_plan_limits TO authenticated;
GRANT ALL ON public.autonomous_plan_limits TO service_role;
ALTER TABLE public.autonomous_plan_limits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read autonomous plan limits" ON public.autonomous_plan_limits FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins update autonomous plan limits" ON public.autonomous_plan_limits FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
INSERT INTO public.autonomous_plan_limits (plan_id, price_eur, videos_per_month, max_duration_seconds, has_watermark) VALUES
  ('free', 0, 2, 15, true),
  ('creator', 9.99, 4, 20, false),
  ('pro', 19.99, 10, 30, false);

CREATE TABLE public.ai_controls (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  assistant_enabled boolean NOT NULL DEFAULT false,
  generation_enabled boolean NOT NULL DEFAULT false,
  estimated_video_cost_per_second numeric(12,6) NOT NULL DEFAULT 0 CHECK (estimated_video_cost_per_second >= 0),
  max_cost_per_generation numeric(12,6) NOT NULL DEFAULT 0 CHECK (max_cost_per_generation >= 0),
  daily_cost_cap numeric(12,6) NOT NULL DEFAULT 0 CHECK (daily_cost_cap >= 0),
  monthly_cost_cap numeric(12,6) NOT NULL DEFAULT 0 CHECK (monthly_cost_cap >= 0),
  per_user_monthly_cost_cap numeric(12,6) NOT NULL DEFAULT 0 CHECK (per_user_monthly_cost_cap >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.ai_controls TO authenticated;
GRANT ALL ON public.ai_controls TO service_role;
ALTER TABLE public.ai_controls ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read AI controls" ON public.ai_controls FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update AI controls" ON public.ai_controls FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
INSERT INTO public.ai_controls (id) VALUES (1);

CREATE TABLE public.user_entitlements (
  user_id uuid PRIMARY KEY,
  plan_id text NOT NULL DEFAULT 'free' REFERENCES public.autonomous_plan_limits(plan_id),
  period_start timestamptz NOT NULL DEFAULT now(),
  period_end timestamptz NOT NULL DEFAULT (now() + interval '30 days'),
  activated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX user_entitlements_period_idx ON public.user_entitlements (period_end);
GRANT SELECT, INSERT, UPDATE ON public.user_entitlements TO authenticated;
GRANT ALL ON public.user_entitlements TO service_role;
ALTER TABLE public.user_entitlements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners and admins read entitlements" ON public.user_entitlements FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins insert entitlements" ON public.user_entitlements FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update entitlements" ON public.user_entitlements FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.assistant_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL DEFAULT 'Nouvelle conversation' CHECK (char_length(title) BETWEEN 1 AND 120),
  last_message_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX assistant_conversations_user_idx ON public.assistant_conversations (user_id, updated_at DESC);
GRANT SELECT, INSERT, UPDATE ON public.assistant_conversations TO authenticated;
GRANT ALL ON public.assistant_conversations TO service_role;
ALTER TABLE public.assistant_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners and admins read conversations" ON public.assistant_conversations FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Owners create conversations" ON public.assistant_conversations FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners update conversations" ON public.assistant_conversations FOR UPDATE TO authenticated
  USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE TABLE public.assistant_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.assistant_conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  role public.assistant_message_role NOT NULL,
  content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 12000),
  status text NOT NULL DEFAULT 'complete' CHECK (status IN ('complete', 'error')),
  model text,
  input_tokens integer CHECK (input_tokens IS NULL OR input_tokens >= 0),
  output_tokens integer CHECK (output_tokens IS NULL OR output_tokens >= 0),
  cost_credits numeric(12,6) CHECK (cost_credits IS NULL OR cost_credits >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX assistant_messages_conversation_idx ON public.assistant_messages (conversation_id, created_at);
CREATE INDEX assistant_messages_user_idx ON public.assistant_messages (user_id, created_at DESC);
GRANT SELECT, INSERT ON public.assistant_messages TO authenticated;
GRANT ALL ON public.assistant_messages TO service_role;
ALTER TABLE public.assistant_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners and admins read messages" ON public.assistant_messages FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Owners save genuine user messages" ON public.assistant_messages FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (select auth.uid()) AND role = 'user' AND status = 'complete'
    AND model IS NULL AND input_tokens IS NULL AND output_tokens IS NULL AND cost_credits IS NULL
    AND conversation_id IN (SELECT id FROM public.assistant_conversations WHERE user_id = (select auth.uid()))
  );

CREATE TABLE public.video_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.assistant_conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  project_type public.video_project_type NOT NULL,
  platform text NOT NULL CHECK (platform IN ('tiktok', 'instagram_reels', 'youtube_shorts', 'plusieurs')),
  status public.video_project_status NOT NULL DEFAULT 'brouillon',
  plan_id text NOT NULL DEFAULT 'free' REFERENCES public.autonomous_plan_limits(plan_id),
  duration_seconds integer NOT NULL DEFAULT 15 CHECK (duration_seconds BETWEEN 1 AND 300),
  has_watermark boolean NOT NULL DEFAULT true,
  brief text NOT NULL CHECK (char_length(brief) BETWEEN 10 AND 12000),
  script text,
  storyboard jsonb,
  preview_file_path text,
  render_file_path text,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX video_projects_user_idx ON public.video_projects (user_id, updated_at DESC);
CREATE INDEX video_projects_conversation_idx ON public.video_projects (conversation_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE ON public.video_projects TO authenticated;
GRANT ALL ON public.video_projects TO service_role;
ALTER TABLE public.video_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners and admins read projects" ON public.video_projects FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Owners create draft projects" ON public.video_projects FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (select auth.uid()) AND status = 'brouillon'
    AND script IS NULL AND storyboard IS NULL AND preview_file_path IS NULL
    AND render_file_path IS NULL AND error_message IS NULL
    AND conversation_id IN (SELECT id FROM public.assistant_conversations WHERE user_id = (select auth.uid()))
  );
CREATE POLICY "Owners edit draft projects" ON public.video_projects FOR UPDATE TO authenticated
  USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.video_projects_guard()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at := now();
  NEW.user_id := OLD.user_id;
  NEW.conversation_id := OLD.conversation_id;
  NEW.created_at := OLD.created_at;
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    IF NEW.status NOT IN ('brouillon', 'pret') THEN
      RAISE EXCEPTION 'Statut réservé au moteur de production';
    END IF;
    IF NEW.script IS DISTINCT FROM OLD.script
      OR NEW.storyboard IS DISTINCT FROM OLD.storyboard
      OR NEW.preview_file_path IS DISTINCT FROM OLD.preview_file_path
      OR NEW.render_file_path IS DISTINCT FROM OLD.render_file_path
      OR NEW.error_message IS DISTINCT FROM OLD.error_message THEN
      RAISE EXCEPTION 'Les résultats de production sont en lecture seule';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER video_projects_guard BEFORE UPDATE ON public.video_projects
  FOR EACH ROW EXECUTE FUNCTION public.video_projects_guard();

CREATE TABLE public.project_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.video_projects(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  storage_path text NOT NULL UNIQUE,
  file_name text NOT NULL CHECK (char_length(file_name) BETWEEN 1 AND 255),
  mime_type text NOT NULL CHECK (mime_type LIKE 'image/%' OR mime_type LIKE 'video/%'),
  size_bytes bigint NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 52428800),
  duration_seconds numeric(10,3) CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
  source text NOT NULL DEFAULT 'import' CHECK (source IN ('import', 'generated', 'render')),
  license_note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX project_media_project_idx ON public.project_media (project_id, created_at);
CREATE INDEX project_media_user_idx ON public.project_media (user_id, created_at DESC);
GRANT SELECT ON public.project_media TO authenticated;
GRANT ALL ON public.project_media TO service_role;
ALTER TABLE public.project_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners and admins read project media" ON public.project_media FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.generation_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  project_id uuid NOT NULL REFERENCES public.video_projects(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('script', 'video', 'montage')),
  status public.generation_job_status NOT NULL DEFAULT 'en_file',
  provider text,
  model text,
  idempotency_key text NOT NULL UNIQUE CHECK (char_length(idempotency_key) BETWEEN 8 AND 120),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  estimated_cost numeric(12,6) NOT NULL DEFAULT 0 CHECK (estimated_cost >= 0),
  actual_cost numeric(12,6) CHECK (actual_cost IS NULL OR actual_cost >= 0),
  remote_id text,
  error_message text,
  lease_expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);
CREATE INDEX generation_jobs_user_idx ON public.generation_jobs (user_id, created_at DESC);
CREATE INDEX generation_jobs_status_idx ON public.generation_jobs (status, created_at);
CREATE INDEX generation_jobs_project_idx ON public.generation_jobs (project_id, created_at DESC);
GRANT SELECT ON public.generation_jobs TO authenticated;
GRANT ALL ON public.generation_jobs TO service_role;
ALTER TABLE public.generation_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners and admins read generation jobs" ON public.generation_jobs FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.usage_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  project_id uuid NOT NULL REFERENCES public.video_projects(id) ON DELETE CASCADE,
  job_id uuid REFERENCES public.generation_jobs(id) ON DELETE CASCADE,
  entry_type public.usage_entry_type NOT NULL,
  video_delta integer NOT NULL CHECK (video_delta IN (-1, 0, 1)),
  estimated_cost numeric(12,6) NOT NULL DEFAULT 0 CHECK (estimated_cost >= 0),
  actual_cost numeric(12,6) CHECK (actual_cost IS NULL OR actual_cost >= 0),
  idempotency_key text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX usage_ledger_user_period_idx ON public.usage_ledger (user_id, created_at DESC);
CREATE INDEX usage_ledger_job_idx ON public.usage_ledger (job_id);
GRANT SELECT ON public.usage_ledger TO authenticated;
GRANT ALL ON public.usage_ledger TO service_role;
ALTER TABLE public.usage_ledger ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners and admins read usage ledger" ON public.usage_ledger FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.get_my_video_quota()
RETURNS TABLE (
  plan_id text, videos_limit integer, videos_used integer, videos_remaining integer,
  max_duration_seconds integer, has_watermark boolean, period_start timestamptz,
  period_end timestamptz, generation_enabled boolean
) LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _uid uuid := auth.uid();
  _entitlement public.user_entitlements%ROWTYPE;
  _limits public.autonomous_plan_limits%ROWTYPE;
  _used integer;
  _enabled boolean;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Authentification requise'; END IF;
  INSERT INTO public.user_entitlements (user_id) VALUES (_uid) ON CONFLICT (user_id) DO NOTHING;
  SELECT * INTO _entitlement FROM public.user_entitlements WHERE user_id = _uid;
  IF _entitlement.period_end <= now() THEN
    UPDATE public.user_entitlements
      SET plan_id = 'free', period_start = now(), period_end = now() + interval '30 days', updated_at = now()
      WHERE user_id = _uid
      RETURNING * INTO _entitlement;
  END IF;
  SELECT * INTO _limits FROM public.autonomous_plan_limits WHERE plan_id = _entitlement.plan_id;
  SELECT COALESCE(sum(video_delta), 0)::integer INTO _used FROM public.usage_ledger
    WHERE user_id = _uid AND created_at >= _entitlement.period_start AND created_at < _entitlement.period_end;
  SELECT generation_enabled INTO _enabled FROM public.ai_controls WHERE id = 1;
  RETURN QUERY SELECT _limits.plan_id, _limits.videos_per_month, GREATEST(_used, 0),
    GREATEST(_limits.videos_per_month - _used, 0), _limits.max_duration_seconds,
    _limits.has_watermark, _entitlement.period_start, _entitlement.period_end, COALESCE(_enabled, false);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.get_my_video_quota() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_my_video_quota() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.reserve_video_generation(_project_id uuid, _idempotency_key text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _uid uuid := auth.uid();
  _existing uuid;
  _control public.ai_controls%ROWTYPE;
  _entitlement public.user_entitlements%ROWTYPE;
  _project public.video_projects%ROWTYPE;
  _limits public.autonomous_plan_limits%ROWTYPE;
  _used integer;
  _estimate numeric(12,6);
  _daily numeric(12,6);
  _monthly numeric(12,6);
  _user_monthly numeric(12,6);
  _job uuid;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Authentification requise'; END IF;
  IF _idempotency_key IS NULL OR char_length(_idempotency_key) NOT BETWEEN 8 AND 120 THEN
    RAISE EXCEPTION 'Clé de tâche invalide';
  END IF;
  SELECT id INTO _existing FROM public.generation_jobs WHERE idempotency_key = _idempotency_key AND user_id = _uid;
  IF _existing IS NOT NULL THEN RETURN _existing; END IF;

  SELECT * INTO _control FROM public.ai_controls WHERE id = 1 FOR UPDATE;
  IF NOT COALESCE(_control.generation_enabled, false) THEN
    RAISE EXCEPTION 'La génération vidéo est désactivée pendant la validation technique et budgétaire';
  END IF;

  INSERT INTO public.user_entitlements (user_id) VALUES (_uid) ON CONFLICT (user_id) DO NOTHING;
  SELECT * INTO _entitlement FROM public.user_entitlements WHERE user_id = _uid FOR UPDATE;
  IF _entitlement.period_end <= now() THEN
    UPDATE public.user_entitlements SET plan_id = 'free', period_start = now(),
      period_end = now() + interval '30 days', updated_at = now()
      WHERE user_id = _uid RETURNING * INTO _entitlement;
  END IF;

  SELECT * INTO _project FROM public.video_projects
    WHERE id = _project_id AND user_id = _uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Projet introuvable'; END IF;
  IF _project.status NOT IN ('brouillon', 'pret') THEN RAISE EXCEPTION 'Ce projet est déjà en cours ou terminé'; END IF;
  SELECT * INTO _limits FROM public.autonomous_plan_limits WHERE plan_id = _entitlement.plan_id;
  IF _project.duration_seconds > _limits.max_duration_seconds THEN RAISE EXCEPTION 'Durée supérieure à la limite de votre formule'; END IF;

  SELECT COALESCE(sum(video_delta), 0)::integer INTO _used FROM public.usage_ledger
    WHERE user_id = _uid AND created_at >= _entitlement.period_start AND created_at < _entitlement.period_end;
  IF _used >= _limits.videos_per_month THEN RAISE EXCEPTION 'Quota vidéo épuisé pour cette période'; END IF;

  _estimate := round((_project.duration_seconds * _control.estimated_video_cost_per_second)::numeric, 6);
  IF _estimate <= 0 OR _control.max_cost_per_generation <= 0 OR _control.daily_cost_cap <= 0
    OR _control.monthly_cost_cap <= 0 OR _control.per_user_monthly_cost_cap <= 0 THEN
    RAISE EXCEPTION 'Les plafonds de coût doivent être configurés avant la génération';
  END IF;
  IF _estimate > _control.max_cost_per_generation THEN RAISE EXCEPTION 'Coût estimé supérieur au plafond par génération'; END IF;

  SELECT COALESCE(sum(COALESCE(actual_cost, estimated_cost)), 0) INTO _daily
    FROM public.generation_jobs WHERE created_at >= date_trunc('day', now());
  SELECT COALESCE(sum(COALESCE(actual_cost, estimated_cost)), 0) INTO _monthly
    FROM public.generation_jobs WHERE created_at >= now() - interval '30 days';
  SELECT COALESCE(sum(COALESCE(actual_cost, estimated_cost)), 0) INTO _user_monthly
    FROM public.generation_jobs WHERE user_id = _uid AND created_at >= now() - interval '30 days';
  IF _daily + _estimate > _control.daily_cost_cap
    OR _monthly + _estimate > _control.monthly_cost_cap
    OR _user_monthly + _estimate > _control.per_user_monthly_cost_cap THEN
    RAISE EXCEPTION 'Plafond budgétaire atteint';
  END IF;

  INSERT INTO public.generation_jobs (user_id, project_id, kind, estimated_cost, idempotency_key)
    VALUES (_uid, _project_id, 'video', _estimate, _idempotency_key) RETURNING id INTO _job;
  INSERT INTO public.usage_ledger (user_id, project_id, job_id, entry_type, video_delta, estimated_cost, idempotency_key)
    VALUES (_uid, _project_id, _job, 'reservation', 1, _estimate, 'reserve:' || _idempotency_key);
  UPDATE public.video_projects SET status = 'en_traitement', plan_id = _entitlement.plan_id,
    has_watermark = _limits.has_watermark WHERE id = _project_id;
  RETURN _job;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.reserve_video_generation(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.reserve_video_generation(uuid, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.fail_generation_job(_job_id uuid, _error text, _actual_cost numeric DEFAULT 0)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _job public.generation_jobs%ROWTYPE;
BEGIN
  SELECT * INTO _job FROM public.generation_jobs WHERE id = _job_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Tâche introuvable'; END IF;
  IF _job.status IN ('termine', 'erreur') THEN RETURN; END IF;
  UPDATE public.generation_jobs SET status = 'erreur', actual_cost = GREATEST(_actual_cost, 0),
    error_message = left(COALESCE(_error, 'Échec technique'), 1000), completed_at = now(), updated_at = now()
    WHERE id = _job_id;
  INSERT INTO public.usage_ledger (user_id, project_id, job_id, entry_type, video_delta, actual_cost, idempotency_key)
    SELECT user_id, project_id, id, 'restitution', -1, GREATEST(_actual_cost, 0), 'release:' || id::text
      FROM public.generation_jobs WHERE id = _job_id
      AND (SELECT COALESCE(sum(video_delta), 0) FROM public.usage_ledger WHERE job_id = _job_id) > 0
    ON CONFLICT (idempotency_key) DO NOTHING;
  UPDATE public.video_projects SET status = 'erreur', error_message = left(COALESCE(_error, 'Échec technique'), 1000)
    WHERE id = _job.project_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.fail_generation_job(uuid, text, numeric) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fail_generation_job(uuid, text, numeric) TO service_role;

CREATE OR REPLACE FUNCTION public.complete_generation_job(_job_id uuid, _actual_cost numeric)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _job public.generation_jobs%ROWTYPE;
BEGIN
  SELECT * INTO _job FROM public.generation_jobs WHERE id = _job_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Tâche introuvable'; END IF;
  IF _job.status = 'termine' THEN RETURN; END IF;
  IF _job.status = 'erreur' THEN RAISE EXCEPTION 'Une tâche échouée ne peut pas être terminée'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.video_projects WHERE id = _job.project_id AND render_file_path IS NOT NULL) THEN
    RAISE EXCEPTION 'Un vrai fichier MP4 est requis avant de terminer la tâche';
  END IF;
  UPDATE public.generation_jobs SET status = 'termine', actual_cost = GREATEST(_actual_cost, 0),
    completed_at = now(), updated_at = now(), lease_expires_at = NULL WHERE id = _job_id;
  INSERT INTO public.usage_ledger (user_id, project_id, job_id, entry_type, video_delta, actual_cost, idempotency_key)
    VALUES (_job.user_id, _job.project_id, _job.id, 'consommation', 0, GREATEST(_actual_cost, 0), 'consume:' || _job.id::text)
    ON CONFLICT (idempotency_key) DO NOTHING;
  UPDATE public.video_projects SET status = 'termine', error_message = NULL WHERE id = _job.project_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.complete_generation_job(uuid, numeric) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.complete_generation_job(uuid, numeric) TO service_role;

CREATE POLICY "Project media: owner or admin read" ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id IN ('project-media', 'video-renders')
    AND ((storage.foldername(name))[1] = (select auth.uid())::text OR (select public.has_role((select auth.uid()), 'admin')))
  );
CREATE POLICY "Video renders: admin upload" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'video-renders' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Video renders: admin update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'video-renders' AND (select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK (bucket_id = 'video-renders' AND (select public.has_role((select auth.uid()), 'admin')));