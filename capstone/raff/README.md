# رفّ: متجر كتب صغير

الحل المرجعي لمشروع التخرج في الأكاديمية. واجهة REST بـ Go، وقاعدة PostgreSQL، وأداة استيراد بـ Rust،
ومساعد يجيب من الفهرس، وتدفق توريد ينتظر موافقة إنسان.
الشرح مرحلة بعد مرحلة: <https://almarzouk.github.io/Learn-go/capstone/solution/index.html>

## التشغيل

تحتاج Docker و make فقط.

1. `cp .env.example .env` ثم غيّر كلمة السر فيه.
2. `make up`
3. `make seed`
4. `curl 'http://localhost:8080/books?limit=3'`

لتجربة الطلبات أنشئ رمزاً، ويُعرض مرة واحدة:

```sh
docker compose run --rm api token lina@shop.example customer
docker compose run --rm api token sana@shop.example admin
```

| العنوان | ماذا تجد |
|---|---|
| <http://localhost:8080> | الواجهة، وعقدها في `openapi.yaml` |
| <http://localhost:3000> | لوحة المراقبة |
| <http://localhost:9090/alerts> | التنبيهات |
| <http://localhost:8025> | الرسائل التي أرسلها عامل التوريد |

## التطوير

تحتاج أيضاً Go و Rust و make.

- `make db check`: التنسيق والفحص وكل الاختبارات على قاعدة حقيقية.
- `make bench`: قياس طريقتي إكمال العناوين.
- `make backup-check`: نسخة احتياطية تُستعاد وتُقارن.
- `make eval`: عشرون سؤالاً للمساعد. يحتاج خادم نموذج يفهم `/v1/chat/completions` على `MODEL_URL`.
- `cd importer && DATABASE_URL=... cargo run --release -- catalogue.csv refused.csv`: استيراد فهرس.

## أين تجد ماذا

```
api/                 برنامج واحد: serve و worker و migrate و seed و token و eval
  migrations/        ترحيلات مرقمة، تُبنى داخل البرنامج
  internal/shop/     قواعد المتجر وكل جمل SQL
  internal/web/      المسارات والجلسات والأخطاء والحدود والمقاييس
  internal/assistant/ المساعد وأداتاه
  internal/suggest/  شجرة البادئات التي قسناها ولم نخترها
importer/            أداة الاستيراد
eval/                الأسئلة المرجعية
ops/                 إعداد Prometheus و Grafana
docs/                الحمل، والبحث، وخطوات العطل
```

## ما لا يفعله

- لا يوجد دفع ولا تسجيل دخول. الرموز يصنعها المشرف بالأمر `token`.
- **خلف وكيل عكسي** يرى البرنامج عنوان الوكيل لكل الزوار، فيصير حد الطلبات واحداً للجميع.
  ضع الحد في الوكيل نفسه، وارفع `LIMIT_PER_SECOND` هنا.
- حد الطلبات في ذاكرة البرنامج. إن شغّلت نسختين فلكل نسخة عدّادها.
