# הסרטון הדוקומנטרי – מדריך מלא

תוכן:
1. מבנה תיקיית העבודה
2. תסריט וקריינות
3. תמונות, קליפים וניגון
4. המנוע (`assets/engine/film.js`) – איך בונים סרט לשיחה חדשה
5. רינדור ומיקס
6. מלכודות שכבר נפלנו בהן
7. בדיקות לפני מסירה

---

## 1. מבנה תיקיית העבודה
```
work/
  film.html, film.js          ← מועתקים מ-assets/engine ומותאמים לשיחה
  render.py, rangeserver.py   ← מ-scripts/
  fonts/                      ← woff2 מ-@fontsource (ראה למטה)
  img/                        ← תמונות מעובדות (rebbe_a.jpg, alter_a.jpg, s_*.jpg ...)
  clips/                      ← קליפים מקודדים all-intra, בלי שמע
  video/script.json, timeline.json, narration.wav
  versions/                   ← גלריית 5 הסגנונות
  seg/, out/                  ← רינדור
```
גופנים (curl מ-`https://cdn.jsdelivr.net/npm/@fontsource/<font>/files/<file>`):
- Rubik: `rubik-hebrew-{300,400,500,600,700}-normal.woff2` ו-`rubik-latin-700-normal.woff2`.
- Frank Ruhl Libre: `frank-ruhl-libre-hebrew-{500,700,900}-normal.woff2`.
- David Libre: `david-libre-hebrew-{400,700}-normal.woff2`.
- Bellefair: `bellefair-hebrew-400-normal.woff2`.
- Noto Rashi Hebrew: `noto-rashi-hebrew-hebrew-400-normal.woff2`.

## 2. תסריט וקריינות
- `script.json` = `[{"id": "prison", "s": [{"say": "...", "show": "..."}]}]`. משפט אחד לכל `s`, וכ-10 עד 14 סצנות לפי סעיפי השיחה.
- ב-`say` (מה שהקריין אומר):
  - בלי ניקוד, חוץ ממילים שהקריין טועה בהן: לִכְשֶׁתֵּצֵא, תֹּאמַר, אַדְּרַבָּה, ״עֵת לַעֲשׂוֹת לַשֵּׁם״.
  - כתיב מלא (דווקא, מצווה, שנייה).
  - ״השם״ ולא ״ה׳״.
  - ראשי תיבות מוכרים כמו שהם: אדמו״ר, הרמב״ם, חב״ד.
  - ״יוד טית כסלו״ במקום י״ט.
- ב-`show` (כתוביות): ״ה׳״, ״י״ט כסלו״ וכתיב רגיל.
- **vidIQ:**
  1. `vidiq_balance`. המחיר הוא 28 קרדיטים לכל 1000 תווים; שיחה טיפוסית (כ-2,500 תווים) עולה 84.
  2. `vidiq_voiceover_generate(voiceId="l7Q9rbdCC6j3J5dNlOOg", scriptLines=[...])`, עד 50 שורות.
  3. `vidiq_job_poll` עד `completed`.
  4. `curl` לכל `lines[i].audioUrl` (assets.vidiq.com) אל `l00.mp3`, `l01.mp3` וכן הלאה.
  5. `python3 scripts/tl_lines.py video/script.json el video` מוציא `narration.wav` ו-`timeline.json`. הרווחים: 0.8 שניות לפני סצנה, 0.45 בין משפטים, 1.0 אחרי סצנה.
- חלופות: ElevenLabs MCP (דורש התחברות), או edge-tts `he-IL-AvriNeural` (רובוטי – רק אם אין ברירה, ואומרים למשתמש).

## 3. תמונות, קליפים וניגון
**תמונות (ויקישיתוף):**
- `python3 scripts/stock_search.py '["query1","query2"]' stock/sheet.jpg 0` יוצר גיליון מגע ממוספר ו-`.json` עם כותרת, רישיון ו-URL.
- מורידים גרסת `iiurlwidth=2400` דרך ה-API.
- שולחים User-Agent גנרי, ובלי פרטים אישיים.
- רבי: **רק כשהשיחה עוסקת בהם או כשמבקשים** (כלל 3 ב-SKILL.md). אם אין רביים בסרט, מוחקים מהסצנות את `soft`/`oval`/`figure` שלהם ואת ביטי ה-`photo`/`name`.
  - הרבי: `File:Menachem Mendel Schneerson.jpg` (CC BY-SA). חותכים את האנשים בשוליים.
  - אדמו״ר הזקן: `File:Schneur Zalman of Liadi.jpg` (תחריט, נחלת הכלל) ו-`File:Shneur Zalman of Liadi2.jpg` (צבע, קטן – מגדילים פי 3 ומחדדים).
  - שער התניא: `File:Faid1.jpg`.
