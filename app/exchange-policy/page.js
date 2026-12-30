import PolicyPage from "../Components/Policy/PolicyPage";
import { DELIVERY_FEE, SITE_URL } from "../lib/storeConfig";

export const metadata = {
  title: "Returns and exchanges",
  description: `Roselle Studio does not take returns, but you can exchange an item. Exchange delivery is a flat Rs.${DELIVERY_FEE}, paid by the customer.`,
  alternates: { canonical: `${SITE_URL}/exchange-policy` },
};

// The rules are the owner's, 2026-12-30: no returns, exchange only, the
// customer pays the flat delivery charge.
const SECTIONS = [
  {
    title: "No returns",
    body: ["We do not take returns. You can exchange your item instead."],
  },
  {
    title: "How to exchange",
    steps: [
      { title: "Message us on WhatsApp", text: "Send your order number and a photo of the item." },
      { title: "Tell us what you would like instead", text: "Send the name or a photo of the piece you want." },
      { title: "We arrange it with you", text: "We reply on WhatsApp to agree the exchange and the delivery." },
    ],
  },
  {
    title: "Delivery cost",
    body: [`The customer pays for exchange delivery. It is a flat Rs.${DELIVERY_FEE}.`],
  },
];

const FACTS = [
  { label: "Returns", value: "Not accepted" },
  { label: "Exchanges", value: "Yes" },
  { label: "Delivery, paid by you", value: `Rs.${DELIVERY_FEE}` },
];

export default function ExchangePolicy() {
  return (
    <PolicyPage
      path="/exchange-policy"
      title="Returns and exchanges"
      facts={FACTS}
      intro="We do not take returns, but we are happy to exchange."
      updated="30 December 2026"
      sections={SECTIONS}
    />
  );
}
