# نشر الموقع (بنك بوبيان — تمويل فوري)

## أيهما تختار؟

| المنصة | هل يصلح لهذا المشروع؟ |
|--------|------------------------|
| **Render** | نعم — موصى به. يشغّل `server.mjs` + الواجهة + `/api/visitors`. |
| **Netlify** | لا يكفي وحده — ينشر ملفات `dist` فقط بدون خادم Node، فالنماذج ولوحة التحكم لن تحفظ البيانات. |

---

## 1) قاعدة البيانات

### Supabase (موصى به)

اتبع **`SUPABASE-SETUP.md`**: نفّذ SQL في الـ Editor، ثم ضع `DATABASE_URL` بصيغة `postgresql://...`.

### MySQL (اختياري / قديم)

الخادم يدعم أيضاً `mysql://...` — ملفات الترحيل في `supabase/migrations/*mysql*.sql`.

---

## 2) النشر على Render (خطوة بخطوة)

### أ) رفع الكود على Git

يجب أن يكون المشروع على **GitHub** أو **GitLab** أو **Bitbucket** (Lovable يدعم الدفع لريبو مربوط).

### ب) إنشاء الخدمة

**طريقة Blueprint (أسهل):**

1. [Render Dashboard](https://dashboard.render.com) → **New** → **Blueprint**.
2. اربط المستودع واختر الفرع `main`.
3. Render يقرأ `render.yaml` من جذر المشروع.
4. عند الإنشاء أدخل المتغيرات السرية:
   - `DATABASE_URL` — رابط MySQL أعلاه
   - `ADMIN_PASSWORD` — كلمة قوية للوحة التحكم

**أو يدوياً (Web Service):**

| الحقل | القيمة |
|--------|--------|
| Runtime | Node |
| Build Command | `npm ci && npm run build` |
| Start Command | `npm start` |
| Health Check Path | `/healthz` |

### ج) متغيرات البيئة

| المتغير | مطلوب | الوصف |
|---------|--------|--------|
| `DATABASE_URL` | نعم | MySQL connection string |
| `ADMIN_PASSWORD` | نعم | دخول لوحة `/manage-hub` |
| `PORT` | لا | Render يضبطه تلقائياً |

### د) بعد النشر

- الموقع: `https://اسم-الخدمة.onrender.com`
- لوحة التحكم: `https://اسم-الخدمة.onrender.com/manage-hub`
- فحص الجاهزية: `https://اسم-الخدمة.onrender.com/healthz` → يجب أن يظهر `"databaseConfigured": true`

> على الخطة المجانية قد يتأخر أول طلب بعد 15 دقيقة خمول (spin-down).

---

## 3) بديل: Docker على Render أو أي VPS

```bash
docker build -t boubyan .
docker run -p 3000:3000 -e DATABASE_URL="..." -e ADMIN_PASSWORD="..." boubyan
```

---

## 4) Netlify (واجهة فقط — غير مكتمل)

`netlify.toml` موجود لبناء `dist` فقط. **لا تستخدمه** إلا إذا وفّرت خادم API آخر وتعدّل الواجهة لتتصل به. للاستخدام الحالي اختر **Render**.

---

## 5) استكشاف الأخطاء

| العرض | السبب المحتمل |
|--------|----------------|
| النموذج لا يحفظ | `DATABASE_URL` غير مضبوط أو الجدول غير مرحّل |
| لوحة التحكم فارغة / 401 | `ADMIN_PASSWORD` غير مضبوط على Render أو كلمة خاطئة في المتصفح |
| `databaseConfigured: false` في `/healthz` | لا يوجد `DATABASE_URL` صالح |