- ספרים: `File:View into a Talmud page.jpg` (דף גמרא בתקריב) ו-`File:תלמוד בבלי.png` (ש״ס על רקע שחור). לא משתמשים ב״Old book bindings״ וכדומה, כי הם נראים נוצריים.
- כתר בלי צלב: `File:Imperial Empress Crown 2.png` (כתר פרח פהלווי – אזמרגדים ופנינים). מרכיבים אותו על רקע כהה עם מסכה אליפטית רכה, ומוסיפים נצנוצים (`glints`).
- תא כלא אמיתי: `File:2019-08-01-3738-Peter & Paul prison cell.jpg`. זה **להמחשה** ולא התא שלו.
- תמיד שומרים `img_dl/credits_stock.tsv` עם כותרת, רישיון, יוצר ו-URL.

**קליפים (יוטיוב, Creative Commons בלבד):**
- חיפוש:
  ```
  yt-dlp --flat-playlist --playlist-end 6 --print "%(id)s | %(duration_string)s | %(title).70s" \
    "https://www.youtube.com/results?search_query=<q>&sp=EgIwAQ%253D%253D"
  ```
  הפרמטר `sp=EgIwAQ%253D%253D` הוא פילטר ה-CC.
- מאמתים: `--print "%(license)s %(height)s"` צריך להחזיר "Creative Commons Attribution license".
- מורידים וידאו בלבד: `-f "bv*[height<=1080][ext=mp4]/bv*[height<=1080]"`. אין בו ערוץ שמע; בודקים עם `ffprobe -select_streams a`.
- בודקים 3 פריימים מכל קליפ: סימני מים, טקסט, צלבים.
- מקודדים לכל קליפ קובץ `clips/<name>.mp4`:
  ```
  ffmpeg -ss A -t D -i raw.mp4 -an \
    -vf "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30[,eq=...]" \
    -c:v libx264 -preset faster -crf 24 -g 1 -keyint_min 1 -bf 0 -pix_fmt yuv420p -movflags +faststart \
    clips/<name>.mp4
  ```
  ה-all-intra (`-g 1`) מאפשר קפיצה מדויקת ומהירה לכל פריים (כ-9ms).
- קליפים שעבדו טוב:
  - נר על שחור: `i5BHn96-LQo`
  - טיפה בהילוך איטי: `mr9PfIi6Lew` (ההתזה היפה בשניות 20–30)
  - אבק בקרן אור: `53pxtV03a2U` (מצב screen מעל תמונות)
  - קרני שמש מעל ים: `GtZNoClfn2c` ו-`n6L0z5IxttI`
  - זריחה מעל ים: `ptlfUip2qqA` ו-`cN-4D5midGU`
  - נהר מהאוויר: `2BbX0Bo5a2g`
  - מעיין ביער: `O7xcS7EfJ8M`

**ניגון:**
1. מחפשים גרסאות פסנתר, כינור או צ׳לו.
2. מורידים 3–5 מועמדים: `yt-dlp -f bestaudio`.
3. מריצים `python3 scripts/niggun_noise.py *.webm` ובוחרים את ה-floor וה-hf_quiet הנמוכים, בלי שירה.
4. `yt-dlp -x --audio-format mp3 --audio-quality 0`.
5. אם הניגון ארוך מהסרטון, לא חותכים באמצע: מבצעים fade של 5.5 שניות בסוף. `MUSIC_TRIM` חותך את השקט בהתחלה.
- ל״פדה בשלום״ ההקלטה הנקייה ביותר הייתה של נתנאל לייפר (`tiT8wCmWe-8`). מעיפים 1.2 שניות שקט מההתחלה.

## 4. המנוע – איך בונים סרט לשיחה חדשה
`assets/engine/film.js` הוא סרט י״ט כסלו המלא. מעתיקים אותו ומשנים 6 דברים:
1. **רשימת תמונות** (`for (const n of [...]) IM[n] = ...`) ועיבודים (`P`, `PH = COVER(img, filter)`).
2. **קליפים** (`CLIPN`). כל קליפ נטען פעמיים (`VEL[k+0]`, `VEL[k+1]`), כדי שבמעבר בין סצנות סמוכות כל אחת תקבל אלמנט משלה (`S.i % 2`).
3. **סצנות** (`FN = [...]`): פונקציה לכל סצנה `(c, T, S)`. בתוכה:
   - `S.lt` – זמן מקומי בסצנה.
   - `S.st[j]` – תחילת משפט j.
   - `S.A(j, offset, dur)` – 0 עד 1 מתחילת משפט j.
   - `S.E(j, offset)` – הזמן שעבר מתחילת משפט j.
   - `S.i` – מספר הסצנה.

   כלים זמינים:
   - `kb(c, PH.x, alpha, zoom, fx, fy)` – תמונה עם Ken Burns.
   - `kbv(c, S, 'clip', alpha, zoom, fx, fy, filter)` – קליפ.
   - `vscreen(c, S, 'dust', a)` – שכבת קליפ במצב screen.
   - `soft(c, P.x, cx, cy, h, a, zoom)` – דיוקן עם קצוות רכים.
   - `oval(...)` – דיוקן במסגרת.
   - `shade(c, 'l'|'r'|'b'|'t'|'all', a, amt)`.
   - `rays`, `glowAt`, `bokeh`, `glints`.
   - `figure(c, k, x, y, h, a, T)` – צללית מוארת מאחור (0 = שטריימל, 1 = טלית על הראש).
   - `panel(c, src, x0, y0, w, h, reveal, a, ...)` – חלון תמונה או קליפ שנפתח.
   - `bars` – סורגים (לא חובה).

   הסצנות מציירות רק **תמונה**. הטקסט מגיע מ-`beats()`.
