# Video factory — كامبا ومجدى

Short 20–30 s motion-graphics videos (1080×1920) made with code, for 10 pages.

- `styles/*.json` — fixed style per page: colors, fonts, voice, sound effects, rules.
- `jobs/<id>.json` — what مجدى writes for each video: style + scenes (`text` on screen, `say` voice-over, `icon`, optional `sfx`, `highlight`).
- `src/` — Remotion video template (`Icons.tsx` has the drawn icons).
- `public/sfx/` — 34 sound effects, generated with ffmpeg (`scripts/make-sfx.sh`), no license needed.
- `public/fonts/` — Arabic fonts from Google Fonts (SIL Open Font License).
- `.github/workflows/render.yml` — pushing a new job file renders it: voice from Google AI Studio (secret `CLAUDE_API_KEY`), then Remotion → MP4 as a temporary download (7 days).

| style | page | handle |
|---|---|---|
| deen | زاد | @zad.daily |
| sahaba | صُحبة | @so7ba.stories |
| anbiya | أحسن القصص | @a7san.alqasas |
| ijaz | سَنُريهم | @sanurihim |
| house | راجل البيت | @ragel.elbeit |
| diy | اعملها بإيدك | @e3melha.be.edak |
| car | اعرف عربيتك | @e3raf.3arabeytak |
| howitworks | جوّاها إيه؟ | @gowaha.eh |
| cosmos | الكوزمولوجى | @elcosmology.ar |
| architecture | ابنيها إزاي؟ | @ebneha.ezay |
