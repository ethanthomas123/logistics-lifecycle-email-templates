import { sendShipmentMail } from "../src/shipment_mail.js";

const recipient = process.env.DEMO_EMAIL_TO;
if (!recipient) throw new Error("Set DEMO_EMAIL_TO before running the demo");
if (!process.env.INFRAI_API_KEY) throw new Error("Set INFRAI_API_KEY before running the demo");

const result = await sendShipmentMail({
  shipmentId: "SHP-1007",
  recipient,
  event: "delivered",
  proofOfDelivery: { name: "pod-signature.png", contentType: "image/png" }
});
console.log(`sent shipment lifecycle mail: ${result.message_id}`);
