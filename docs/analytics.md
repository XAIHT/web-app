# Google Analytics on xaiht.org

The site measures visits with Google Analytics 4 (GA4) **only after a visitor accepts** the
cookie banner. Until a measurement ID is configured on the server, the site loads no Google
script, shows no banner and sets no analytics cookie.

## What you get

| Question | Where to look |
|---|---|
| Where visitors come from (countries, cities, websites, searches) | GA4 → Reports → User attributes / Acquisition |
| Which pages keep visitors longest | GA4 → Reports → Engagement → Pages and screens (average engagement time) |
| How many downloads were **tried** | GA4 event `download_click` |
| How many downloads were **completed** | `https://xaiht.org/stats` (administrators only), counted by GitHub |
| Every request to the site, by day, hour or minute, with IP addresses | `https://xaiht.org/visits` (owner only), read from the web server's log |
| How many people went to GitHub from the site | GA4 event `github_click` |
| Which language visitors use | GA4 parameter `site_language`, event `language_change` |
| Devices, browsers, screen sizes | GA4 → Reports → Tech |

### Events sent by the site

| Event | When | Parameters |
|---|---|---|
| `page_view` | Each page, once (switching language does not count as a new page) | `page_location`, `page_title`, `site_language` |
| `download_click` | A Tlamatini installer or source ZIP link, or a Tlachihuani download button | `product` (`tlamatini`/`tlachihuani`), `edition` (`en`/`es`/`companion`), `version`, `file_name`, `download_type` (`installer`/`source`/`release_page`), `link_url` |
| `github_click` | Any other link to github.com | `repository`, `link_kind` (`repository`/`releases`/`issues`/`docs`/`other`), `link_url` |
| `language_change` | The visitor switches English ↔ Spanish | `from_language`, `to_language` |

Query strings and fragments are removed from `link_url`. No name, email or sign-in identity is sent.

### Tried versus completed

- A **click** is a try. GA4 cannot see whether the file finished downloading, because GitHub
  serves the file, not xaiht.org.
- `/stats` shows GitHub's own download count for each release file. It counts downloads from
  anywhere (not only from the site), counts repeated downloads by the same person, cannot tell a
  finished download from a cancelled one, and does **not** count GitHub's automatic
  "Source code" archives.
- Ad blockers and visitors who decline hide some clicks from GA4, so GitHub's number can be
  higher than the clicks GA4 shows.

## Set it up (once)

1. Go to <https://analytics.google.com> and create an account **XAIHT** and a property
   **xaiht.org** (time zone and currency of your choice).
2. Add a **Web** data stream for `https://xaiht.org`. Copy its **Measurement ID** (`G-…`).
3. In the stream, open **Enhanced measurement** and turn **off** "Page changes based on browser
   history events". The site sends its own page views; leaving this on counts some pages twice.
   Keep "Outbound clicks" and "File downloads" on or off as you like: the site's own
   `download_click` and `github_click` events do not depend on them.
4. Admin → **Data retention**: choose 14 months (the privacy notice says "at most 14 months").
5. Admin → **Data collection**: leave Google signals **off**.
6. Admin → **Custom definitions** → create event-scoped dimensions for `product`, `edition`,
   `version`, `download_type`, `link_kind`, `repository` and `site_language`, so they appear in
   reports.
7. Admin → **Events** → mark `download_click` as a **key event** if you want it highlighted.
8. Put the ID on the server:
   - Local: `GA_MEASUREMENT_ID=G-…` in `.env`.
   - Production: add `GA_MEASUREMENT_ID=G-…` to `scripts/.deploy-secrets.env` and run
     `scripts/vm-update-env.sh` as described at the top of that script, then restart the
     container. No rebuild is needed: the site reads the ID when it starts.
9. Optional: a read-only GitHub token in `GITHUB_TOKEN` for `/stats`. Without it GitHub allows
   60 requests per hour per server address; the counts are cached for 15 minutes, so the page
   works without one.

