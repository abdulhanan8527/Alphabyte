# Alphabyte — Project History & Status

## Project Overview

**Alphabyte** is a business portfolio website for a software development and digital solutions company. The site showcases services, portfolio projects, industries served, and provides a contact form with Calendly integration for booking discovery calls.

**Tagline:** Build. Automate. Grow.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16.4.3 (App Router, Turbopack) |
| UI Library | React 19.3 |
| Styling | Tailwind CSS 4 (dark design system) |
| Animations | Framer Motion 14.9 |
| Icons | Lucide React |
| Email Service | Resend (transactional emails) |
| Scheduling | Calendly (embedded widget + email links) |
| Deployment | Vercel |
| Language | TypeScript 5 |

---

## Project Structure

```
website/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── page.tsx            # Home page (hero, services, portfolio, process, FAQ, contact)
│   │   ├── about/page.tsx      # About Us page
│   │   ├── services/page.tsx   # Services detail page
│   │   ├── portfolio/          # Portfolio listing + [slug] case studies
│   │   ├── industries/page.tsx # Industries served
│   │   ├── process/page.tsx    # Our Process page
│   │   ├── insights/           # Blog/insights listing + [slug] posts
│   │   ├── contact/page.tsx    # Contact form + Calendly inline widget
│   │   ├── api/contact/route.ts# Contact form API endpoint
│   │   ├── privacy-policy/     # Privacy policy page
│   │   ├── terms/              # Terms of service page
│   │   ├── layout.tsx          # Root layout (fonts, metadata, GA4, nav, footer)
│   │   ├── globals.css         # Design system (colors, glass effects, animations)
│   │   ├── robots.ts           # SEO robots.txt
│   │   ├── sitemap.ts          # SEO sitemap.xml
│   │   └── not-found.tsx       # 404 page
│   ├── components/             # Reusable UI components
│   │   ├── Navbar.tsx          # Fixed nav with scroll effect + mobile drawer
│   │   ├── Footer.tsx          # Footer with CTA band, links, socials
│   │   ├── Calendly.tsx        # Calendly inline widget + popup button
│   │   ├── MatrixRain.tsx      # Animated matrix background for hero
│   │   ├── Marquee.tsx         # Infinite scrolling marquee
│   │   ├── Reveal.tsx          # Scroll-triggered reveal animations
│   │   ├── StickyStack.tsx     # Sticky stacking cards for portfolio
│   │   ├── TiltCard.tsx        # 3D tilt effect on hover
│   │   ├── ProcessTimeline.tsx # Animated process timeline
│   │   ├── ProjectCard.tsx     # Portfolio project card
│   │   ├── ProjectVisual.tsx   # Project visual placeholder/mockup
│   │   ├── Accordion.tsx       # FAQ accordion
│   │   ├── ButtonLink.tsx      # Styled button/link component
│   │   ├── SectionHeading.tsx  # Reusable section heading
│   │   ├── PageHero.tsx        # Inner page hero banner
│   │   ├── CtaBanner.tsx       # Call-to-action banner
│   │   ├── ScrollTopButton.tsx # Scroll to top button
│   │   ├── WhatsAppButton.tsx  # Floating WhatsApp button
│   │   └── Logo.tsx            # Logo component
│   └── lib/                    # Data & utilities
│       ├── site.ts             # Central site config (name, URL, WhatsApp, Calendly)
│       ├── services.ts         # Service offerings data
│       ├── projects.ts         # Portfolio projects data
│       ├── industries.ts       # Industries served data
│       ├── process.ts          # Process steps data
│       ├── faq.ts              # FAQ questions & answers
│       ├── posts.ts            # Blog/insights posts data
│       └── email.ts            # Email sending logic (Resend)
├── public/
│   ├── images/                 # Logo, OG image
│   └── favicon.png             # Favicon
├── .env.example                # Environment variable template
├── next.config.ts              # Next.js config (Turbopack, cache components)
├── package.json                # Dependencies & scripts
└── tsconfig.json               # TypeScript config
```

---

## Design System

