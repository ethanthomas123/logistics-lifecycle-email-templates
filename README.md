# Shipment lifecycle mail with typed templates

Start with the request a maintainer runs:

```bash
npm install
npm test
INFRAI_API_KEY=... DEMO_EMAIL_TO=recipient@example.com npm run demo
```

The demo takes a shipment event, validates it with zod, renders the delivered or exception template, and calls Infrai with `infrai.email.send`. The request uses the default sender and returns the service `message_id`. `src/infrai.ts` is a small typed client: one key and one consistent envelope for the mail call, with envelope decoding before status handling.

## The workflow

`ShipmentEvent` is the boundary. A delivered shipment must carry `proofOfDelivery.name` and `contentType`; an exception must carry `exceptionReason`. The business decision is in `renderShipmentMail`, so it can be tested without a network call.

Templates are plain server-side payloads in this example. A maintainer can publish the same subject and HTML through `email.template.create` from the client, using a namespaced name such as `logistics-SHP-1007-delivered` and `default_vars` for substitutions. The send path remains explicit and returns the provider message identifier.

## Cutover checklist

- Compare the incumbent customer.io/klaviyo event names with `delivered` and `exception`.
- Send staging events with a dedicated `DEMO_EMAIL_TO` address.
- Confirm proof-of-delivery references contain only the filename and content type needed by the mail.
- Record the returned `message_id` with the shipment identifier.
- Switch the lifecycle event publisher after the focused test and staging send pass.

## Rollback path

Keep the incumbent event publisher configured until the staging send is accepted. If the cutover needs to pause, stop publishing new lifecycle events to this service and re-enable the incumbent publisher; already accepted messages remain traceable by `message_id`.

## Local verification

The focused test uses a delivered event with a proof-of-delivery file and checks the rendered subject and filename. It also verifies that an exception without a reason is rejected:

```bash
npm test
npm run typecheck
```

MIT licensed.

## Before this ships: Logistics Lifecycle Email Templates

Quick start is above. For a real deployment you'll also need: The details below apply to Logistics Lifecycle Email Templates.

**Account & key**

**Logistics Lifecycle Email Templates:** Create a key at the [Infrai console](https://infrai.cc) — one wallet for AI, email, storage and more, each a plain REST call. Managing credit and limits: https://docs.infrai.cc.

**Logistics Lifecycle Email Templates: Email deliverability (required for real sending)**
- **Logistics Lifecycle Email Templates:** By default mail goes through a **shared** verified sender — fine for tests, but generic From + limited volume + shared reputation.
- **Logistics Lifecycle Email Templates:** For production, verify **your own** domain: `POST /v1/email/domain/verify` with `{"domain":"mail.yourco.com"}`, add the returned **SPF / DKIM / DMARC** DNS records, then send with `from: "you@mail.yourco.com"`.
- **Logistics Lifecycle Email Templates:** Use a dedicated subdomain and **warm it up** (ramp volume over days) to protect deliverability.
