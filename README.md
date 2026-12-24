# Restaurant app

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and fill in your own credentials. Keep `.env` private.
3. Apply the database migrations and generate the Prisma client:

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

Open the local URL printed by Next.js. The app uses PostgreSQL, Google OAuth, and Stripe for their respective features; provide valid credentials for each integration you use. Product images are stored as URLs in the database. The database must also contain category and product records before the menu can display items.
Order totals are calculated from catalog data on the server. Product creation,
product deletion, and order-status changes require an administrator session;
customers can only create and confirm their own orders.
Payments use Stripe Checkout Sessions with the Payment Element, and Stripe’s
developer assistant is disabled in the browser integration.

## Search engine setup

The site publishes `/robots.txt` and a database-backed `/sitemap.xml`. Public
menu and product pages have canonical URLs and social preview metadata; account,
checkout, and administration pages are marked `noindex`. Restaurant structured
data uses the available brand, cuisine, menu, and site URL details.

Set `NEXTAUTH_URL` to the canonical deployed origin in both Workers Builds
build variables and Worker runtime variables. The current fallback URL is the
project’s `workers.dev` origin. The project does not contain a restaurant street
address, phone number, email, or opening hours, so those local business details
are intentionally omitted from structured data; add verified values before
expecting local business rich results. After deploying, submit the sitemap in
Google Search Console and verify ownership of the deployed domain.

Use `npm run lint` and `npm run build` to check the project.

## Deploy to Cloudflare Workers

This application requires a Cloudflare Worker because it uses server-rendered
pages, API routes, authentication, and PostgreSQL. Do not deploy it as a static
Cloudflare Pages export.
Prisma clients and Neon pools are created per database operation to avoid
reusing request-bound I/O across Cloudflare Worker invocations.

1. In Workers Builds, connect the repository and use the repository root as the
   root directory.
2. Set the build command to `npm run cf:build` and the deploy command to
   `npm run cf:deploy`. The deploy script keeps runtime variables configured in
   the Cloudflare dashboard.
3. Add `DATABASE_URL` as a build secret because the home page queries the
   database during the build. Add `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` as a
   build variable.
4. In the Worker’s **Settings → Variables and Secrets**, add runtime values:
   `DATABASE_URL`, `NEXTAUTH_SECRET`, `GOOGLE_ID`, and `STRIPE_SECRET_KEY` as
   secrets; set `NEXTAUTH_URL` to the deployed site origin and add
   `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` as a variable.
5. Add `https://<your-domain>/api/auth/callback/google` as an authorized Google
   OAuth redirect URI, then deploy and test sign-in, product creation, and a
   Stripe test checkout.

For a local Worker-runtime preview, copy `.dev.vars.example` to `.dev.vars`
and run `npm run cf:preview`. Keep `.env`, `.dev.vars`, and all secret values
out of Git.

OpenNext does not guarantee full Windows support. If its local build fails on
Windows while creating symlinks, use WSL; Workers Builds runs the deployment
build in Cloudflare’s Linux environment.