- **Dark theme** with charcoal canvas (`#0e1011`)
- **Brand green** (`#16851d`) — primary actions, links, accents
- **Burgundy** (`#a30d50`) — energy accent, gradients, hover states
- **Glass morphism** cards with backdrop blur
- **Film grain overlay** for texture
- **Fonts:** Poppins (headings), Inter (body)
- **Animations:** Framer Motion reveals, marquee, matrix rain, sticky stack

---

## Contact Form + Calendly Integration (ALREADY IMPLEMENTED)

### Flow:
1. User fills out the contact form (name, email, phone, company, service, message)
2. Form submits to `/api/contact` (POST)
3. Server validates input, checks honeypot (spam protection), applies rate limiting (5 per 10 min per IP)
4. **Two emails sent in parallel via Resend:**
   - **To the visitor:** Personalized email with Calendly scheduling link (pre-filled with their name/email)
   - **To the team:** Internal notification with all enquiry details
5. Success page shows:
   - Confirmation message
   - "Book your call now" Calendly popup button
   - WhatsApp link as alternative
6. Contact page also has an **inline Calendly widget** at the bottom (shown when `NEXT_PUBLIC_CALENDLY_URL` is set)

### Resilience:
- If Resend API key is not configured, emails are skipped gracefully (form still works)
- If Calendly URL is not configured, widget sections are hidden
- Calendly widget falls back to a direct link if the embed script is blocked

---

## Environment Variables Required

| Variable | Purpose | Where to Get |
|----------|---------|--------------|
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for SEO/emails | Your deployed domain |
| `NEXT_PUBLIC_WHATSAPP` | WhatsApp number (intl format, no +) | Business WhatsApp |
| `NEXT_PUBLIC_BUSINESS_EMAIL` | Business email shown on site | Your email |
| `NEXT_PUBLIC_CALENDLY_URL` | Calendly scheduling page URL | https://calendly.com → Create a link |
| `RESEND_API_KEY` | API key for sending emails | https://resend.com/api-keys |
| `EMAIL_FROM` | From address (must be verified in Resend) | e.g., `Alphabyte <hello@yourdomain.com>` |
| `ENQUIRY_TO_EMAIL` | Where team notifications go | Your inbox |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 measurement ID (optional) | https://analytics.google.com |

---

## What's Been Done

- [x] Full website design & development (dark theme, responsive, animated)
- [x] Home page with hero, services, portfolio, process, industries, FAQ, contact band
- [x] About Us page
- [x] Services detail page with all 5 services
- [x] Portfolio listing + individual case study pages (5 projects)
- [x] Industries page
- [x] Process page with timeline
- [x] Insights/Blog page structure
- [x] Contact form with full validation
- [x] Calendly integration (inline widget + popup + email link)
- [x] Email system via Resend (visitor scheduling email + team notification)
- [x] Spam protection (honeypot + rate limiting)
- [x] SEO (metadata, OG tags, robots.txt, sitemap.xml)
- [x] Accessibility (skip links, ARIA labels, focus rings, reduced motion)
- [x] WhatsApp floating button
- [x] Mobile-responsive navigation drawer
- [x] Privacy Policy & Terms pages
- [x] 404 Not Found page
- [x] Google Analytics 4 integration (when GA ID is set)

---

## What Needs To Be Done (Post-Deployment)

### Immediate (Required for full functionality):
1. **Set up Calendly account** → Get your scheduling URL → Add to Vercel env vars
2. **Set up Resend account** → Verify your domain → Get API key → Add to Vercel env vars
3. **Update WhatsApp number** → Replace placeholder `923000000000` with real number
4. **Set real domain URL** → Update `NEXT_PUBLIC_SITE_URL` after domain is connected

### Optional Enhancements:
- [ ] Connect a custom domain (e.g., alphabyte.dev or alphabyte.pk)
- [ ] Set up Google Analytics 4 → Add `NEXT_PUBLIC_GA_ID`
- [ ] Replace project placeholder visuals with real screenshots
- [ ] Add real client testimonials (when available)
- [ ] Write blog/insights posts
- [ ] Update social media links with real profiles
- [ ] Set up email domain verification in Resend for better deliverability

