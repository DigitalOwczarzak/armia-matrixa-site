# ARMIA MATRIXA™ – strona i sklep

Next.js 16 (App Router) + Neon Postgres + Stripe (karta/BLIK/P24) + Resend.

## Uruchomienie
1. `npm install`
2. Skopiuj `.env.example` → `.env.local` i uzupełnij (na Vercelu: Settings → Environment Variables).
3. `npm run db:migrate` – tworzy tabele, konto admina (`ADMIN_EMAIL` / `ADMIN_INITIAL_PASSWORD`) i produkty startowe.
4. `npm run dev`

## Panel administratora
Adres jest tajny: `https://armiamatrixa.pl/<ADMIN_PATH>` (zmienna `ADMIN_PATH`). Logowanie: hasło + 2FA (TOTP; przy pierwszym logowaniu kod QR).
Adres `/admin` zwraca 404.

## Stripe
Webhook: `https://armiamatrixa.pl/api/stripe/webhook` (zdarzenie `checkout.session.completed`), sekret w `STRIPE_WEBHOOK_SECRET`.

## Odliczanie
Data następnego pre-orderu jest edytowalna w panelu (Odliczanie i strona).

## Zdjęcia
Zdjęcia produktów: `public/products/<slug>.png` (1080×1350). Logotypy partnerów: `public/logos/`.

## Push i aplikacja webowa (PWA)
- Włączane w panelu: zakładka „Push i aplikacja” (przełączniki PWA i push, szablon powiadomienia z {imie} i {kolejka}, test, wysyłka).
- Klucze VAPID generuje baza przy pierwszym użyciu (tabela `app_secrets`) albo ustawisz `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY`.
- Zapis na pre-order (strona /sklep): konto + zgoda na push. Powiadomienia idą w kolejności zapisu.
- iPhone (iOS 16.4+): push działa po dodaniu strony do ekranu głównego.

## InPost
- Mapa paczkomatów w koszyku: `NEXT_PUBLIC_INPOST_GEOWIDGET_TOKEN`.
- Tworzenie przesyłek i etykiet z panelu (zamówienie → „Utwórz przesyłkę InPost”): `INPOST_API_TOKEN`, `INPOST_ORG_ID` (testy: `INPOST_SANDBOX=1`).

## Wideo hero
`public/video/hero.mp4` + `hero.webm` (skompresowane z oryginału 1080p). Adres można zmienić w panelu (Odliczanie i strona).

## Wdrożenie
Produkcja: gałąź `main` -> Vercel (zespół Digital Owczarzak). Baza: Neon `armia-matrixa` (Frankfurt). Zmienne środowiskowe ustawiane w Vercelu.

<!-- redeploy: framework nextjs -->
