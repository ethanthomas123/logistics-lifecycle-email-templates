import test from "node:test";
import assert from "node:assert/strict";
import { renderShipmentMail, shipmentEventSchema } from "./shipment_mail.js";

test("a delivery includes proof of delivery in the lifecycle mail", () => {
  const result = renderShipmentMail({
    shipmentId: "SHP-42",
    recipient: "care@example.com",
    event: "delivered",
    proofOfDelivery: { name: "signature.png", contentType: "image/png" }
  });
  assert.match(result.html, /signature\.png/);
  assert.match(result.subject, /delivered/);
});

test("an exception event requires a reason", () => {
  assert.throws(() => shipmentEventSchema.parse({ shipmentId: "SHP-42", recipient: "care@example.com", event: "exception" }));
});
