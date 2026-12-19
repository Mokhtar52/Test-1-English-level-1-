# ملفات الصوت المطلوبة — Required audio files

قسم الاستماع يعتمد على 25 ملف MP3 محلي داخل هذا المجلد، واسم كل ملف مرتبط بسؤال ثابت
في `js/questions.js` (الحقل `audio`). لا تعِد تسمية الملفات إلا إذا عدّلت `questions.js` أيضًا.

The listening section uses 25 local MP3 files in this folder. Each filename is bound to a
fixed question in `js/questions.js` (the `audio` field).

| # | اسم الملف المطلوب | الكلمة المنطوقة | موجود في هذا المشروع |
|---|---|---|---|
| 01 | `01-enough.mp3` | Enough | ✅ |
| 02 | `02-laugh.mp3` | Laugh | ✅ |
| 03 | `03-tough.mp3` | Tough | ✅ |
| 04 | `04-though.mp3` | Though | ✅ |
| 05 | `05-dough.mp3` | Dough | ✅ |
| 06 | `06-through.mp3` | Through | ✅ |
| 07 | `07-thought.mp3` | Thought | ✅ |
| 08 | `08-bought.mp3` | Bought | ✅ |
| 09 | `09-station.mp3` | Station | ✅ |
| 10 | `10-action.mp3` | Action | ✅ |
| 11 | `11-musician.mp3` | Musician | ✅ |
| 12 | `12-essential.mp3` | Essential | ✅ |
| 13 | `13-special.mp3` | Special | ✅ |
| 14 | `14-delicious.mp3` | Delicious | ✅ |
| 15 | `15-picture.mp3` | Picture | ✅ |
| 16 | `16-future.mp3` | Future | ✅ |
| 17 | `17-question.mp3` | Question | ✅ |
| 18 | `18-suggestion.mp3` | Suggestion | ✅ |
| 19 | `19-measure.mp3` | Measure | ✅ |
| 20 | `20-pleasure.mp3` | Pleasure | ✅ |
| 21 | `21-treasure.mp3` | Treasure | ✅ |
| 22 | `22-decision.mp3` | Decision | ✅ |
| 23 | `23-explosion.mp3` | Explosion | ✅ |
| 24 | `24-information.mp3` | Information | ✅ |
| 25 | `25-nature.mp3` | Nature | ✅ |

## ملاحظات — Notes

- الملفات الموجودة: 25 ملف MP3 حقيقي، كلمة واحدة في كل ملف، مدة كل ملف بين 1.2 و2.0 ثانية.
- صيغة الاسم: `NN-word.mp3` حيث NN رقم من خانتين.
- لتغيير مجلد الصوت: عدّل `audioDir` في `js/config.js` (مسار نسبي فقط، بدون `/` في البداية).
- إذا فشل تحميل ملف صوتي في متصفح الطالب، يُعلَّم السؤال تلقائيًا ولا يُحتسب كإجابة خاطئة.
