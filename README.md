# Kufi's Protein Hub

The online shop for Kufi's Protein Hub: fresh seafood, chicken, turkey and beef, delivered cold across Kano.
Shoppers fill a basket and send the order on WhatsApp. The owner manages products from a private admin panel.
Built with React + Vite + Tailwind; products and photos live in Supabase. Hosted as a static site on Netlify.

## What's included
- **Shop** (`/`): hero with featured products, search, categories, sorting, sold-out handling.
- **Product pages** (`/product/<name>`): photo gallery, quantity, nutrition, "Order just this" on WhatsApp. Every product has its own shareable link.
- **Basket and checkout** (`/checkout`): the basket is remembered on the shopper's phone. Checkout collects name, phone and address, then opens WhatsApp with the whole order written out. No online payment; you confirm the total on WhatsApp.
- **Admin** (`/admin`, not linked from the shop): sign in, add, edit and delete products, upload photos (shrunk automatically, drag and drop, pick the cover), set Available / Sold out / Hidden, feature products on the front page. Unsaved new products are kept as a draft if the page is closed.
- **Pricing and sizes:** each product is priced **per kg** or **per item/pack** ("per bird", "per pack of 7"). Items can carry an approximate weight ("approx. 1.6–1.8 kg each"), and the shop then shows a per-kg guide ("≈ ₦3,240/kg").
- **Ready in:** products sourced after an order comes in can be marked "Ready in 24 / 48 / 72 hrs" or "~1 week". Shoppers see it on the product, in the cart, at checkout and in the WhatsApp order.
- **WhatsApp clicks:** every WhatsApp button tap is counted. The admin dashboard shows today, 7 days, 30 days and all time, a daily chart, and which buttons people use.
- **Testimonials** (Admin -> Testimonials): add, edit, hide or delete customer quotes with a star rating. The newest 6 that are switched on show on the home page; the section stays hidden until the first one is added.

## Before going live
1. **WhatsApp number**: open `src/config.js` and set `BUSINESS_WHATSAPP` (e.g. `08031234567`). Until it's set, WhatsApp asks the shopper who to send the order to.
2. Connect Supabase (below).

## Try it on your computer first
```bash
npm install
npm run dev
```
To try the admin without touching real data, run `npm run dev -- --mode practice` (it ignores the keys in `.env`). Without Supabase keys the site runs in **practice mode**: the shop shows the starter products and `/admin` accepts any email and password. Changes are saved in that browser only. Practice mode never runs on the live site.

## 1. Supabase
1. Create a project at supabase.com.
2. SQL Editor -> New query -> paste `supabase/schema.sql` -> Run. This creates the products and testimonials tables, photo storage, security rules and the six starter products.
3. Authentication -> Users -> Add user (the owner's email + a strong password, tick "Auto confirm"). Then Authentication -> Sign In / Providers -> turn OFF "Allow new users to sign up".
4. Make that account an admin (SQL Editor, with the real email):
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'owner@example.com';
   ```
5. Project Settings -> API: copy the Project URL and the publishable key (older projects: anon public key).
6. Copy `.env.example` to `.env` and paste both values. Restart `npm run dev`.

## 2. Netlify (current host)
`netlify.toml` already sets the build command, output folder, Node version and the rule that makes product links and `/admin` work on refresh.
1. Netlify -> Add new site -> Import an existing project -> GitHub -> pick this repo -> Deploy.
2. Site configuration -> Environment variables: add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Deploys -> Trigger deploy -> Deploy site (the values are baked in at build time, so redeploy after changing them).

Every push to the `main` branch redeploys automatically.

## Alternative: Cloudflare Pages
1. Push this folder to a GitHub repo.
2. Cloudflare dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git.
3. Build command: `npm run build`   Output directory: `dist`
4. Settings -> Variables: add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for **Production** *before* deploying (they're baked in at build time; redeploy after changing them).
5. Deploy. `.node-version` makes Cloudflare use Node 22.

The publishable key is meant to be public; the security rules in `schema.sql` protect the data. Never put the `service_role` key in this project.

## Where things are
- `src/config.js`: business name, WhatsApp number, delivery area, categories
- `src/pages/`: shop pages · `src/admin/`: admin panel · `src/lib/products.js`: all reading/writing of products
- `supabase/schema.sql`: database setup
- Starter photos are Unsplash placeholders; replace them with real photos from the admin panel.
