CREATE TABLE public.rendez_vous (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  nom text NOT NULL,
  email text NOT NULL,
  telephone text NOT NULL,
  formation text,
  date_souhaitee timestamptz NOT NULL,
  message text,
  bookings_status text NOT NULL DEFAULT 'pending',
  bookings_id text
);
GRANT SELECT ON public.rendez_vous TO authenticated;
GRANT ALL ON public.rendez_vous TO service_role;
ALTER TABLE public.rendez_vous ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read rendez_vous" ON public.rendez_vous FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));