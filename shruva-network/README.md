# 🐹 Shruva Network

> لعبة تعدين مع رفيقك الهامستر المحقق — كل 4 ساعات، أطعم Shru وابدأ التعدين!

<div dir="rtl">

## 🌟 نظرة عامة

**Shruva Network** هي لعبة ويب تفاعلية مبنية على **Telegram Mini App**، حيث تمتلك مخلوقًا افتراضيًا (شخصية هامستر محقق يُدعى **Shru**) وتقوم بإطعامه كل 4 ساعات لبدء التعدين وجمع العملات والجواهر.

### 🎮 آلية اللعب

1. **🍽️ الإطعام**: أطعم Shru كل 4 ساعات لبدء التعدين
2. **⛏️ التعدين**: المخلوق يعمل لمدة 4 ساعات ويجمع العملات والجواهر
3. **😠 الجوع**: إذا لم تطعم Shru لمدة 4 ساعات، يصبح جائعًا ويتوقف التعدين
4. **📦 الصناديق**: اشترِ صناديق من المتجر وافتحها للحصول على جوائز
5. **🏅 الباجات**: الباجات تزيد سرعة التعدين بنسب مئوية
6. **👥 الإحالات**: ادعُ أصدقاءك لزيادة مضاعف أرباحك
7. **🎁 الأحداث**: جمع المعززات للحصول على مفاتيح نادرة
8. **💎 الإيردروب**: توزيع مجاني للرموز (مطلوب 3 إحالات)

---

## 🏗️ الهيكل التقني

### التقنيات المستخدمة

| الطبقة | التقنية |
|--------|---------|
| الواجهة الأمامية | React 18 + Vite + TailwindCSS 3 |
| التوجيه | React Router v6 |
| الواجهة الخلفية | Express.js (Node.js) |
| قاعدة البيانات | SQLite (better-sqlite3) |
| بوت تلغرام | Telegraf.js |
| التصميم | قوطي داكن (Dark Gothic) |

### هيكل الملفات

```
shruva-network/
├── backend/
│   ├── src/
│   │   ├── index.js          # خادم Express + API endpoints
│   │   ├── db.js             # قاعدة البيانات SQLite
│   │   └── telegramBot.js    # بوت تلغرام
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # المكون الرئيسي مع التوجيه والسياق
│   │   ├── main.jsx          # نقطة الدخول
│   │   ├── api.js            # دوال API المساعدة
│   │   ├── index.css         # التصميم القوطي الداكن الكامل
│   │   ├── components/
│   │   │   ├── BottomNav.jsx # شريط التنقل السفلي
│   │   │   └── Creature.jsx  # شخصية الهامستر المحقق (CSS Art)
│   │   └── pages/
│   │       ├── Home.jsx      # الرئيسية — التعدين والمخلوق
│   │       ├── Shop.jsx      # المتجر — شراء الصناديق
│   │       ├── Inventory.jsx # المخزون — الصناديق والباجات
│   │       ├── Events.jsx    # الأحداث — مسار المعززات
│   │       ├── Friends.jsx   # الأصدقاء — الإحالات
│   │       └── Airdrop.jsx   # الإيردروب — التوزيع المجاني
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── package.json              # السكريبتات الرئيسية
└── README.md
```

---

## 🚀 التثبيت والتشغيل

### المتطلبات

- Node.js 18+
- npm 9+

### 1. تثبيت الاعتماديات

```bash
cd shruva-network
npm install
cd backend && npm install && cd ../frontend && npm install && cd ..
```

### 2. إعداد متغيرات البيئة

```bash
cp backend/.env.example backend/.env
```

ثم عدّل `backend/.env` وأضف توكن بوت تلغرام الخاص بك:

```env
BOT_TOKEN=توكن_البوت_من_BotFather
```

### 3. تشغيل المشروع

#### تطوير (الواجهة + الخلفية معًا):

```bash
npm run dev
```

#### أو كل على حدة:

```bash
# الخلفية
npm run dev:backend

# الواجهة
npm run dev:frontend
```

#### إنتاج:

```bash
npm run build
npm start
```

---

## 📡 API Endpoints

| المسار | الطريقة | الوصف |
|--------|---------|-------|
| `/api/health` | GET | التحقق من صحة الخادم |
| `/api/register` | POST | إنشاء مستخدم جديد |
| `/api/status/:telegramId` | GET | حالة اللاعب والتعدين |
| `/api/feed` | POST | إطعام المخلوق وبدء التعدين |
| `/api/collect` | POST | تحصيل مكافآت التعدين |
| `/api/buy-box` | POST | شراء صندوق من المتجر |
| `/api/open-box` | POST | فتح صندوق |
| `/api/inventory/:telegramId` | GET | عرض المخزون |
| `/api/equip-badge` | POST | تجهيز باجة |
| `/api/claim-referral` | POST | استلام مكافأة الإحالة |
| `/api/leaderboard` | GET | قائمة المتصدرين |
| `/api/event-boost` | POST | جمع معزز حدث |
| `/api/claim-airdrop` | POST | استلام الإيردروب |

---

## 🤖 أوامر بوت تلغرام

| الأمر | الوصف |
|-------|-------|
| `/start` | ترحيب وربط الحساب |
| `/feed` | إطعام المخلوق |
| `/status` | حالة المخلوق والإحصائيات |
| `/profile` | عرض ملف المحقق |
| `/referral` | رابط الإحالة والمكافآت |
| `/shop` | عرض المتجر |
| `/inventory` | المخزون |

---

## 🎨 التصميم القوطي الداكن

- الخلفية: أسود داكن (`#0c0a0f`) مع تدرجات أرجوانية خفيفة
- الكروت: شبه شفافة مع تأثير الزجاج (`backdrop-blur`)
- الألوان الرئيسية: ذهبي (`#d4a84b`) وأرجواني (`#7c3aed`)
- الخطوط: Playfair Display (serif) للعناوين، JetBrains Mono للرموز
- تأثيرات: توهج ناعم، ظلال عميقة، حركات CSS سلسة

---

## 🌐 النشر

### Netlify / Vercel

1. ابنِ الواجهة الأمامية: `cd frontend && npm run build`
2. ارفع مجلد `frontend/dist` إلى Netlify/Vercel
3. انشر الخلفية على Render/Railway مع متغيرات البيئة

ملاحظة: في الإنتاج، غيّر `FRONTEND_URL` في `backend/.env` إلى رابط النشر المباشر.

---

## 📜 الترخيص

MIT — مشروع مفتوح المصدر

---

## 👤 صنع بـ ❤️

**@Loidho** — فكرة وتطوير بواسطة حسين وبمساعدة ظِلّ (Dhill)

</div>