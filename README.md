# FishDex Peru

FishDex Peru is now rebuilt around the original product flow from the legacy HTML prototype:

- `/login` for access, registration, password recovery, and the admin panel
- `/fishdex` for the personal aquarium dashboard
- community aquarium browsing on the same FishDex screen
- a preserved tide-reference section for Peruvian fishing locations

The legacy prototype files are still kept in `Vercel/` as source-of-truth reference:

- `Vercel/login (1).html`
- `Vercel/FishDex_Peru (8).html`

## Stack

- Next.js App Router
- React + TypeScript
- Tailwind CSS
- Lucide icons
- Local browser persistence for the prototype data model

## Current product shape

This version preserves the original site structure instead of replacing it with a public catalog:

- underwater login shell with tabs for login, register, forgot password, and admin
- FishDex aquarium dashboard with captured-fish grid and detail inspector
- add, edit, history, profile, viewer, and gallery modal flows
- community aquarium discovery section
- tide-reference browsing section
- static deployment compatibility for Vercel

## Local development

Use `npm.cmd` in PowerShell if `npm.ps1` is blocked on your machine.

```bash
npm.cmd install
npm.cmd run dev
```

Then open `http://localhost:3000`.

## Production build

```bash
npm.cmd run lint
npm.cmd run build
npm.cmd run start
```

## Deploy on Vercel

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in Vercel.
3. Use the `Next.js` framework preset.
4. Keep the build command as `npm run build`.
5. No environment variables are required for the current local-first prototype release.
6. Deploy.

## Important notes

- Auth and data persistence currently preserve the original prototype's local browser model so the rebuilt app behaves like the source site.
- The AI fish identifier from the old prototype is intentionally not wired to an external model yet, because the original client-side approach was not safe for production.
- If you want a true multi-user production backend later, the next step is moving auth, user data, and identifier logic into server-side routes and storage.
