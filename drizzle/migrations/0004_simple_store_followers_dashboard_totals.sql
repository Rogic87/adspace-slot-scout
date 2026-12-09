ALTER TABLE public.stores ADD COLUMN followers bigint;
CREATE OR REPLACE FUNCTION public.save_launch_store(_actor uuid, _id uuid, _slug text, _data jsonb) RETURNS text LANGUAGE plpgsql SET search_path TO public AS $$
DECLARE sid uuid; item jsonb; BEGIN
IF NOT public.has_role(_actor,'page_owner') OR EXISTS(SELECT 1 FROM public.profiles WHERE id=_actor AND suspended) THEN RAISE EXCEPTION 'Page owner access required'; END IF;
IF _data ? 'followers' AND (_data->>'followers') IS NOT NULL AND ((_data->>'followers')::bigint<0 OR (_data->>'followers')::bigint>1000000000) THEN RAISE EXCEPTION 'Invalid follower count'; END IF;
IF _id IS NULL THEN
INSERT INTO public.stores(owner_id,slug,name,description,category,market,audience,socials,published,terms,public_contact,profile_path,cover_path,followers) VALUES(_actor,_slug,_data->>'name',coalesce(_data->>'description',''),_data->>'category',_data->>'market',coalesce(_data->>'audience',''),_data->'socials',(_data->>'published')::boolean,coalesce(_data->>'terms',''),coalesce(_data->>'public_contact',''),_data->>'profile_path',_data->>'cover_path',(_data->>'followers')::bigint) RETURNING id INTO sid;
ELSE SELECT id INTO sid FROM public.stores WHERE id=_id AND owner_id=_actor FOR UPDATE; IF sid IS NULL THEN RAISE EXCEPTION 'Forbidden'; END IF;
UPDATE public.stores SET name=_data->>'name',description=coalesce(_data->>'description',''),category=_data->>'category',market=_data->>'market',audience=coalesce(_data->>'audience',''),socials=_data->'socials',published=(_data->>'published')::boolean,terms=coalesce(_data->>'terms',''),public_contact=coalesce(_data->>'public_contact',''),profile_path=coalesce(_data->>'profile_path',profile_path),cover_path=coalesce(_data->>'cover_path',cover_path),followers=CASE WHEN _data ? 'followers' THEN (_data->>'followers')::bigint ELSE followers END,updated_at=now() WHERE id=sid;
END IF;
FOR item IN SELECT * FROM jsonb_array_elements(_data->'packages') LOOP
IF item->>'id' IS NOT NULL THEN UPDATE public.store_packages SET format=item->>'format',price=(item->>'price')::numeric,description=item->>'description',requirements=item->>'requirements',duration=coalesce(item->>'duration',''),conditions=coalesce(item->>'conditions',''),slots=(item->>'slots')::integer WHERE id=(item->>'id')::uuid AND store_id=sid; IF NOT FOUND THEN RAISE EXCEPTION 'Invalid service'; END IF;
ELSE INSERT INTO public.store_packages(store_id,format,price,description,requirements,slots,sort,duration,conditions) VALUES(sid,item->>'format',(item->>'price')::numeric,item->>'description',item->>'requirements',(item->>'slots')::integer,coalesce((item->>'sort')::integer,0),coalesce(item->>'duration',''),coalesce(item->>'conditions','')); END IF; END LOOP;
RETURN (SELECT slug FROM public.stores WHERE id=sid); END $$;
REVOKE EXECUTE ON FUNCTION public.save_launch_store(uuid,uuid,text,jsonb) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.save_launch_store(uuid,uuid,text,jsonb) TO service_role;
CREATE OR REPLACE FUNCTION public.dashboard_totals(_role public.app_role) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path TO public AS $$
DECLARE result jsonb; BEGIN
IF _role NOT IN ('advertiser','page_owner') OR NOT public.has_role(auth.uid(),_role) THEN RAISE EXCEPTION 'Account role required'; END IF;
SELECT jsonb_build_object('total',count(*),'pending',count(*) FILTER (WHERE lifecycle='pending'),'active',count(*) FILTER (WHERE lifecycle IN ('accepted','awaiting_materials','scheduled','overdue')),'published',count(*) FILTER (WHERE lifecycle='published'),'completed',count(*) FILTER (WHERE lifecycle='completed'),'bookedNgwee',coalesce(sum(amount_ngwee) FILTER (WHERE lifecycle NOT IN ('rejected','cancelled','resolved','refund_rejected')),0),'completedNgwee',coalesce(sum(amount_ngwee) FILTER (WHERE lifecycle='completed'),0)) INTO result FROM public.bookings WHERE CASE WHEN _role='page_owner' THEN owner_id=auth.uid() ELSE advertiser_id=auth.uid() END;
RETURN result; END $$;
REVOKE EXECUTE ON FUNCTION public.dashboard_totals(public.app_role) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.dashboard_totals(public.app_role) TO authenticated,service_role;
CREATE INDEX IF NOT EXISTS bookings_advertiser_created_idx ON public.bookings(advertiser_id,created_at DESC);
CREATE INDEX IF NOT EXISTS bookings_owner_created_idx ON public.bookings(owner_id,created_at DESC);