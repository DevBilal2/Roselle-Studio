import PolicyPage from "../Components/Policy/PolicyPage";
import { DELIVERY_CITIES_TEXT, DELIVERY_SUMMARY, SITE_URL } from "../lib/storeConfig";

export const metadata = {
  title: "Terms of service",
  description: "How ordering, payment, delivery and exchanges work at Roselle Studio, Lahore.",
  alternates: { canonical: `${SITE_URL}/terms` },
};

const SECTIONS = [
  {
    title: "Our products",
    body: [
      "Our flowers are artificial. Pieces are arranged by hand, so yours may look slightly different from the photo.",
    ],
  },
  {
    title: "Prices and payment",
    body: [
      "Prices are in Pakistani rupees. Delivery is added at checkout.",
      "You can pay by cash on delivery or by bank transfer.",
    ],
  },
  {
    title: "Gifts inside a basket",
    body: [
      "If you ask us to add gifts to a basket, we contact you about the gifts and their extra cost before we make it.",
    ],
  },
  {
    title: "Delivery",
    body: [`We deliver in ${DELIVERY_CITIES_TEXT}. ${DELIVERY_SUMMARY}. Please give a full address and a phone number we can reach.`],
  },
  {
    title: "Returns and exchanges",
    body: ["We do not take returns. You can exchange an item, and the customer pays the delivery. See our returns and exchanges page."],
  },
  {
    title: "Reviews",
    body: ["Only people who bought a product can review it. We read each review before it shows on the website."],
  },
];

export default function Terms() {
  return (
    <PolicyPage
      title="Terms of service"
      intro="These terms apply when you order from Rosélle Studio."
      updated="30 December 2026"
      sections={SECTIONS}
    />
  );
}
