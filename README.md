# HONEY · Shailesh Gupta

A Next.js App Router portfolio with React, TypeScript, Tailwind, Motion, native scroll timelines and a procedural React Three Fiber shader. The site uses local font packages and needs no database.

## Run locally

Install Node.js 24 with npm. Extract the ZIP and open a terminal in the folder containing package.json.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a local production check, stop development and run the following commands.

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

## Review before publishing

- Confirm the 2021 overlap between Capsico and Sparsh and the shared April 2012 transition month between Agilent and SAI VPN. The CV lists Capsico as current. The site preserves these dates and the stated 12+ years.
- Set NEXT_PUBLIC_CONTACT_EMAIL in Vercel to enable the email link, form and email draft fallback. This address will be publicly visible.
- The footer and CV links use public/Shailesh_Gupta_CV.pdf by default. Only commit a public copy without private contact details. NEXT_PUBLIC_CV_URL can override the default after a rebuild.
- Update data/portfolio.ts for profile changes and public/preview.png for the sharing preview.
- Test touch, keyboard, motion preferences, the PDF download, section links and form on a preview deployment. The intro runs once per tab session. Without WebGL the hero uses a CSS surface.

## Email

Copy .env.example to .env.local for local use. Set RESEND_API_KEY to your private Resend sending key and CONTACT_FROM to a sender address on your verified domain. Never commit .env.local. The server sends only to the portfolio email. The visitor's address is used for replies. Restart after changes.

Without credentials the API returns 503 and the form offers a prefilled email draft. Visitors still need to send it in their own mail app. A provider message ID confirms acceptance, not inbox receipt. Test with a real message after setup and check delivery in Resend. Enable rate limiting for POST /api/contact on your hosting platform before opening the form to public traffic.

## Deploy on Vercel

Import yash131/shailesh-gupta at https://vercel.com/new. Use main, the repository root, the Next.js preset and Node.js 24. Add the desired environment variables and deploy. Set SITE_URL for a custom HTTPS origin after configuring your domain and DNS, then redeploy.
