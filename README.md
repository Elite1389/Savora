# SAVORA — ساوورا (Stage 1 + Market Price module)

Persian RTL Android app for food-production owners. Built with Expo + React Native + TypeScript.

## What is actually implemented
- Project structure, RTL, Vazirmatn font, light/dark theme, reusable components
- 5-tab Persian navigation (خانه، مواد اولیه، محصولات، تولید، گزارش‌ها)
- Local SQLite database + working **Ingredients** screen (add / list / delete, validation, price history row, low-stock flag)
- Decimal-safe money math, unit conversion, margin vs markup (unit-tested)
- **Market prices** screen: reference (median) price, average, lowest and highest price with source name, city, link, retrieval time, freshness; stale data is labelled stale
- Backend (Node/Express + PostgreSQL) that searches via official search APIs and stores every observation with its source URL

## NOT implemented yet (placeholders say so on screen)
Products/recipes, production, full inventory, sales, expenses, reports, PDF/Excel, sync, backups, full dashboard. They are Stages 3–8.

## Important honesty notes about prices
- Prices come ONLY from (a) search API results (Serper.dev or Google Programmable Search — you must create your own keys) where a price literally appears in the snippet, or (b) prices you enter manually with a source link.
- Instagram cannot be read automatically (login required, against its terms, no CAPTCHA/auth bypass here). Add prices you see on butcher Instagram pages with "ثبت قیمتِ دیده‌شده".
- Search-extracted prices are marked "needs verification". Nothing is fabricated; with no keys configured you get an explicit error.
- Iran connectivity: not tested. Host the backend somewhere reachable from inside Iran and test on real Iranian mobile networks before relying on it.

## Run the app
```bash
npm install
npx expo start          # scan QR with Expo Go, or press "a" for an emulator
npm test
```
Edit `app.json` → `extra.apiBaseUrl` to your backend URL.
The app sends `Authorization: Bearer <token>`; store the token once in SecureStore under key `savora_api_token` (a settings screen for this is a TODO — for now set it in code during first run).

## Run the backend
```bash
cd backend
npm install
cp .env.example .env     # fill values
psql "$DATABASE_URL" -f schema.sql
export $(cat .env | xargs) && npm start
npm test
```

## Build an APK
```bash
npm i -g eas-cli
eas login
eas build -p android --profile preview    # produces an installable .apk
```
Icon/splash images are not included; add `icon` and `splash` entries to `app.json` with your own files.
