import { z } from "zod";
import { infrai } from "./infrai.js";

export const shipmentEventSchema = z.object({
  shipmentId: z.string().min(1),
  recipient: z.string().email(),
  event: z.enum(["delivered", "exception"]),
  proofOfDelivery: z.object({ name: z.string().min(1), contentType: z.string().min(1) }).optional(),
  exceptionReason: z.string().min(1).optional()
}).superRefine((value, context) => {
  if (value.event === "delivered" && !value.proofOfDelivery) context.addIssue({ code: "custom", message: "proofOfDelivery is required for delivered shipments" });
  if (value.event === "exception" && !value.exceptionReason) context.addIssue({ code: "custom", message: "exceptionReason is required for exceptions" });
});

export type ShipmentEvent = z.infer<typeof shipmentEventSchema>;

export function renderShipmentMail(input: ShipmentEvent) {
  const parsed = shipmentEventSchema.parse(input);
  if (parsed.event === "delivered") {
    return {
      subject: `Shipment ${parsed.shipmentId} delivered`,
      html: `<p>Your shipment ${parsed.shipmentId} was delivered.</p><p>Proof of delivery: ${parsed.proofOfDelivery!.name}</p>`
    };
  }
  return {
    subject: `Shipment ${parsed.shipmentId} needs attention`,
    html: `<p>Shipment ${parsed.shipmentId} needs attention.</p><p>Reason: ${parsed.exceptionReason}</p>`
  };
}

export async function sendShipmentMail(input: ShipmentEvent) {
  const parsed = shipmentEventSchema.parse(input);
  const mail = renderShipmentMail(parsed);
  return infrai.email.send({ to: parsed.recipient, subject: mail.subject, html: mail.html }, `shipment-${parsed.shipmentId}-${parsed.event}`);
}
