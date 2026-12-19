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
