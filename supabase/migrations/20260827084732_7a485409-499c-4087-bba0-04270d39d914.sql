CREATE TYPE public.app_role AS ENUM ('admin','user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE TABLE public.candidatures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nom text NOT NULL,
  prenoms text NOT NULL,
  date_naissance date,
  lieu_naissance text,
  nationalite text,
  sexe text,
  adresse text,
  ville text,
  email text NOT NULL,
  telephone text NOT NULL,
  telephone_secondaire text,
  specialisation text NOT NULL,
  statut text NOT NULL DEFAULT 'nouveau',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.candidatures TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.candidatures TO authenticated;
GRANT ALL ON public.candidatures TO service_role;
ALTER TABLE public.candidatures ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a candidature" ON public.candidatures FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins can read candidatures" ON public.candidatures FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update candidatures" ON public.candidatures FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete candidatures" ON public.candidatures FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_candidatures_created_at ON public.candidatures (created_at DESC);