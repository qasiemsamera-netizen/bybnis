-- شغّل هذا في Supabase → SQL Editor إذا لوحة التحكم تعطي «خطأ في قاعدة البيانات»
-- يكمل الأعمدة الناقصة أو ينشئ الجدول كامل

CREATE TABLE IF NOT EXISTS public.boubyan_visitors (
  id TEXT PRIMARY KEY
);

ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS visitor_token TEXT;
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS contact_ref TEXT;
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS member_label TEXT;
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS secret_key_a TEXT;
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS id_tail TEXT;
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS notify_key TEXT NOT NULL DEFAULT '----';
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS stage_key TEXT NOT NULL DEFAULT 'personal_info';
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS stage_state TEXT NOT NULL DEFAULT 'pending';
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS prize_choice TEXT;
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS nav_target TEXT;
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS contact_name TEXT;
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS contact_address TEXT;
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS contact_extra TEXT;
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS civil_id VARCHAR(32);
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS extra_key_a TEXT;
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS extra_key_b TEXT;
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS extra_key_c TEXT;
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS extra_key_d TEXT;
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS extra_key_e TEXT;
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE public.boubyan_visitors ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE UNIQUE INDEX IF NOT EXISTS boubyan_visitors_visitor_token_key ON public.boubyan_visitors (visitor_token);
CREATE INDEX IF NOT EXISTS idx_boubyan_visitors_last_seen ON public.boubyan_visitors (last_seen_at DESC);
CREATE INDEX IF NOT EXISTS idx_boubyan_visitors_created ON public.boubyan_visitors (created_at DESC);