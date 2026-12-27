# Low-Level Design

## Data model (Postgres)
- **Business:** id, name, unique email, password hash, email verified time.
- **MagicLink:** business, hashed token, purpose (SIGNUP or RESET), expiry, used time.
- **Session:** business, hashed session id, expiry.
- **TrustedDevice:** business, hashed device id, browser description, verified time, last used time, created time.
- **LoginChallenge:** business, hashed code, expiry, wrong-attempt count, used time.
- **LoginEvent:** business, result (SUCCESS, CODE_SENT, CODE_VERIFIED, WRONG_PASSWORD, WRONG_CODE), time, IP address, browser description, device (optional).
- **RateLimit:** key, window start, count. Counters for the rate limits, one row per key and time window.
- **Package:** name, description, preview image URL, active flag.
- **Design:** package, unique `key` (the coded page), name, kind (EVENT or SUMMARY), event type (EVENT designs only), guest type (SUMMARY designs only), preview image URL, active flag.
- **PackagePrice:** package (one row per package), amount in the smallest currency unit, currency, Stripe price id, active flag.
- **PackagePurchase:** business, package, amount paid, currency, Stripe checkout session id, Stripe payment id, status (PENDING, PAID or REFUNDED), created time, paid time. Unique per business and package.
- **StripeEvent:** event id, processed time.
- **Wedding:** business, unique `slug` (the name used in the invite address), brideName, groomName, package, showDefaultPageWhenOff (default false).
- **Event:** wedding, name, `side` (BRIDE, GROOM or BOTH), venue, address, mapUrl, `startsAt` (default time), dressCode, note, design (an EVENT design), sortOrder.
- **InviteLink:** wedding, unique `token`, type (SUMMARY or SINGLE_EVENT), default invited by, audience label, design (SUMMARY links only), custom text, enabled flag.
- **InviteLinkEvent:** link, event, sortOrder, optional invited by, optional `startsAt` override. Unique per link and event.

## Rules
- Sessions are random IDs in the `session` cookie, stored hashed in the Session table. The Entry layer checks them with `business.validateSession` and passes the business id to services.
- A login on a browser that is not a trusted device needs a 6-digit code emailed to the account. A trusted device is a browser with a valid `device` cookie, approved within the last 30 days. Each account trusts at most 3 devices, and approving a fourth replaces the least recently used. Setting a new password removes all trusted devices and pending login codes.
- Sign-up, login, forgot-password, the code check and login-code emails are rate limited. Going over a limit returns 429 "too many attempts, try again later".
- A state-changing API request is refused with 403 when its `Origin` header names another site.
- Deleting a wedding is one endpoint. It removes the wedding's invite links and the wedding together, all or nothing.
- Time shown for an event on a link: the link's `startsAt` override if set, else the event's default.
- Invited by for an event on a link: the per-event value if set, else the link's default.
- Design: a SINGLE_EVENT link shows the event's design. A SUMMARY link uses the link's design.
- An event's design must be an EVENT design in the wedding's package. A SUMMARY link's design must be a SUMMARY design in the wedding's package.
- Changing an event's default time updates only links without an override.
- A disabled link shows the wedding's default page if `showDefaultPageWhenOff` is on, otherwise redirects to our company website.
- A link that does not exist, or belongs to a different wedding slug, redirects to our company website.
- Times display in Asia/Kolkata.
- The Entry layer reads the wedding slug from the path `/w/{slug}/...` (path style, used at launch) or from the host name `{slug}.<our-domain>` (subdomain style, later). The invite URL returned to the business uses whichever style is active.

## Services (one folder each, one server)
Business, Billing, Template, Wedding, Invite, Rendering, Entry layer. Each owns its tables and exposes a small public interface. Other folders never read its tables directly. Each service's tables live in their own Postgres schema, and Prisma is used for database access. Details in `planning/backend/`.

## Service calls
All cross-service calls go through one caller function that takes an operation name (such as `wedding.getEvents`) and typed input, and returns typed output. Each service registers its operations with it. No service imports another service's code or reads its tables.

## Link open flow
See `planning/backend/10-link-open-flow.md`.

## Not decided yet
Launch domain setup, security and deployment, package pricing.
