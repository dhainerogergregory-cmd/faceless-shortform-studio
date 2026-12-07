CREATE INDEX IF NOT EXISTS user_entitlements_activated_by_idx ON public.user_entitlements(activated_by);
CREATE INDEX IF NOT EXISTS usage_ledger_project_idx ON public.usage_ledger(project_id);
CREATE INDEX IF NOT EXISTS generation_jobs_created_idx ON public.generation_jobs(created_at);
CREATE OR REPLACE FUNCTION public.prepare_project_upload(_project_id uuid, _file_name text, _mime_type text, _size_bytes bigint)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _path text;
BEGIN
 IF _uid IS NULL THEN RAISE EXCEPTION 'Authentification requise'; END IF;
 PERFORM id FROM public.video_projects WHERE id = _project_id AND user_id = _uid AND status IN ('brouillon','pret') FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Projet inaccessible'; END IF;
 IF _size_bytes NOT BETWEEN 1 AND 52428800 OR _mime_type NOT IN ('image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime') OR char_length(_file_name) NOT BETWEEN 1 AND 255 THEN RAISE EXCEPTION 'Fichier non autorisé'; END IF;
 IF (SELECT count(*) FROM public.project_media WHERE project_id = _project_id) >= 10 THEN RAISE EXCEPTION 'Dix fichiers maximum par projet'; END IF;
 _path := _uid::text || '/' || _project_id::text || '/' || gen_random_uuid()::text;
 INSERT INTO public.project_media(project_id,user_id,storage_path,file_name,mime_type,size_bytes) VALUES (_project_id,_uid,_path,_file_name,_mime_type,_size_bytes);
 RETURN _path;
END; $$;
REVOKE EXECUTE ON FUNCTION public.prepare_project_upload(uuid,text,text,bigint) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.prepare_project_upload(uuid,text,text,bigint) TO authenticated;
CREATE POLICY "Project media owner reserved upload" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'project-media' AND EXISTS (SELECT 1 FROM public.project_media m JOIN public.video_projects p ON p.id=m.project_id WHERE m.storage_path=name AND m.user_id=(select auth.uid()) AND p.user_id=(select auth.uid()) AND p.status IN ('brouillon','pret')));
CREATE OR REPLACE FUNCTION public.cancel_project_upload(_storage_path text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentification requise'; END IF;
 DELETE FROM public.project_media WHERE storage_path=_storage_path AND user_id=auth.uid() AND NOT EXISTS (SELECT 1 FROM storage.objects WHERE bucket_id='project-media' AND name=_storage_path);
END; $$;
REVOKE EXECUTE ON FUNCTION public.cancel_project_upload(text) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.cancel_project_upload(text) TO authenticated;