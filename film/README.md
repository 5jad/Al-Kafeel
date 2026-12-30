# فيديو الستوري
من جذر المشروع، بعد بناء الموقع:
1. `bash film/b.sh`
2. شغّل `out/` على المنفذ 4173 و`film/build` على المنفذ 4180.
3. `node film/live.js` و`node film/desk.js 0 192`: تصوير الموقع للموبايل والحاسوب.
4. `node film/shoot.js <مجلد اللقطات> 0 948`
5. `python3 film/sound.py && python3 film/music.py` (تحتاج numpy وscipy وfluidsynth، وملفات العينات بـ `film/build/samples`، ومصادرها بأول `music.py`)
6. `bash film/enc.sh <مجلد اللقطات> film/build/mix.wav film/alkafeel-story.mp4`
