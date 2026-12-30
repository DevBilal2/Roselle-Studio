import PolicyPage from "../Components/Policy/PolicyPage";
import { DELIVERY_FEE, SITE_URL } from "../lib/storeConfig";

export const metadata = {
  title: "Returns and exchanges",
  description: `Roselle Studio does not take returns, but you can exchange an item within 24 hours of delivery. If it arrives broken, we replace it.`,
  alternates: { canonical: `${SITE_URL}/exchange-policy` },
};

// The rules are the owner's, 2026-12-30: no returns, exchange only, the
// customer pays the flat delivery charge. Ask within 24 hours; an item that
// arrives broken is replaced.
const SECTIONS = [
  {
    title: "No returns",
    body: ["We do not take returns. You can exchange your item instead."],
  },
  {
    title: "If it arrives broken",
    body: [
      "Send us a photo on WhatsApp within 24 hours of delivery. We will replace the item, and you do not pay for the delivery.",
    ],
  },
  {
    title: "How to exchange",
    body: ["Ask for an exchange within 24 hours of delivery."],
    steps: [
      { title: "Message us on WhatsApp", text: "Send your order number and a photo of the item." },
      { title: "Tell us what you would like instead", text: "Send the name or a photo of the piece you want." },
      { title: "We arrange it with you", text: "We reply on WhatsApp to agree the exchange and the delivery." },
    ],
  },
  {
    title: "Delivery cost",
    body: [`If you exchange an item that arrived in good condition, you pay a flat Rs.${DELIVERY_FEE} for delivery. If it arrived broken, we pay.`],
  },
];

const FACTS = [
  { label: "Returns", value: "Not accepted" },
  { label: "Exchanges", value: "Within 24 hours" },
  { label: "Arrived broken", value: "We replace it" },
];

export default function ExchangePolicy() {
  return (
    <PolicyPage
      path="/exchange-policy"
      title="Returns and exchanges"
      facts={FACTS}
      intro="We do not take returns, but we are happy to exchange. If your item arrives broken, we will replace it."
      updated="30 December 2026"
      sections={SECTIONS}
    />
  );
}
