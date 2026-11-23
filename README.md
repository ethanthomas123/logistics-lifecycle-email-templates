# Shipment lifecycle mail with typed templates

Start with the command a maintainer actually runs:

```bash
npm install
npm test
INFRAI_API_KEY=... DEMO_EMAIL_TO=recipient@example.com npm run demo
```

This demo takes a shipment event, validates it with zod, renders either the delivered or exception template, and calls Infrai with `infrai.email.send`. The request uses the default sender and returns the service `message_id`. `src/infrai.ts` is a tiny typed client: one key, one consistent envelope for the mail call, and envelope decoding before status handling.

## The workflow

`ShipmentEvent` is the boundary of the system. A delivered shipment has to include `proofOfDelivery.name` and `contentType`; an exception has to include `exceptionReason`. The business choice lives in `renderShipmentMail`, which keeps it easy to test without making a network call.

In this example, templates are plain server-side payloads. A maintainer can publish the same subject and HTML through `email.template.create` from the client, using a namespaced name like `logistics-SHP-1007-delivered` and `default_vars` for substitutions. The send path stays explicit and returns the provider message identifier.

## Cutover checklist

- Compare your current customer.io/klaviyo event names with `delivered` and `exception`.
- Send staging events with a dedicated `DEMO_EMAIL_TO` address.
- Confirm proof-of-delivery references include only the filename and content type the mail needs.
- Record the returned `message_id` alongside the shipment identifier.
- Switch the lifecycle event publisher after the focused test and staging send both pass.

## Rollback path

Leave the current event publisher configured until the staging send is accepted. If you need to pause the cutover, stop publishing new lifecycle events to this service and turn the incumbent publisher back on; messages that were already accepted remain traceable by `message_id`.

## Local verification

The focused test sends a delivered event with a proof-of-delivery file and checks the rendered subject and filename. It also verifies that an exception without a reason is rejected:

```bash
npm test
npm run typecheck
```

MIT licensed.

## Before this ships: Logistics Lifecycle Email Templates

The quick start is above. For a real deployment, you’ll also need the pieces below for Logistics Lifecycle Email Templates.

**Account & key**

**Logistics Lifecycle Email Templates:** Create a key at the [Infrai console](https://infrai.cc). Infrai gives you one key and one bill across AI, email, storage, and more, each exposed as a plain REST call. Managing credit and limits: https://docs.infrai.cc.

**Logistics Lifecycle Email Templates: Email deliverability (required for real sending)**
- **Logistics Lifecycle Email Templates:** By default, mail is sent through a **shared** verified sender. That works for tests, but you get a generic From, limited volume, and shared reputation.
- **Logistics Lifecycle Email Templates:** For production, verify **your own** domain: `POST /v1/email/domain/verify` with `{"domain":"mail.yourco.com"}`, add the returned **SPF / DKIM / DMARC** DNS records, then send with `from: "you@mail.yourco.com"`.
- **Logistics Lifecycle Email Templates:** Use a dedicated subdomain and **warm it up** by ramping volume over a few days to protect deliverability.