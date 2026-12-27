# Move from Vercel to Hostinger

Goal: run `invites.av-design.in` on Hostinger instead of Vercel to cut hosting cost. The database stays on Supabase in Mumbai and email stays on Resend. The main `av-design.in` site is also moving to Hostinger, so both moves share one DNS plan.

## Plan
- Hostinger Unlimited: Node.js web apps, any number of apps, 2 CPUs and 3 GB memory. Both `av-design.in` and `invites.av-design.in` fit on it.
- Data centre: Mumbai, next to the database.
- Node.js 22, set in the app's build settings.
- The visitor's IP address is read from `X-Real-IP`, which Hostinger's proxy sets. Vercel sets it too. When it is missing, the last entry of `X-Forwarded-For` is used, because the first entry can be faked by the browser.

## DNS plan (shared with the main site)
DNS stays at GoDaddy unless both sites agree to move nameservers to Hostinger. If nameservers move, every record below must be recreated at Hostinger first.

| Record | Purpose | Action |
|---|---|---|
| `invites` | The app address | Point to Hostinger at cutover |
| `send` and the Resend DKIM and SPF records | Email from `av-design.in` | Keep exactly as they are |
| `_vercel` TXT | Vercel domain check | Remove after the move |
| `@` and `www` | The main site, served from GitHub Pages | Changed by the main site's move, not this one |

## Steps
1. Buy the Unlimited plan with the Mumbai data centre.
2. Create the Node.js app from the GitHub repo, with `web` as the app folder. Build command `npm ci && npm run build`, start command `npm start`.
3. Add the environment variables from `web/.env.example` with production values: `DATABASE_URL`, `DIRECT_URL`, `APP_URL=https://invites.av-design.in`, `ROOT_DOMAIN`, `COMPANY_URL`, `RESEND_API_KEY`, `EMAIL_FROM`, `SIGNUP_ENABLED`, `BILLING_ENABLED` and `DEVICE_VERIFICATION_ENABLED`.
4. The app runs as one long-lived server instead of many short functions. Raise `connection_limit` in `DATABASE_URL` from 1 to about 5, and keep the transaction pooler on port 6543.
5. Test on Hostinger's temporary address: sign up, the emailed link, login with the device code, create a wedding, events and links, and open an invite page.
6. Lower the `invites` DNS record's TTL to 5 minutes a day before cutover.
7. Cutover: point `invites` to Hostinger, wait for the certificate, then repeat the step 5 tests on `invites.av-design.in`. Confirm the security headers and the `noindex` header on invite pages.
8. Keep Vercel running for 2 to 3 days as a fallback. Switching back is only the DNS record.
9. Downgrade Vercel to Hobby (Settings, Billing), remove the project and the `_vercel` record, and request any refund at vercel.com/help.
10. Update `hosting-and-security.md`, `decisions.md`, HLD and LLD to the new hosting.

## What we lose
- A preview site for every branch.
- One-click rollback. A bad release is undone by redeploying the previous commit.
- Automatic scaling for traffic spikes, such as many guests opening links at once.

## Risks
- If the proxy changes the `Host` header, every login and save returns 403 from the same-site check. Step 5 catches this before cutover.
- Changing the main site's nameservers without copying the Resend records stops login codes and magic links from being emailed.
