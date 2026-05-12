CREATE TABLE public.live_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  avg_speed double precision NOT NULL DEFAULT 32,
  congestion_reduction double precision NOT NULL DEFAULT 28,
  co2_saved_today double precision NOT NULL DEFAULT 1840,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.live_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read live metrics" ON public.live_metrics FOR SELECT USING (true);
CREATE POLICY "Public insert live metrics" ON public.live_metrics FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update live metrics" ON public.live_metrics FOR UPDATE USING (true);

ALTER TABLE public.live_metrics REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_metrics;

INSERT INTO public.live_metrics (avg_speed, congestion_reduction, co2_saved_today) VALUES (32, 28, 1840);