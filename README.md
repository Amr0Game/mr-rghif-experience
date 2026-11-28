# Mr Rghif Experience

Build a polished, production-minded Arabic-first progressive web app for the Saudi restaurant brand "MR RGHIF" (مستر رغيف). This is a NEW independent customer app, separate from the existing official website/repository. It must work beautifully on mobile and desktop and be installable as a PWA on Android and iPhone (manifest, icons placeholders if needed, service worker/offline app shell, install guidance; explain iOS Add to Home Screen). RTL Arabic is the default, with an English toggle. Brand feel: premium, warm, playful, distinctive; emerald/deep green + cream + subtle gold accents, elegant Arabic typography, excellent spacing, micro-interactions, smooth transitions, accessible contrast, responsive layouts. Do not use the word "menu" in project/repository naming.

Create a complete clickable customer-facing MVP with these routes/views: Home dashboard with greeting, featured experience and quick actions; Browse food categories/product cards; product detail and customizations; cart with quantity controls and clear totals; checkout form UI (name/mobile/pickup or drive-thru choice, notes) but DO NOT claim an order was submitted or accept real payment unless a real backend/payment integration is configured; interactive "اكتشف رغيفك" taste quiz with result recommendations; "سرّ رغيف" daily mystery/riddle mini-game with local demo progress and points (clearly mark rewards as demo until configured by owner); challenges/leaderboard mock data clearly labeled demo; rewards/points profile; Rafiq AI assistant chat interface with a helpful scripted demo and clear notice that live AI needs an API/backend configuration. Include bottom navigation on mobile and clear desktop navigation. Keep the app fast and simple for customers.

Business context: Saudi restaurant, sandwiches and fast food, drive-thru, open 24 hours. WhatsApp/contact number 0539929495. Use Arabic SAR currency. Use actual known product catalogue only if available in project data; otherwise show clearly labeled sample placeholders and do not invent real items, descriptions, prices, calories, offers or reward promises. Do not claim real-time order status, live availability, payments, customer accounts, loyalty points, or AI backend work unless implemented and connected. Use local demo state for interactions and clearly distinguish demo features from production features.

Technical: use the default Lovable TypeScript/Tailwind/shadcn stack. Build maintainable components, typed data models, sensible routing, form validation, loading/empty/error states, SEO metadata, PWA basics. Ensure Arabic RTL rendering correctly and buttons/forms actually work. Avoid asking the user for more decisions; make good design choices. At the end summarize files/features built, preview URL, what is demo-only, and exact next steps for production (database/auth, real catalogue, order processing, payment, loyalty, live AI, deployment).

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/8de2df80-40ae-47bd-91cc-650efe2978ed).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
