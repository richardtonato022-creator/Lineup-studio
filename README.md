# Lineup Studio

A responsive football formation builder built with React + Vite. It includes:
- 10 formation presets with automatic player positioning
- Editable starting XI and squad numbers
- Drag-and-drop player positioning on the pitch
- Team/opponent/competition/date details
- Custom kit and pitch colours
- Substitute bench
- Save/load lineups in browser local storage
- PNG export
- Local workspace overview
- Vercel SPA rewrite configuration

## Run locally

Install Node.js (LTS), then in this folder run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

To test the production build:

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Create a GitHub account at https://github.com.
2. Create a new repository named `lineup-studio`.
3. Upload the contents of this project folder to the repository (the files inside the folder, not an extra enclosing folder).
4. Sign in at https://vercel.com using GitHub.
5. Choose **Add New → Project**, import `lineup-studio`.
6. Vercel should detect Vite automatically. Confirm:
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
7. Click **Deploy**. Vercel will give you a public `*.vercel.app` address.

The included `vercel.json` handles client-side routes if routes are added later.

## Important: current data behaviour

This first release stores saved lineups in the visitor's browser using localStorage. That means:
- A saved lineup is available on that same browser/device.
- It is not synced to another phone or computer.
- There are no public user accounts yet.
- The Admin Overview is a local preview, not a secure central admin dashboard.

## Add cloud saving and accounts with Supabase

1. Create a project at https://supabase.com.
2. Open SQL Editor and run `supabase/schema.sql`.
3. In Project Settings → API, copy the Project URL and anon/public key.
4. Add these as Vercel Environment Variables only when the Supabase client integration is added:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

The SQL schema is prepared, but the current frontend does not yet connect to Supabase. Do not paste a service-role key into frontend code. Admin authentication and authorization must be implemented securely before exposing admin tools.

## Free hosting note

Vercel's Hobby plan is intended for personal, non-commercial use and is subject to current usage limits and terms. Check Vercel's current pricing/terms before using this for a commercial service. A custom domain is optional; the free `vercel.app` address is enough to test and share the first version.
