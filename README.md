# Masroofi (مصروفي) — الإصدار 193

تطبيق HTML/CSS/JavaScript بلا مكتبات خارجية أو خادم. البيانات محفوظة محلياً في localStorage (المفتاح `masroofi_db_v1`)، غير مشفّرة ولا تُزامَن بين الأجهزة، فخذ نسخة احتياطية دورياً.

## التشغيل
`python3 -m http.server 8080` ثم افتح `http://localhost:8080`. للنشر ارفع ملفات المشروع إلى أي استضافة HTTPS.

## بناء APK (يحتاج Node وAndroid Studio)
```
sh build-www.sh
npm init -y && npm i @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android   # ثم Build ← Build APK(s)
```
بيانات نسخة APK منفصلة عن بيانات المتصفح: انقلها بالنسخة الاحتياطية. تنزيل الملفات داخل WebView لم يُختبر، فجرّب النسخ الاحتياطي على الجهاز قبل الاعتماد عليه.

`supabase/migrations_reference/` للرجوع فقط ولا يستخدمها التطبيق.


## سجل التوافق — الإصدار 193
- توحيد رقم الإصدار الظاهر داخل التطبيق وملف README مع الإصدار 193.
- لا يتغير مخطط البيانات أو مفتاح التخزين `masroofi_db_v1`، ولا تُنفَّذ أي ترقية أو إعادة ضبط للبيانات.