Reports fill in after 24–48 hours. GA4 → Reports → **Realtime** shows visits within a minute,
which is the quickest way to confirm the setup.

## Owner page `/visits`

`https://xaiht.org/visits` shows every request the web server received, counted by day (and by
hour, 15 minutes or minute inside one day), the last 60 minutes, and what Google Analytics
reports. Only the account whose Google `sub` equals `OWNER_GOOGLE_SUB` can read it: the three
procedures behind it answer `UNAUTHORIZED` without a session and `FORBIDDEN` for every other
account, administrators included.

The site menu shows a **Visits** link to that account only. `auth.me` answers `isOwner`, decided
by `isSiteOwner` in `api/middleware.ts` (the same test the three procedures use), and
`src/components/Navigation.tsx` draws the link only when it is true.

| Data on the page | Where it is taken from |
|---|---|
| Requests, IP addresses, paths, status codes, bytes, referrers, user agents | nginx access log, `/var/log/nginx/access.log*` on the server (14 days), read by `api/lib/access-log.ts` |
| "Right now" | The same log, last 60 minutes |
| Google Analytics, last 30 minutes | Data API `properties/<id>:runRealtimeReport` |
| Google Analytics, days | Data API `properties/<id>:runReport` |

The log counts every request, also from visitors who declined analytics, robots and scanners.
Google Analytics counts only browsers that accepted the banner and never gives IP addresses,
so the two totals differ. Days are counted in the `America/Mexico_City` time zone.

Setup on the server:

1. The container reads the log through a read-only mount, `-v /var/log/nginx:/var/log/nginx:ro`
   in `xaiht-app.service` (written by `scripts/vm-setup.sh`). `ACCESS_LOG_DIR` names another
   folder when needed.
2. For the Google sections: enable the **Google Analytics Data API** in the Google Cloud
   project, create a service account with a JSON key, and add its address as **Viewer** in
   GA4 → Admin → Property access management. Put the numeric property ID in `GA_PROPERTY_ID`
   and the key, as one line of base64, in `GA_SERVICE_ACCOUNT_KEY_B64` (`/etc/xaiht/app.env`).
   Without them the page still shows the server log and says what is missing.

## Privacy behaviour

- Banner in English and Spanish, with **Accept** and **Decline** of equal weight and a link to the
  privacy notice. Nothing is loaded before Accept.
- The choice is kept in the browser (`localStorage` key `xaiht-analytics-consent`) and asked
  again after 13 months.
- **Cookie settings** in the footer reopens the choice. Declining after accepting stops
  measurement and deletes the `_ga` cookies.
- A browser that sends **Global Privacy Control** is treated as having declined; no banner is
  shown.
- Advertising storage, ad personalisation and Google signals are always off.

## Code

| File | Role |
|---|---|
| `contracts/analytics.ts` | Measurement-ID format, shared by server and browser |
| `api/analytics-router.ts` | `analytics.config` (public) and `analytics.downloads` (administrators) |
| `api/lib/github-downloads.ts` | Reads GitHub release download counts, with a 15-minute cache |
| `src/lib/analytics.ts` | Consent, gtag loading, page views and link classification |
| `src/components/AnalyticsConsent.tsx` | Banner, privacy notice, page and click tracking |
| `src/i18n/analytics.ts` | English and Spanish texts |
| `src/pages/DownloadStats.tsx` | `/stats` page |
| `api/lib/access-log.ts` | Reads and counts the nginx access log for `/visits` |
| `api/lib/ga-data.ts` | Google Analytics Data API client (service account, `runReport`, `runRealtimeReport`) |
| `api/middleware.ts` | `ownerQuery`: only the `OWNER_GOOGLE_SUB` account passes |
| `src/lib/visits.ts` | Counting by period, filters and CSV export for `/visits` |
| `src/i18n/visits.ts` | English and Spanish texts of `/visits` |
| `src/pages/Visits.tsx`, `src/components/VisitsGoogle.tsx` | `/visits` page |
