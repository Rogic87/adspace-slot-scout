CREATE TABLE public.stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  market text NOT NULL DEFAULT 'Nationwide',
  audience text NOT NULL DEFAULT '',
  socials jsonb NOT NULL DEFAULT '[]'::jsonb,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.stores TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stores TO authenticated;
GRANT ALL ON public.stores TO service_role;
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published stores are public" ON public.stores FOR SELECT TO anon, authenticated USING (published OR owner_id = auth.uid());
CREATE POLICY "Owners insert stores" ON public.stores FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Owners update stores" ON public.stores FOR UPDATE TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Owners delete stores" ON public.stores FOR DELETE TO authenticated USING (owner_id = auth.uid());

CREATE OR REPLACE FUNCTION public.stores_lock_slug() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.slug <> OLD.slug THEN RAISE EXCEPTION 'Store link cannot be changed'; END IF;
  IF NEW.owner_id <> OLD.owner_id THEN RAISE EXCEPTION 'Store owner cannot be changed'; END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER stores_lock_slug BEFORE UPDATE ON public.stores FOR EACH ROW EXECUTE FUNCTION public.stores_lock_slug();

CREATE TABLE public.store_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  format text NOT NULL,
  price numeric(12,2) NOT NULL CHECK (price > 0),
  description text NOT NULL DEFAULT '',
  requirements text NOT NULL DEFAULT '',
  slots integer NOT NULL DEFAULT 5 CHECK (slots >= 0),
  sort integer NOT NULL DEFAULT 0
);
GRANT SELECT ON public.store_packages TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.store_packages TO authenticated;
GRANT ALL ON public.store_packages TO service_role;
ALTER TABLE public.store_packages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Packages visible with store" ON public.store_packages FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.stores s WHERE s.id = store_id AND (s.published OR s.owner_id = auth.uid())));
CREATE POLICY "Owners manage packages" ON public.store_packages FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.stores s WHERE s.id = store_id AND s.owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.stores s WHERE s.id = store_id AND s.owner_id = auth.uid()));

CREATE OR REPLACE FUNCTION public.store_slug_taken(_slug text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.stores WHERE slug = _slug)
$$;
GRANT EXECUTE ON FUNCTION public.store_slug_taken(text) TO anon, authenticated;