DROP POLICY IF EXISTS "Public read settings" ON public.site_settings;
CREATE POLICY "Public read singleton settings" ON public.site_settings
  FOR SELECT TO anon, authenticated
  USING (id = 1);

DROP POLICY IF EXISTS "Public read media" ON storage.objects;
CREATE POLICY "Public read referenced media" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (
    bucket_id = 'media'
    AND (
      EXISTS (
        SELECT 1 FROM public.site_settings s
        WHERE s.id = 1
          AND s.data ->> 'logoUrl' = '/media/' || storage.objects.name
      )
      OR EXISTS (
        SELECT 1 FROM public.categories c
        WHERE c.active
          AND c.image_url = '/media/' || storage.objects.name
      )
      OR EXISTS (
        SELECT 1 FROM public.hero_slides hs
        WHERE hs.active
          AND hs.image_url = '/media/' || storage.objects.name
      )
      OR EXISTS (
        SELECT 1
        FROM public.product_images pi
        JOIN public.products p ON p.id = pi.product_id
        WHERE p.published
          AND pi.url = '/media/' || storage.objects.name
      )
      OR EXISTS (
        SELECT 1 FROM public.testimonials t
        WHERE t.published
          AND t.photo_url = '/media/' || storage.objects.name
      )
      OR EXISTS (
        SELECT 1 FROM public.homepage_sections hs
        WHERE hs.enabled
          AND jsonb_path_exists(
            hs.content,
            '$.** ? (@ == $url)'::jsonpath,
            jsonb_build_object('url', to_jsonb('/media/' || storage.objects.name))
          )
      )
    )
  );

CREATE POLICY "Admins read all media" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'media' AND public.has_role(auth.uid(), 'admin'::public.app_role));