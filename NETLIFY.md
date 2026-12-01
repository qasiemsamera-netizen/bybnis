# نشر على Netlify (بدون نوم Render)

## ⚠️ Netlify Drop لا يكفي
[app.netlify.com/drop](https://app.netlify.com/drop) يرفع **ملفات ثابتة فقط** (HTML/CSS/JS).
**النماذج ولوحة التحكم لن تحفظ بيانات** إذا استخدمت Drop بدون ربط Git.

للموقع **الكامل** (واجهة + API + Supabase) استخدم **ربط GitHub** كما بالأسفل.

---

## الخطوات (موصى به)

### 1) Netlify + GitHub
1. [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project**
2. اختر **GitHub** → مستودع **`wicho`** (أو `mo7aldrabsah-coder/wicho`)
3. إعدادات البناء (تُقرأ من `netlify.toml` تلقائياً):
   - Build: `npm run build`
   - Publish: `dist`
   - Functions: `netlify/functions`

### 2) متغيرات البيئة
**Site settings** → **Environment variables**:

| KEY | القيمة |
|-----|--------|
| `DATABASE_URL` | رابط **Supabase pooler** (منفذ **6543**) |
| `ADMIN_PASSWORD` | كلمة قوية تختارها أنت (لا تضعها في ملفات المشروع) |

### 3) نشر
**Deploy site** — بعد الدقيقة افتح الرابط.

### 4) تأكد
- `https://اسمك.netlify.app/healthz`
- `https://اسمك.netlify.app/manage-hub`

---

## لماذا Netlify أفضل من Render المجاني هنا؟
- المواقع الثابتة + Functions على Netlify **لا تنطفئ** مثل spin-down على Render.
- طبقة API تعمل كـ **Serverless Functions** بدل خادم Node دائم.

---

## تطوير محلي
```bash
npm run build
npx netlify dev
```
(يتطلب تثبيت Netlify CLI وملف `.env` بنفس المتغيرات)