# Billing Service

**Purpose:** businesses buy template packages. Payments run through Stripe.

## Billing switch
With `BILLING_ENABLED` off, `billing.canUsePackage` always allows and Stripe is not used.

## Pricing
- One-time fee per package. A business that has paid owns the package and can create any number of weddings with it.
- No subscription, no wedding limit and no free trial.
- Each package has its own price. A price can change later. A change applies only to new purchases. Existing customers keep their access and pay nothing more.

## Flow
1. The business opens the package library and sees each package's price and whether it owns the package.
2. It clicks Buy and goes to Stripe's checkout page.
3. Stripe confirms the payment to our webhook, and we record the purchase as PAID.
4. The package now shows in the new-wedding screen.
5. Before a wedding is created, Wedding asks Billing whether the business owns the package.

## Rules
- Only a PAID purchase lets a business create a new wedding with the package.
- A business cannot buy the same package twice.
- A refund marks the purchase REFUNDED. New weddings with that package are blocked. Existing weddings and their links keep working.
- Webhook events are handled once each. Repeated events are ignored.
- Prices live in our database. Each purchase stores the amount that was paid.

## Data
- **PackagePrice:** package (one row per package), amount in the smallest currency unit, currency, Stripe price id, active flag.
- **PackagePurchase:** business, package, amount paid, currency, Stripe checkout session id, Stripe payment id, status (PENDING, PAID or REFUNDED), created time, paid time. Unique per business and package.
- **StripeEvent:** event id, processed time.

## APIs
GET /api/billing/packages
{ Cookie: session }
{ }
{ 200: { packages: [ { id, name, description, previewImageUrl, designCount, price: { amount, currency }, owned } ] } | 401: { error: "not logged in" } }

POST /api/billing/checkout
{ Cookie: session, Content-Type: application/json }
{ packageId }
{ 200: { checkoutUrl } | 404: { error: "package not found" } | 409: { error: "already owned" } }

GET /api/billing/purchases
{ Cookie: session }
{ }
{ 200: { purchases: [ { packageId, packageName, amount, currency, status, paidAt } ] } | 401: { error: "not logged in" } }

POST /api/billing/webhook
{ Stripe-Signature, Content-Type: application/json }
{ Stripe event }
{ 200: { received: true } | 400: { error: "invalid signature" } }

Events handled: checkout session completed (purchase becomes PAID) and charge refunded (purchase becomes REFUNDED).

## Internal calls (through the shared caller function)
- `billing.canUsePackage` takes { businessId, packageId } and returns { allowed }.
- Billing calls `template.listPackages` and `template.getPackage` for package details.

## To decide
- Package prices and currency
- Tax invoices (GST)

## Depends on
Business, Template.
