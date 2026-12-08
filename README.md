# Ivan Dutca portfolio

Personal portfolio for Ivan Dutca: Home, Projects and Get in contact pages, built with Next.js 16, GSAP, Lenis smooth scrolling and React Bits components.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Edit the content

| What | Where |
| --- | --- |
| Name, email, phone, links, services, process steps | `src/data/site.ts` |
| Projects, descriptions, links, categories | `src/data/projects.ts` |
| Project screenshots | `public/projects/` (set `image` on a project to use one) |
| Drawn project covers | `src/components/ProjectCover.tsx` |
| Colours and fonts | `src/app/globals.css`, `src/app/layout.tsx` |

## Contact form

`src/app/api/contact/route.ts` sends enquiries through [Resend](https://resend.com) when `RESEND_API_KEY` is set (see `.env.example`). Without a key, the form opens the visitor's email app with the message filled in, so it works from day one.

## Deploy on Vercel

1. Go to vercel.com, choose **Add New > Project** and import this GitHub repository.
2. Keep the detected Next.js settings and deploy.
3. Optional: add the variables from `.env.example`, then redeploy.
4. Optional: add your own domain under **Settings > Domains**, and update `url` in `src/data/site.ts`.

## Credits

Animated components in `src/components/bits/` come from [React Bits](https://github.com/DavidHDev/react-bits) (MIT + Commons Clause). `RotatingText.tsx` has one small local change so it prerenders cleanly.
