# The Developer's Grimoire — Hari Sharma

> *"Where Logic Meets Magic."*  
> Interactive Harry Potter–inspired developer portfolio for **Hari Sharma** (Full Stack & Backend Software Developer), built as a static, JSON-driven **Next.js 15** application ready for one-click deployment on **Vercel**.

## Features

- **Grand Staircase Atrium (`3D`)**: Interactive Three.js moving staircase with connected flights, illuminated doorways, and a cinematic open → zoom-in → enter portal transition to every section.
- **Owl Post Contact**: Live 3D snowy owl scene, Hogwarts parchment letter preview modal, client-side validation, and direct email delivery via **Web3Forms**.
- **Living Certificate Gallery**: Optimized WebP thumbnails synced from `frontend/Certifications/` using `npm run certificates:sync`.
- **Dynamic GitHub Projects**: Featured resume projects with custom thumbnails on the home page plus live repository fetching from GitHub on `/projects`.
- **Theme & Accessibility**: Nox/Lumos dark & light themes, custom Elder Wand cursor, ambient prologue soundtrack (muted by default), Explorer's Map, Recruiter Mode (`/recruiter`), and reduced-motion/lightweight fallbacks.

## Editing Portfolio Content

All portfolio data lives in JSON — no backend database required:
- **Profile, Experience, Skills, Projects, Education:** `frontend/src/data/resume.json`
- **Resume PDF:** `frontend/public/Hari_Sharma_Resume.pdf`
- **Certificates:** Add files into `frontend/Certifications/` and run `npm run certificates:sync` inside `frontend/`.

## Local Development

```bash
cd frontend
npm install
cp .env.example .env.local   # set NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY
npm run dev
```

Open http://localhost:3000.

## Deploying to Vercel

1. Push this repository to GitHub (or deploy directly via Vercel CLI from `frontend/`).
2. In Vercel project settings:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Next.js
   - **Build Command:** `npm run build`
   - **Output Directory:** `.next` (default)
3. Add the environment variable:
   - `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` = your Web3Forms key (same value from `frontend/.env.local`).
4. Deploy!