4. **`beats(i, S)`** – הטקסט של כל סצנה, כרשימת ״ביטים״ (פירוט ב-`text-styles.md`). כל השפות העיצוביות (5 הסגנונות) קוראות מאותה רשימה.
5. **`USE`** – לכל סצנה, אילו קליפים ומאיזה זמן: `{c:'drop', off:20.3, rate:.85, at: S => S.st[2]-1.5}`. בזמן מקומי `lt` הקליפ יהיה ב-`off + (lt-at)*rate`. כשמגיעים לסוף הקליפ, הוא מתנגן הלוך-חזור.
6. **קרדיטים:** ביט `credit` בסצנה האחרונה (שורת רישיונות, וקרדיט אישי רק אם המשתמש נותן שם – דרך `window.CREDIT`).

`renderAt(T)` הוא אסינכרוני ודטרמיניסטי:
1. מחפש לכל קליפ את הפריים הנכון ומחכה ל-`seeked`.
2. מצייר את הסצנה, ואת הסצנה השכנה במעבר (crossfade של 1 שנייה, עם הבזק אור).
3. מוסיף כתוביות, וינייט וגרעין.

הסגנון נבחר מ-`?s=N` ב-URL (ברירת מחדל 2).

## 5. רינדור ומיקס
- תמונות בודדות לבדיקה:
  ```
  PAGE="film.html?s=2" PREV=prev python3 render.py stills 6,20,35,...
  ```
  אחר כך מחברים לגיליון ומסתכלים.
- סרט מלא:
  ```
  STYLE=2 MUSIC=video/niggun.mp3 MUSIC_TRIM=1.2 OUT=out/film.mp4 ./render_mux.sh
  ```
  - שלושה Workers, כל אחד בקצב 6–10 fps. סרט של 4 דקות לוקח כ-6 דקות, ועוד כ-2.5 דקות לקידוד.
  - המיקס: הקול מנורמל ל-`loudnorm -16`, והניגון ל-`-25`. הניגון עובר `sidechaincompress` לפי הקול, יורד כשהקריין מדבר ועולה בהפסקות.
  - הקידוד: crf 20, AAC 192k ו-faststart; יוצא בערך 140–180MB.
- טיימר בדפדפן: `python3 timer_server.py 8765 .` ואז `open http://127.0.0.1:8765`.

## 6. מלכודות שכבר נפלנו בהן
- **השרת חייב לתמוך ב-Range** (`rangeserver.py`). `http.server` הרגיל לא תומך, ואז הקליפים ״תקועים״ על הפריים הראשון בלי שום שגיאה.
- **השרת חייב להיות multi-threaded.** `TCPServer` רגיל נתקע כשיש 18 אלמנטי video פתוחים.
- Playwright Chromium מנגן H.264 (נבדק).
- ב-zsh, `"$VAR[x]"` מתפרש כאינדקס של מערך. לכן כותבים `"${VAR}[x]"`. גם `for x in $list` לא מפצל מחרוזת – משתמשים ב-`while read` או `${=var}`.
- ב-ffmpeg concat, הנתיבים ב-list.txt הם יחסית לקובץ ה-list עצמו.
- טקסט עברי בקנבס:
  - `direction='rtl'` ו-`textAlign='right'`.
  - פיסוק שנדבק למילה מודגשת (״*…*?״) מטופל ב-`rich()`, שמדביק חלקים בלי רווח.
  - טוענים גופנים עם `document.fonts.load` לפני שמציירים.
- `ctx.filter = 'blur()'` על כל פריים עובד, אבל עולה בזמן. משתמשים בו רק בטקסט ובסצנה אחת או שתיים.
- תמונה ״רגילה״ על מסך מלא נראית כמו מצגת. מה שהופך אותה לקולנועית: Ken Burns איטי, צבע מעובד, הצללה בצד הטקסט, גרעין, וינייט, ושכבת אבק או אור.
- לפני שמוסיפים קליפ מוודאים שאין בו: סימני מים, כיתוב ״Free stock footage״, צלבים, או ספרים לא יהודיים.

## 7. בדיקות לפני מסירה
- `ffprobe`: 1920×1080, 30fps, האורך שווה ל-`timeline.total`.
- גיליון של 6–8 פריימים מכל חלקי הסרט, כדי לוודא שאין טקסט שנחתך או חופף.
- `volumedetect`: בהפסקה בין סצנות (רק ניגון) בערך ‎-22dB, ובדיבור בערך ‎-15dB.
- המשתמש לא תמיד יכול לשמוע מיד, לכן אומרים לו מה כדאי לבדוק באוזן: הגייה של שמות ומילים בארמית.
