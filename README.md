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

Use `npm run lint` and `npm run build` to check the project.
