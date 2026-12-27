# Decisions

## Made
- Stack: Next.js, Postgres with Prisma, Stripe. Start as one app, split into services later if needed.
- No RSVP.
- Invite addresses carry the slug in the path (`<app-url>/w/{slug}/i/{token}`) at launch. A subdomain style (`{slug}.<our-domain>/i/{token}`) comes later. The Entry layer supports both.
- Feature settings: `SIGNUP_ENABLED`, `BILLING_ENABLED` and `DEVICE_VERIFICATION_ENABLED` turn sign-up, billing and the new-device email code on or off with no code changes.
- Database host: Supabase only. Production is Supabase Pro in Mumbai. Development and previews use a separate free Supabase project.
- Releases: launch work is built on `end-to-end-flow`, which is merged into `main`. `main` serves production, and Vercel is switched to deploy `main` when launch is ready.
- Launch address: `invites.av-design.in`, a subdomain, because `av-design.in` already serves another site from GitHub Pages and stays untouched. Invite links stay path-style at launch (`invites.av-design.in/w/{slug}/i/{token}`). Per-wedding subdomain addresses come after launch.
- At launch billing is off (`BILLING_ENABLED=false`) and the first businesses pay outside the app. Stripe package purchases come after launch.
- Sign-up, login, forgot-password, the code check and login-code emails are rate limited with counters in the database. A state-changing API request must come from our own site.
- Events are tagged bride, groom or both.
- No guest list and no per-guest links. The business creates invite links, the couple shares them.
- A link is either a single event or a summary of chosen events. A summary link has its own summary design. Each event on a link can have its own time and invited by.
- A link can override an event's time. If not set, the event's default is used. For MVP, changing the default updates only links without an override.
- Pages are built on the server.
- Templates: we build every design ourselves as a coded page and sell them in packages. A package has one design per event type and several summary designs for guest types. A wedding uses one package. Businesses supply text details only.
- Architecture: modular monolith. One server, one folder per service. Each folder owns its tables and exposes a small public interface; other folders never touch its tables. Any folder can be split into its own service later.
- Services for MVP: Business, Billing, Template, Wedding, Invite, Rendering, and an Entry layer. Analytics is deferred to the last phase.
- Entry layer: one thin layer, no separate gateway service. It reads the web address, finds the wedding, and routes guest pages to Rendering and dashboard requests to the business services. It can become a real gateway if services are split.
- Database: Postgres for core data. Preview images and static design files from a CDN. No row per link open.
- Language and framework: TypeScript with Next.js (App Router) and React, styled with Tailwind CSS. All services are TypeScript for the MVP.
- Database access: Prisma. One Postgres schema per service.
- Service communication: one shared caller function for all cross-service calls; only it changes if a service is split out.
- Business login: sign up and password reset by magic link (one use, 30 minutes), login by email and password. The session is a random ID in a cookie, lasts 30 days, and is checked by the Entry layer against the Session table. A password change ends all sessions.
- Deleting a wedding is one endpoint that removes its invite links and the wedding together, all or nothing.
- One email per business. No team access in MVP.
- Stopping account sharing: a login from a browser that is not a trusted device needs a 6-digit code emailed to the account owner. A browser becomes trusted through a `device` cookie, for 30 days after its last code check. Each account trusts at most 3 devices, and approving another replaces the least recently used. Every login step is recorded in a login history. Limiting active sessions was rejected because logins are short and occasional.
- Email: magic links are sent through Resend's HTTP API. When `RESEND_API_KEY` and `EMAIL_FROM` are not set, the link is printed in the server log.
- Pricing: one-time fee per package. A business that pays owns the package and can create any number of weddings with it. There is no subscription and no wedding limit. A future price change applies only to new purchases.
- Billing: Stripe checkout for a package, and a webhook records the purchase. A refund blocks new weddings with that package, and existing weddings keep working.
- Packages are added manually through GitHub (a design in code plus a seed run) at launch. A wedding's package cannot change after the wedding is created.
- Guest pages are English only and times are India (IST) only at launch.
- A turned-off link shows the wedding's default page if the business enabled it, otherwise redirects to our company website. A link that does not exist redirects to our company website.
- The wedding slug can be edited. Links already shared with the old slug stop working, and the business is responsible for resharing.
- Database reliability: the app adds `connect_timeout=15` to the database address when it has none, and retries a query up to three times only when the database could not be reached at all, so a write is never saved twice. Unexpected errors show a friendly error page.
- Hosting: the service stays local to Hyderabad for at least a year. Budget is about ₹5,000 a month for hosting and the database. The app runs on Vercel Pro with functions in Mumbai. The database is Supabase Pro in Mumbai, with daily backups kept 7 days.
- Language per service is decided as each service is planned.
- No code until HLD and LLD are complete.

## Open
- Invite link format: how to make links shorter and more readable. Options are a shorter path with an 8-character code, or a subdomain per wedding (`{slug}.av-design.in/<code>`), which needs a wildcard CNAME and certificate delegation at GoDaddy and Vercel
- Email setup before launch: a Resend account, a verified sender domain (SPF and DKIM records at the DNS provider), and the `RESEND_API_KEY` and `EMAIL_FROM` values
- Domain setup at launch: a CNAME record for `invites` at GoDaddy, the domain added in Vercel, and `av-design.in` verified in Resend (DNS records at GoDaddy)
- Hosting and security: the plan is in `hosting-and-security.md`. There is no error tracking service; errors are read in Vercel's logs. Uptime checks use Better Stack's free tier for now, to be revisited
- Moving hosting from Vercel to Hostinger to cut cost, together with the main site's move. The plan is in `hostinger-move.md`
- Product name, set at the very end
- Package prices and currency, and tax invoices (GST), to be discussed later
- All-or-nothing deletes if services are split into separate programs

## After launch
- Pagination for the weddings list: upcoming weddings first, older ones in pages of about 50 with a "Load more" button
- A page where the owner can see and remove trusted devices
- A report that flags accounts with many devices or IP addresses, built from the login history
- An admin screen for adding packages and designs
- Custom domains for businesses
- More guest-page languages, and timezones beyond India
