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
    body: [
      "Message us on WhatsApp with your order number, a photo of the item, and what you would like instead. We will reply to arrange the exchange with you.",
    ],
  },
  {
    title: "Delivery cost",
    body: [`The customer pays for exchange delivery. It is a flat Rs.${DELIVERY_FEE}.`],
  },
];

export default function ExchangePolicy() {
  return (
    <PolicyPage
      title="Returns and exchanges"
      intro="We do not take returns, but we are happy to exchange."
      updated="30 December 2026"
      sections={SECTIONS}
    />
  );
}
