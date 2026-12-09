CREATE OR REPLACE FUNCTION public.is_public_media_path(_path text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT CASE
    WHEN _path IS NULL
      OR _path = ''
      OR _path !~ '^[A-Za-z0-9._/-]+$'
      OR _path ~ '(^|/)\.\.?(/|$)'
    THEN false
    ELSE
      EXISTS (
        SELECT 1 FROM public.site_settings s
        WHERE s.id = 1
          AND s.data ->> 'logoUrl' = '/media/' || _path
      )
      OR EXISTS (
        SELECT 1 FROM public.categories c
        WHERE c.image_url = '/media/' || _path
      )
      OR EXISTS (
        SELECT 1 FROM public.hero_slides hs
        WHERE hs.image_url = '/media/' || _path
      )
      OR EXISTS (
        SELECT 1 FROM public.product_images pi
        WHERE pi.url = '/media/' || _path
      )
      OR EXISTS (
        SELECT 1 FROM public.testimonials t
        WHERE t.photo_url = '/media/' || _path
      )
      OR EXISTS (
        SELECT 1 FROM public.homepage_sections hs
        WHERE jsonb_path_exists(
          hs.content,
          '$.** ? (@ == $url)'::jsonpath,
          jsonb_build_object('url', to_jsonb('/media/' || _path))
        )
      )
  END;
$$;

REVOKE ALL ON FUNCTION public.is_public_media_path(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_public_media_path(text) TO service_role;

DROP POLICY IF EXISTS "Public read referenced media" ON storage.objects;
DROP POLICY IF EXISTS "Public read media" ON storage.objects;
DROP POLICY IF EXISTS "Users read own media" ON storage.objects;
CREATE POLICY "Users read own media" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'media' AND owner_id = (SELECT auth.uid()::text));

DROP POLICY IF EXISTS "Admins read all media" ON storage.objects;
CREATE POLICY "Admins read all media" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'media' AND public.has_role(auth.uid(), 'admin'::public.app_role));