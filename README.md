# Shailesh Gupta • Portfolio

A static React + TypeScript portfolio with Vite, WebGL, React Three Fiber, GSAP ScrollTrigger and Lenis. Set VITE_CONTACT_EMAIL to an approved public email at build time to enable the email and copy buttons. The existing NEXT_PUBLIC_CONTACT_EMAIL setting also works as a fallback.

## Run locally

Install Node.js 22.12+ or 24 LTS. Open the project folder that contains package.json in a terminal.

```sh
npm install
npm run dev
```

Open the Local URL printed by Vite. To type-check, build and preview the production site, run

```sh
npm run build
npm run preview
```

The build writes dist/. Use a server to preview the files. Opening index.html directly from disk will bypass Vite.

## Deploy on Vercel

1. Create an empty GitHub repository. Push the extracted project files with package.json and vercel.json at the repository root. Keep node_modules and dist out of Git.
2. Sign in to [Vercel](https://vercel.com/new) with GitHub. Choose the repository under Import Git Repository and click Import. If it is missing, allow the Vercel integration to access that repository on GitHub.
3. Select the project root, Vite preset, npm run build as the build command and dist as the output directory. The included vercel.json sets these values and routes SPA paths to index.html.
4. Click Deploy. Open the generated URL, test the section links and download the CV. For an existing production domain, verify this preview before switching the domain.

## Content

Edit src/data/profile.ts to update Shailesh’s name, location, rotating roles, summary, interests, capabilities, employment and education. Edit the stats in src/components/Hero.tsx and the SEO text in index.html if those details change. The download uses the repository’s existing public/Shailesh_Gupta_CV.pdf. Replace it separately with a shareable PDF under that exact filename when updating the CV. Check personal details before publishing.

## Motion and performance

The WebGL scene is lazy-loaded. Below 768 px the canvas uses 3,500 particles, omits trails and postprocessing, and the hero scrolls normally. Larger screens use 9,000 particles. Software rendering and sustained low frame rates reduce effects. System reduced motion skips WebGL, smooth scrolling and animated reveals. WebGL2 is optional for reading the site. The typefaces are local variable builds of Space Grotesk and Inter from Fontsource. See their package licenses.

## Files

- index.html, package.json, .env.example, package-lock.json, tsconfig.json, vite.config.ts, vercel.json, .gitignore and README.md
- public/Shailesh_Gupta_CV.pdf
- src/main.tsx and src/App.tsx
- src/components/ — About, Contact, Cursor, Education, Experience, Expertise, Footer, Hero, Marquee, Nav, Preloader and Shared (.tsx)
- src/data/profile.ts, src/styles/global.css and src/hooks/useLenis.ts
- src/three/ — Scene.tsx, Particles.tsx, FloatingShapes.tsx and shaders.ts
