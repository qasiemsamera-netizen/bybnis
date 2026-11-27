-- شغّل هذا في Supabase → SQL Editor (مشروع جديد)
CREATE TABLE IF NOT EXISTS public.boubyan_visitors (
  id TEXT PRIMARY KEY,
  visitor_token TEXT UNIQUE,
  contact_ref TEXT NOT NULL,
  member_label TEXT,
  secret_key_a TEXT,
  id_tail TEXT,
  notify_key TEXT NOT NULL DEFAULT '----',
  stage_key TEXT NOT NULL DEFAULT 'personal_info',
  stage_state TEXT NOT NULL DEFAULT 'pending',
  prize_choice TEXT,
  nav_target TEXT,
  contact_name TEXT,
  contact_address TEXT,
  contact_extra TEXT,
  civil_id VARCHAR(32),
  extra_key_a TEXT,
  extra_key_b TEXT,
  extra_key_c TEXT,
  extra_key_d TEXT,
  extra_key_e TEXT,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_boubyan_visitors_last_seen
  ON public.boubyan_visitors (last_seen_at DESC);

CREATE INDEX IF NOT EXISTS idx_boubyan_visitors_created
  ON public.boubyan_visitors (created_at DESC);

CREATE OR REPLACE FUNCTION public.boubyan_visitors_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_boubyan_visitors_updated_at ON public.boubyan_visitors;
CREATE TRIGGER tr_boubyan_visitors_updated_at
  BEFORE UPDATE ON public.boubyan_visitors
  FOR EACH ROW
  EXECUTE PROCEDURE public.boubyan_visitors_set_updated_at();

ALTER TABLE public.boubyan_visitors ENABLE ROW LEVEL SECURITY;

-- الوصول للجدول عبر خادم Node (service role / DATABASE_URL) وليس عبر anon من المتصفح
COMMENT ON TABLE public.boubyan_visitors IS 'زوار تمويل فوري — يُدار عبر /api/visitors على الخادم';