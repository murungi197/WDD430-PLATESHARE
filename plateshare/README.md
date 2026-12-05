# PlateShare

PlateShare is a community food-sharing and recipe-planning app built with the
Next.js App Router. It combines the original surplus-food exchange with the
Community Recipe & Meal Planner brief: members can publish, browse, edit, and
save recipes, then schedule them in a weekly breakfast/lunch/dinner planner.
The app also supports food listing claims and owner management.

Email/password identity and sessions are provided by Better Auth. Mutations
and ownership checks are enforced on the server. PostgreSQL and Prisma persist
members, listings, claims, recipes, favorites, and meal-plan slots. The site
includes route metadata and a generated Open Graph preview at
`/opengraph-image`. See [the architecture decision](./docs/architecture.md)
for data and authorization boundaries.

## Local development

1. Copy `.env.example` to `.env` if you do not already have a local environment
   file. Generate a development secret with:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

   Set the result as `BETTER_AUTH_SECRET` in `.env`.
2. Start the local PostgreSQL service:

   ```powershell
   docker compose up -d db
   ```
3. From the `plateshare` directory, install dependencies, generate Prisma
   Client, and apply the initial migration:

   ```powershell
   npm install
   npm run db:generate
   npm run db:migrate
   npm run dev
   ```

   Open `http://localhost:3000`. Browsing is public; account registration
   reports success and then asks the new member to sign in. Try `/account` or
   `/listings/new` while signed out to verify the sign-in redirect. Once signed
   in, try `/recipes`, `/recipes/new`, `/recipes/favorites`, `/planner`, and
   `/account/listings`. The weekly planner lets you add, replace, and remove
   recipes in each day/meal slot. Use the header's sign-out button to verify
   protected access is removed again.

## Scope and backlog

The app now includes the recipe discovery and planning capabilities in the
Community Recipe & Meal Planner description, while retaining PlateShare's food
sharing and claiming workflows. This is intentionally a hybrid product, not a
pure recipe planner. Issues #5 and #6 cover listing claims and owner management.
Issue #7 remains deferred: reporting, moderation, and claim notifications need
product rules and acceptance criteria before implementation.

For production, set `DATABASE_URL`, `BETTER_AUTH_URL`, and a unique
`BETTER_AUTH_SECRET` in the deployment environment, then run `npm run db:deploy`
as a migration step. `npm run build` generates Prisma Client before building
Next.js, so the deployment build does not depend on a locally generated client.
Do not use the development credentials from `.env.example` in a deployed
environment.

## Validation

From `plateshare`, run:

```powershell
npm run lint
npx tsc --noEmit
npm run build
```
