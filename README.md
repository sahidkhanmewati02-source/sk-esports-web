# SK ESPORTS Official Website

Mobile-first static website for SK ESPORTS BGMI tournaments.

## Files
- `index.html` — home page
- `updates.html` — announcements and future public results feed
- `wish.html` — personalised New Year 2027 greeting with share links
- `guide.html` — APK installation and tournament guide
- `assets/css/style.css` — responsive dark esports styling
- `assets/js/main.js` — mobile navigation and greeting interactions

## Publish with GitHub Pages
1. Open repository **Settings → Pages**.
2. Under Build and deployment, choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then Save.
4. Wait for GitHub Pages to publish the site.

## Safety notes
- The website currently contains no Firebase credentials and does not write to Firebase.
- Match results are intentionally not connected until public RTDB paths and safe fields are verified.
- Never publish UTRs, phone numbers, passwords, private wallet balances or other personal data.
- APK link currently points to the existing SK ESPORTS app releases page.
- Adsterra placement is only a placeholder comment; no ad scripts are loaded.

This repository is separate from the Flutter app repository.
