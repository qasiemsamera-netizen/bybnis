# ربط مشروعك على Supabase

مشروعك: `https://buguquseivfavcwmdoym.supabase.co`

## 1) إنشاء الجدول (مرة واحدة)

1. افتح [Supabase Dashboard](https://supabase.com/dashboard) → مشروعك.
2. **SQL Editor** → **New query**.
3. انسخ محتوى الملف  
   `supabase/migrations/20261127100000_boubyan_visitors_postgres.sql`  
   والصقه → **Run**.

## 2) ربط الخادم بقاعدة البيانات

1. **Project Settings** → **Database** → **Connection string**.
2. **مهم على Render:** اختر تبويب **Transaction pooler** (أو Session pooler) — **لا تستخدم** الرابط المباشر `db....supabase.co:5432` (غالباً يفشل مع ENETUNREACH).
3. انسخ **URI** واستبدل `[YOUR-PASSWORD]` بكلمة مرور القاعدة (`@` تصير `%40` في الرابط).
4. ضع الرابط في:
   - ملف `.env` محلياً كـ `DATABASE_URL=...`
   - **Render** → Environment → `DATABASE_URL`

مثال الشكل:

```text
postgresql://postgres.buguquseivfavcwmdoym:كلمة_المرور@aws-0-eu-central-1.pooler.supabase.com:6543/postgres
```

## 3) متغيرات أخرى

| المتغير | القيمة |
|---------|--------|
| `ADMIN_PASSWORD` | كلمة قوية للوحة `/manage-hub` |
| `DATABASE_URL` | رابط Postgres أعلاه |

**مفتاح anon** مضبوط في `src/lib/supabaseConfig.ts` للواجهة.

**لا تضف `service_role` في GitHub أو في كود الواجهة** — للخادم فقط إذا احتجته لاحقاً.

> إذا شاركت `service_role` علناً، من الأفضل: Dashboard → **Settings** → **API** → **Rotate keys**.

## 4) التحقق

```bash
npm ci
npm run build
set DATABASE_URL=...
set ADMIN_PASSWORD=...
npm start
```

افتح:

- `http://localhost:3000/` — جرّب النموذج
- `http://localhost:3000/healthz` — يجب `"databaseConfigured": true`
- `http://localhost:3000/manage-hub`

## 5) GitHub + Render

المستودع: [TAMIEL](https://github.com/mo7aldrabsah-coder/TAMIEL.git)

1. ارفع الكود إلى الفرع `main`.
2. [Render](https://dashboard.render.com) → **New** → **Blueprint** (أو Web Service) واربط الريبو.
3. أضف `DATABASE_URL` و `ADMIN_PASSWORD`.
4. Build: `npm ci && npm run build` — Start: `npm start`.

انظر أيضاً `DEPLOY.md`.