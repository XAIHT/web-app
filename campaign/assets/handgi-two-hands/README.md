# HandGI two-hand ad set · Tlachihuani 1.8.0

Static images that explain HandGI's two-hand capability, **Resize Window**,
released in Tlachihuani 1.8.0 (16 December 2026). English is in `en/` and
Spanish in `es/`, with the same file names in both.

| File | Size | Use |
| --- | --- | --- |
| `two-hands-hero-1920x1080.png` | 1920 × 1080 | Website hero, X or LinkedIn header, first slide |
| `two-hands-square-1080x1080.png` | 1080 × 1080 | Instagram, LinkedIn or Facebook post |
| `two-hands-story-1080x1920.png` | 1080 × 1920 | Stories, Reels, TikTok or Shorts cover |
| `two-hands-how-it-works-1920x1080.png` | 1920 × 1080 | The five moves of Resize Window |
| `two-hands-four-signs-1920x1080.png` | 1920 × 1080 | The four frame signs and the corner each one holds |

`contact-sheet.png` shows all ten at a glance.

## What they say

**Two hands. One window.** / **Dos manos. Una ventana.**

1. Frame two opposite corners: Front Left Hand Frame + Back Right Hand Frame.
2. Pull apart or closer to resize the window; move both hands together to move it.
3. Open a hand to let it go. The window stays where you leave it.

The four signs: Front Left Hand Frame holds the upper-left corner, Back Left
Hand Frame the lower-left, Front Right Hand Frame the upper-right and Back Right
Hand Frame the lower-right. Two opposite corners are locked: upper-left with
lower-right, or lower-left with upper-right. New users get Resize Window
switched on; the preset "Move and resize with both hands" starts Off.

## Sources

- **Portrait:** the AI-generated HandGI model in
  `assets/image-sources/tlachihuani/handgi-sign-open.png` and
  `handgi-sign-peace.png`. It is used unchanged: only scaled and cropped. No new
  or edited image of her is made. Every image that shows her says
  "AI-generated portrait." or "Retrato generado con IA."
- **Hands:** drawn from 21 joints, the way HandGI draws hands without showing
  the camera picture.
- **Facts:** Tlachihuani `docs/releases/v1.8.0.md` and `docs/handgi.md`. The
  line "Runs on your PC · Starts paused · Needs a camera" follows the site's
  HandGI privacy text.
- **Look:** XAIHT palette from `campaign/brand/brand_system.md`. Segoe UI
  Variable and Cascadia Mono stand in for the brand faces, which are not
  installed on this computer.

## Make them again

```sh
python make_two_hands_ads.py                              # both languages
python make_two_hands_ads.py --lang es --only hero,square  # just some
```

Needs Python with Pillow on Windows; the fonts come from `C:\Windows\Fonts`.

The hero, how-it-works and four-signs images of both languages also appear in
the `#two-hands` section of the website's Tlachihuani page. `npm run images:optimize`
converts them to `public/images/tlachihuani/two-hands/{en,es}/` as WebP. Run it
again after you regenerate these PNGs.
