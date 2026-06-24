# Monetization Guide — Aurum Coin Toss

Two revenue paths are pre-wired. Both are free for users; you earn from ads.

---

## 1) Web — Google AdSense (everyone with a link)

The web app already includes the AdSense loader and one responsive banner slot.

### Setup

1. Buy/own a domain and deploy the `coin-toss/` folder to it (Netlify, Vercel, GitHub Pages, Cloudflare Pages — all free).
2. Go to <https://adsense.google.com> → **Sign up** → add your site → wait for approval (a few days to a few weeks).
3. Once approved, get:
   - **Publisher ID** — looks like `ca-pub-1234567890123456`
   - **Ad slot ID** — looks like `1234567890`
4. Open `index.html` and replace **both** occurrences of `ca-pub-XXXXXXXXXXXXXXXX` with your Publisher ID.
5. Replace `data-ad-slot="1234567890"` with your real slot ID.
6. Redeploy. Ads start showing within minutes.

### Add more ad slots

Copy the `<div class="ad-container">…</div>` block from the bottom of `index.html` and paste it anywhere else (e.g. after the result card). Each block needs its own `data-ad-slot` from AdSense.

### Rules

- Do NOT click your own ads (instant ban).
- Don't show ads on `localhost` or unapproved domains.

---

## 2) Android (Play Store) — Capacitor + AdMob

Wraps the same HTML/JS app into a native Android app so you can use **Google AdMob** (higher revenue than AdSense for mobile).

### One-time setup (on your computer)

You need: Node.js, Android Studio, a Google Play Console account ($25 one-time), a Google AdMob account (free).

```bash
# 1. In an empty folder on your computer
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/android
npm install @capacitor-community/admob

# 2. Initialize Capacitor
npx cap init "Aurum Coin Toss" com.harshith.aurumcointoss --web-dir=www

# 3. Copy the coin-toss web files into ./www
#    (index.html, style.css, script.js, manifest.json, sw.js, icons)

# 4. Add Android platform
npx cap add android
npx cap sync
```

### Configure AdMob

1. Create an app in <https://admob.google.com> → get your **App ID** (`ca-app-pub-XXXX~XXXX`) and **Ad Unit IDs** (banner / interstitial / rewarded).
2. Edit `android/app/src/main/AndroidManifest.xml`, inside `<application>` add:

   ```xml
   <meta-data
       android:name="com.google.android.gms.ads.APPLICATION_ID"
       android:value="ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX"/>
   ```

3. In your `script.js`, initialize AdMob and show a banner on app start. Add at the very top:

   ```js
   import { AdMob, BannerAdPosition, BannerAdSize } from '@capacitor-community/admob';

   document.addEventListener('DOMContentLoaded', async () => {
     if (!window.Capacitor?.isNativePlatform?.()) return; // skip on web
     await AdMob.initialize({ initializeForTesting: false });
     await AdMob.showBanner({
       adId: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX', // banner unit id
       adSize: BannerAdSize.ADAPTIVE_BANNER,
       position: BannerAdPosition.BOTTOM_CENTER,
       margin: 0,
     });
   });
   ```

4. Optionally show an **interstitial** every N flips (better revenue):

   ```js
   await AdMob.prepareInterstitial({ adId: 'ca-app-pub-XXXX/XXXX' });
   await AdMob.showInterstitial();
   ```

### Build & publish

```bash
npx cap sync
npx cap open android        # opens Android Studio
# In Android Studio: Build → Generate Signed App Bundle (.aab)
```

Upload the `.aab` to <https://play.google.com/console>:

1. Create app → fill store listing (icon, screenshots, description).
2. Complete content rating + data safety forms.
3. Submit for review (1–7 days).

Link your AdMob account to Play Console for unified earnings.

---

## 3) iOS (App Store) — same flow

```bash
npm install @capacitor/ios
npx cap add ios
npx cap open ios            # opens Xcode (requires a Mac)
```

Add `GADApplicationIdentifier` to `ios/App/App/Info.plist`, then archive and upload via Xcode → App Store Connect. Apple Developer Program: $99/year.

---

## Expected earnings (rough)

| Source | RPM (per 1k views) |
| --- | --- |
| AdSense web banner | $1 – $5 |
| AdMob banner | $0.50 – $2 |
| AdMob interstitial | $5 – $15 |
| AdMob rewarded video | $10 – $50 |

Real revenue depends on country, niche, and traffic. Focus on getting installs first.
