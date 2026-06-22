# WebRTC Video Rooms (Group Video Chat)

تطبيق مكالمات فيديو جماعية باستخدام **WebRTC** مع خادم **Node.js + Express + Socket.IO** لإدارة الغرف والإشارات (Signaling).

## المزايا
- مكالمات فيديو وصوت جماعية داخل غرفة واحدة
- دردشة نصية داخل الغرفة
- مشاركة الشاشة
- نظام مضيف Host لإدارة الانضمام (قبول/رفض) وطرد المستخدمين

## المتطلبات
- Node.js (يفضل 18+)
- متصفح حديث (يدعم WebRTC)

## التشغيل محليًا
1) تثبيت التبعيات:
```bash
npm install
```

2) تشغيل الخادم (Development):
```bash
npm run dev
```

3) افتح التطبيق في المتصفح على:
- `http://localhost:5000`

## الهيكل
- `server/server.js`: خادم الإشارة + Socket.IO + تقديم ملفات العميل
- `server/rooms.js`: إدارة المستخدمين داخل الغرف (Host + Approved)
- `server/socketHandlers.js`: معالجات أحداث Socket.IO
- `client/`: واجهة المستخدم + منطق WebRTC (فيديو/صوت/مشاركة شاشة/دردشة)

## ملاحظات مهمة عن HTTPS
بعض ميزات WebRTC تتطلب HTTPS في الإنتاج. إذا كنت تستخدم HTTPS محليًا، اتبع تعليمات الأمان الموجودة في `TODO.md`.

## الترخيص
MIT