---

## Deployment Instructions

### Live URL:
**https://website-dusky-two-52.vercel.app**

Vercel Project: `abdulhanan8527s-projects/website`  
Vercel Account: `abdulhanan8527`

### Deploy to Vercel:
```bash
cd website
npx vercel --prod
```

### Add Environment Variables (Vercel Dashboard):
1. Go to https://vercel.com/dashboard
2. Select your project
3. Go to **Settings → Environment Variables**
4. Add each variable from the table above
5. Click **Deploy** to apply changes

### Local Development:
```bash
cd website
cp .env.example .env.local   # Fill in real values
npm install
npm run dev                  # Runs on http://localhost:3000
```

---

## Services Offered (Content)

1. **Web Development** — Websites, web apps, e-commerce, SEO
2. **Mobile App Development** — iOS/Android cross-platform apps
3. **E-commerce Solutions** — Online stores, payment integration, promotions
4. **ERP Solutions** — Inventory, finance, procurement, HR systems
5. **CRM & Business Automation** — Lead management, workflow automation
6. **3D & AR Experiences** — Virtual stores, product configurators, WebXR

---

## Portfolio Projects (Real — from Company Portfolio PDF)

| # | Project | Category | Industry | Live URL |
|---|---------|----------|----------|----------|
| 1 | **1SAS** | Website Development | Accounting & Professional Services | https://www.1sas.co/ |
| 2 | **Mehfil** | Web & Mobile | Community & Events | In development |
| 3 | **Swynol** | E-commerce | Skincare & Beauty | https://swynol.com/ |
| 4 | **eTransit Punjab** | Web & Mobile | Public Transportation | https://etransit.punjab.gov.pk |
| 5 | **Salaf Apps** | Mobile (Android) | Islamic Education | Google Play |
| 6 | **JAY** | E-commerce | Food, Grocery & Retail | https://jay.sa/ |
| 7 | **Ad2Sale** | Web Platform | Classifieds & Marketplace (UAE) | https://www.ad2sale.com/ |
| 8 | **Punjab eGazette** | Web Portal | Government & Public Sector | https://egazette.punjab.gov.pk/ |
| 9 | **Dastak** | Web & Mobile | Public Sector & Citizen Services | https://dastak.punjab.gov.pk/ |
| 10 | **LeadPops** | SaaS Platform | Financial Services & Mortgage | https://leadpops.com/ |
| 11 | **Morse Labs** | Enterprise Software | Enterprise Communications | https://morselabs.net/ |

**Featured on home page (StickyStack):** 1SAS, Mehfil, Swynol  
**Featured in portfolio grid:** eTransit Punjab, JAY, Dastak  
**All projects have "LIVE" badges** when a live URL exists

---

## Key Files for Quick Reference

| File | Purpose |
|------|---------|
| `src/lib/site.ts` | All site config (name, URLs, socials, WhatsApp) |
| `src/lib/email.ts` | Email templates & sending logic |
| `src/app/api/contact/route.ts` | Contact form backend |
| `src/components/Calendly.tsx` | Calendly widget components |
| `src/app/contact/page.tsx` | Contact page UI |
| `src/app/globals.css` | Design system tokens & utilities |
| `.env.example` | Environment variable reference |

---

## Notes for Future Sessions

- The project is a **static website** except for the `/api/contact` route (serverless function on Vercel)
- All content (services, projects, FAQs, industries) is defined in TypeScript files under `src/lib/` — no CMS
- The Calendly + Resend integration is **fully coded** — just needs real API keys/URLs in environment variables
- Design follows a strict dark theme with green/burgundy accents — maintain consistency
- No database is used — form submissions are logged to server console and emailed via Resend
- Rate limiting is in-memory (resets on serverless function cold start) — acceptable for a portfolio site

---

## Company Contact Details (from Portfolio PDF)

- **Location:** Lahore, Pakistan
- **WhatsApp:** +92 314 8756040
- **Email:** helloalphabyte@gmail.com
- **Team size:** 2–10 members
- **Working with:** Businesses and teams internationally

---

*Last updated: November 27, 2026*
