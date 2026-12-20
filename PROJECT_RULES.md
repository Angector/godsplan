# PROJECT RULES — کارگاه

> این فایل مرجع دائمی معماری و قواعد پروژه است.
> پس از هر تسک تأییدشده باید به‌روزرسانی شود.

## 1. معماری پروژه

- **Frontend-only** با HTML5 + CSS3 + Vanilla JS (ES Modules)
- بدون فریم‌ورک، بدون بیلد، بدون TypeScript، بدون Tailwind
- ورود از `index.html`؛ صفحات بعدی در `pages/*.html`
- ناوبری با لینک‌های معمولی HTML (بارگذاری کامل صفحه)
- هر صفحه منطق خودش را در `assets/js/pages/<page>.js` دارد
- کامپوننت‌های مشترک در `assets/js/components/`
- سرویس‌های داده در `assets/js/services/` (فعلاً mock، بعداً Supabase)

## 2. ساختار پوشه‌ها
PRODUCT-WORKSPACE/
├── index.html
├── pages/ # صفحات بعدی
├── assets/
│ ├── css/
│ │ ├── base.css # reset + variables + typography
│ │ ├── components.css # دکمه، فیلد، toast، ...
│ │ ├── auth.css # استایل صفحه احراز هویت
│ │ └── pages/ # استایل مخصوص صفحات
│ ├── js/
│ │ ├── app.js # بوت‌استرپ صفحه ورود
│ │ ├── config.js # تنظیمات مرکزی
│ │ ├── components/ # کامپوننت‌های مشترک
│ │ │ ├── video-background.js
│ │ │ ├── dev-panel.js
│ │ │ └── toast.js
│ │ ├── pages/ # منطق صفحات
│ │ │ └── auth.js
│ │ └── services/ # لایه سرویس (mock → later)
│ └── media/
│ ├── videos/ # ویدیوی پس‌زمینه دائمی
│ ├── images/ # تصاویر
│ ├── icons/ # آیکون‌ها
│ └── fonts/ # فونت‌های نیان
├── README.md
└── PROJECT_RULES.md


## 3. قواعد نام‌گذاری فایل‌ها

- فایل‌های HTML: `kebab-case.html`
- فایل‌های CSS: `kebab-case.css`
- فایل‌های JS: `kebab-case.js`
- کامپوننت‌ها: `assets/js/components/<name>.js`
- صفحات: `assets/js/pages/<name>.js`

## 4. کامپوننت‌های مشترک (تا این لحظه)

| نام | فایل | توضیح |
|---|---|---|
| Video Background | `components/video-background.js` | پس‌زمینه ویدیویی با fallback گرادیانی |
| Dev Panel | `components/dev-panel.js` | پنل تنظیمات پس‌زمینه (فقط dev) |
| Toast | `components/toast.js` | نوتیفیکیشن کوچک |

## 5. قواعد CSS

- تمام متغیرها در `:root` داخل `base.css`
- هرگز استایل اینلاین در HTML نوشته نشود
- استایل هر صفحه در فایل جدا (`pages/…`)
- کلاس‌ها به‌صورت `kebab-case` و با الگوی BEM سبک
- از Logical Properties (`margin-inline`, `padding-inline`) برای RTL استفاده شود
- `prefers-reduced-motion` رعایت شود

## 6. قواعد JavaScript

- فقط ES Modules (`import` / `export`)
- هیچ متغیر گلوبال در `window` تعریف نشود (به‌جز موارد ضروری)
- منطق مشترک در `components/` و منطق صفحه در `pages/`
- هیچ‌گاه رمز عبور در `localStorage` ذخیره نشود
- تعاملات دمو با `showToast` و پیام روشن «(نمایشی)» مشخص شوند

## 7. قواعد ناوبری

- بین صفحات: `<a href="pages/xxx.html">` (ناوبری معمولی)
- سوئیچ نماها داخل یک صفحه: با `data-view` و `hidden`
- بدون router، بدون SPA

## 8. قرارداد لایه سرویس (برنامه آینده)

```js
// services/auth-service.js (هنوز ساخته نشده)
export async function login(email, password) { ... }
export async function signup(payload) { ... }
export async function requestPasswordReset(email) { ... }