# مكتبة المؤثرات والمكسر

- `lib/` : 35 ملف WAV (48kHz ستيريو) متولدين بالكود (synth.py). مفيش أي ملف مأخوذ من برّه.
- `event_map.json` : كل حدث في الفيديو -> الصوت المناسب + المستوى + التوقيت.
- `timeline_*.json` : مثال لجدول أحداث فيديو (t بالثواني).
- `mix.py` : بيحط المؤثرات على الفيديو من غير ما يلمس الصورة أو الصوت الأصلي.

## تشغيل
python3 mix.py video.mp4 timeline.json out.mp4 --sfx_db 8
(--stem لو عايز المؤثرات لوحدها، --sfx_db لرفع أو خفض كل المؤثرات)
المطلوب: Python 3 + numpy + scipy (للـsynth بس) + ffmpeg.

## إضافة أصوات حقيقية (Openverse)
openverse_fetch.py بيجيب أصوات CC0 (أو BY بـ--licenses cc0,by) من Freesound عبر Openverse من Openverse على جهازك بالفلاتر الآمنة ويكتب sources.csv.
